const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');

const root = path.join(__dirname, '..');
const context = vm.createContext({
  taxBookToggle: { checked: true },
  getDependents: () => 1,
});
vm.runInContext(fs.readFileSync(path.join(root, 'countries.generated.js'), 'utf8'), context);
const countries = vm.runInContext('COUNTRIES', context);

test('country bundle includes every country file and is up to date', () => {
  execFileSync(process.execPath, [path.join(root, 'scripts', 'build-countries.js'), '--check']);
  const files = fs.readdirSync(path.join(root, 'countries')).filter(file => file.endsWith('.js'));
  assert.deepEqual(Object.keys(countries).sort(), files.map(file => path.basename(file, '.js')).sort());
});

for (const [country, config] of Object.entries(countries)) {
  test(`${country} calculator converts gross, net, and employer cost consistently`, () => {
    for (const gross of [500, 5000, 100000]) {
      const breakdown = config.calculator.breakdownFromGross(gross);
      const grossFromNet = config.calculator.grossFromNet(breakdown.net);
      const grossFromEmployerCost = config.calculator.grossFromEmployerCost(breakdown.totalEmployerCost);

      assert.ok(Number.isFinite(breakdown.net));
      assert.ok(Number.isFinite(breakdown.totalEmployerCost));
      assert.ok(Math.abs(grossFromNet - gross) < 1e-8);
      assert.ok(Math.abs(grossFromEmployerCost - gross) < 1e-8);
      for (const item of config.breakdown) assert.ok(Number.isFinite(breakdown[item.value]), item.value);
      for (const setting of config.settings) assert.equal(typeof config.rates[setting.rate], 'number', setting.rate);
    }
  });
}

test('duplicate country registrations are rejected', () => {
  assert.throws(() => vm.runInContext("registerCountry({ code: 'lv' })", context), /Duplicate country: lv/);
});

test('country quick adjustments affect salary calculations', () => {
  for (const [country, config] of Object.entries(countries)) {
    for (const adjustment of config.quickAdjustments || []) {
      const defaultOption = adjustment.options.find(option => option.value === adjustment.default);
      const changedOption = adjustment.options.find(option => option.value !== adjustment.default);
      assert.ok(defaultOption, `${country} ${adjustment.key} default`);
      assert.ok(changedOption, `${country} ${adjustment.key} alternative`);

      Object.entries(defaultOption.changes || {}).forEach(([rate, value]) => {
        config.rates[rate] = value;
      });
      Object.entries(changedOption.changes || {}).forEach(([rate, value]) => {
        config.rates[rate] = value;
      });
      let changed = false;
      for (const gross of [1000, 5000, 50000]) {
        Object.entries(defaultOption.changes || {}).forEach(([rate, value]) => {
          config.rates[rate] = value;
        });
        const before = config.calculator.breakdownFromGross(gross);
        Object.entries(changedOption.changes || {}).forEach(([rate, value]) => {
          config.rates[rate] = value;
        });
        const after = config.calculator.breakdownFromGross(gross);
        if (Math.abs(after.net - before.net) > 1e-8
          || Math.abs(after.totalEmployerCost - before.totalEmployerCost) > 1e-8) changed = true;
      }
      assert.ok(changed, `${country} ${adjustment.key}`);

      Object.entries(defaultOption.changes || {}).forEach(([rate, value]) => {
        config.rates[rate] = value;
      });
    }
  }
});

test('country quick adjustment defaults match the initial calculation rates', () => {
  for (const [country, config] of Object.entries(countries)) {
    for (const adjustment of config.quickAdjustments || []) {
      const defaultOption = adjustment.options.find(option => option.value === adjustment.default);
      assert.ok(defaultOption, `${country} ${adjustment.key} default`);
      for (const [rate, value] of Object.entries(defaultOption.changes || {})) {
        assert.equal(config.rates[rate], value, `${country} ${adjustment.key} default ${rate}`);
      }
    }
  }
});

test('static application assets use cache-busting versions', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(html, /http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate"/);
  assert.match(html, /vendor\/framework7\/framework7-bundle\.min\.js\?v=[A-Za-z0-9_-]+/);
  assert.match(html, /translations\/en\.js\?v=[A-Za-z0-9_-]+/);
  assert.match(html, /countries\.generated\.js\?v=[A-Za-z0-9_-]+/);
});

test('tax-book control is enabled only for calculators that use it', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(html, /id="tax-book-row"/);
  assert.match(html, /getElementById\('tax-book-row'\)\.classList\.toggle\('display-none', !config\.taxBook\)/);
  for (const [country, config] of Object.entries(countries)) {
    assert.equal(config.taxBook, ['lv', 'lt'].includes(country), country);
  }
});

test('Estonian 2026 basic exemption is a flat monthly amount', () => {
  const estonia = countries.ee;
  assert.equal(estonia.calculator.breakdownFromGross(1000).nonTaxMin, 700);
  assert.equal(estonia.calculator.breakdownFromGross(5000).nonTaxMin, 700);
  estonia.rates.nonTaxMinEnabled = 0;
  assert.equal(estonia.calculator.breakdownFromGross(5000).nonTaxMin, 0);
  estonia.rates.nonTaxMinEnabled = 1;
});

test('Lithuanian second-pillar option deducts the elected contribution', () => {
  const lithuania = countries.lt;
  const gross = 3000;
  const withoutContribution = lithuania.calculator.breakdownFromGross(gross);
  lithuania.rates.pensionPillarRate = 0.03;
  const withContribution = lithuania.calculator.breakdownFromGross(gross);
  assert.equal(withContribution.pensionPillar, 90);
  assert.equal(withoutContribution.net - withContribution.net, 90);
  lithuania.rates.pensionPillarRate = 0;
});

test('French family quotient is capped and Dutch ruling observes its annual cap', () => {
  const france = countries.fr;
  const gross = 20000;
  const couple = france.quickAdjustments[0].options.find(option => option.value === 'couple');
  const coupleWithChild = france.quickAdjustments[0].options.find(option => option.value === 'coupleOneChild');
  Object.assign(france.rates, couple.changes);
  const coupleTax = france.calculator.breakdownFromGross(gross).incomeTax;
  Object.assign(france.rates, coupleWithChild.changes);
  const familyTax = france.calculator.breakdownFromGross(gross).incomeTax;
  assert.ok(Math.abs((coupleTax - familyTax) * 12 - 1807) < 1e-8);

  const netherlands = countries.nl;
  netherlands.rates.rulingEligible = 1;
  const ruling = netherlands.calculator.breakdownFromGross(30000);
  netherlands.rates.rulingEligible = 0;
  const standard = netherlands.calculator.breakdownFromGross(30000);
  assert.equal((standard.taxableBase - ruling.taxableBase) * 12, 78600);
});
