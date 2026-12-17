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
