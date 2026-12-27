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

test('every calculator has official sources and source-backed year profiles', () => {
  for (const [country, config] of Object.entries(countries)) {
    assert.ok(config.taxData.sources.length, `${country} sources`);
    config.taxData.sources.forEach(source => {
      assert.match(source.url, /^https:\/\/.+/);
      assert.ok(source.title);
    });
    for (const [year, profile] of Object.entries(config.taxData.years)) {
      assert.match(year, /^\d{4}$/);
      assert.ok(profile.sources.length, `${country}/${year} sources`);
      profile.sources.forEach(index => assert.ok(config.taxData.sources[index], `${country}/${year} source ${index}`));
      for (const rate of Object.keys(profile.rates || {})) {
        assert.equal(typeof config.baseRates[rate], 'number', `${country}/${year} rate ${rate}`);
      }
    }
  }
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
  assert.match(html, /id="tax-year-select"/);
  assert.match(html, /id="tax-source-list"/);
});

test('saved-item feedback uses Framework7 components instead of native alerts', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(html, /app\.toast\.create\(\{\s*text:\s*I18N\[currentLang\]\.scenarioSaved/);
  assert.match(html, /app\.toast\.create\(\{\s*text:\s*t\.copied/);
  const alertArguments = [...html.matchAll(/app\.dialog\.alert\(([^;\n]+)\)/g)].map(match => match[1]);
  assert.ok(alertArguments.length > 0);
  assert.ok(alertArguments.every(args => /,\s*I18N\[currentLang\]\.title$/.test(args)),
    'every Framework7 alert should use the localized app title instead of the default heading');
  assert.match(html, /app\.dialog\.confirm\(t\.deleteConfirmation/);
  assert.doesNotMatch(html.replaceAll('app.dialog.alert', ''), /\balert\s*\(/);
  assert.match(html, /if \(!comparison\.countries\.length\)\s*\{\s*results\.appendChild\(scenarioElement\('p', t\.chooseCountries/);
});

test('breakdown switch has a glass selected state and its chart sheet remains scrollable', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(html, /\.breakdown-view-switch\s*\{[^}]*background:\s*var\(--salary-glass\)[^}]*backdrop-filter:\s*blur\(/s);
  assert.match(html, /\.breakdown-view-switch button\[aria-selected="true"\]\s*\{[^}]*background:\s*var\(--salary-pill-active\)[^}]*color:\s*var\(--f7-theme-color\)/s);
  assert.match(html, /\.breakdown-sheet\s*\{[^}]*height:\s*82vh;[^}]*height:\s*82dvh;[^}]*max-height:/s);
  assert.match(html, /\.breakdown-sheet \.sheet-modal-inner\s*\{[^}]*height:\s*100%;[^}]*max-height:/s);
  assert.match(html, /\.breakdown-sheet \.sheet-content\s*\{[^}]*flex:\s*1 1 auto;[^}]*min-height:\s*0;[^}]*overscroll-behavior:\s*contain/s);
});

test('tax year selector is located in the calculator context sheet', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const contextSheet = html.indexOf('<div class="sheet-modal salary-sheet context-sheet"');
  const nextSheet = html.indexOf('<div class="sheet-modal salary-sheet breakdown-sheet"', contextSheet);
  const selector = html.indexOf('id="tax-year-select"');
  assert.ok(contextSheet !== -1 && selector > contextSheet && selector < nextSheet);
  assert.equal(html.indexOf('id="tax-year-select"', selector + 1), -1);
});

test('calculator currency selector is located in the context sheet like comparison currency', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const contextSheet = html.indexOf('<div class="sheet-modal salary-sheet context-sheet"');
  const nextSheet = html.indexOf('<div class="sheet-modal salary-sheet breakdown-sheet"', contextSheet);
  const selector = html.indexOf('id="calculator-currency"');
  const sheetMarkup = html.slice(contextSheet, nextSheet);
  assert.ok(contextSheet !== -1 && selector > contextSheet && selector < nextSheet);
  assert.match(sheetMarkup, /class="tax-year-control">\s*<select id="calculator-currency" aria-labelledby="calculator-currency-label"><\/select>\s*<svg/s);
  assert.match(sheetMarkup, /id="calculator-currency-note"/);
  assert.equal(html.indexOf('id="calculator-currency"', selector + 1), -1);
  assert.doesNotMatch(html.slice(html.indexOf('id="tab-calculator"'), contextSheet), /id="calculator-currency"/);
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

test('Latvian 2026 and 2027 profiles use the progressive PIT scale and year-specific allowance', () => {
  const latvia = countries.lv;
  const originalRates = JSON.parse(JSON.stringify(latvia.rates));
  const applyYear = year => Object.assign(
    latvia.rates,
    JSON.parse(JSON.stringify(latvia.baseRates)),
    latvia.taxData.years[year].rates || {},
  );
  try {
    applyYear('2026');
    const gross = 12000;
    const result2026 = latvia.calculator.breakdownFromGross(gross);
    assert.equal(result2026.employeeSocial, 8775 * 0.105);
    assert.equal(result2026.iin, (105300 * 0.255 + (123343.5 - 105300) * 0.33) / 12);
    assert.equal(result2026.allowance, 800);

    applyYear('2027');
    const result2027 = latvia.calculator.breakdownFromGross(gross);
    assert.equal(result2027.allowance, 820);
    assert.ok(result2027.net > result2026.net);
    assert.equal(latvia.rates.nonTaxMin, 570);
  } finally {
    Object.assign(latvia.rates, originalRates);
  }
});

test('Danish official personal allowance differs by tax year', () => {
  assert.equal(countries.dk.taxData.years['2026'].rates.personalAllowance, 54100);
  assert.equal(countries.dk.taxData.years['2027'].rates.personalAllowance, 55700);
});

test('Belgian 2026 brackets and personal allowance use official income-tax rates', () => {
  const belgium = countries.be;
  const originalRates = JSON.parse(JSON.stringify(belgium.rates));
  try {
    Object.assign(
      belgium.rates,
      JSON.parse(JSON.stringify(belgium.baseRates)),
      belgium.taxData.years['2026'].rates || {},
    );
    assert.equal(belgium.rates.personalAllowance, 11550);
    assert.equal(belgium.rates.incomeTaxLimit1, 16720);
    assert.equal(belgium.rates.incomeTaxLimit2, 29510);
    assert.equal(belgium.rates.incomeTaxLimit3, 51070);
  } finally {
    Object.assign(belgium.rates, originalRates);
  }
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

test('Dutch 2026 tax includes national insurance once and applies income-dependent credits', () => {
  const netherlands = countries.nl;
  const originalRates = JSON.parse(JSON.stringify(netherlands.rates));
  try {
    Object.assign(netherlands.rates, JSON.parse(JSON.stringify(netherlands.baseRates)));
    for (const [annualGross, annualTax] of [
      [10000, 0],
      [30000, 2245.86822],
      [50000, 10859.66922],
      [100000, 37289.1141],
      [150000, 64182.1533],
    ]) {
      const result = netherlands.calculator.breakdownFromGross(annualGross / 12);
      assert.ok(Math.abs(result.incomeTax * 12 - annualTax) < 0.001, `${annualGross} tax`);
      assert.ok(Math.abs(result.net * 12 - (annualGross - annualTax)) < 0.001, `${annualGross} net`);
      assert.equal(result.taxableBase * 12, annualGross);
    }

    for (const boundary of [11965, 25845, 45592]) {
      const before = netherlands.calculator.breakdownFromGross((boundary - 0.01) / 12);
      const after = netherlands.calculator.breakdownFromGross((boundary + 0.01) / 12);
      assert.ok(after.net >= before.net, `net increases at ${boundary}`);
      assert.ok(Math.abs(netherlands.calculator.grossFromNet(after.net) - after.gross) < 1e-8);
    }

    netherlands.rates.rulingEligible = 1;
    assert.ok(Math.abs(netherlands.calculator.breakdownFromGross(50000 / 12).taxableBase * 12 - 48013) < 1e-8);
    assert.equal(netherlands.calculator.breakdownFromGross(40000 / 12).taxableBase * 12, 40000);
    netherlands.rates.rulingMinimumTaxableSalary = 36497;
    assert.ok(Math.abs(netherlands.calculator.breakdownFromGross(50000 / 12).taxableBase * 12 - 36497) < 1e-8);
  } finally {
    Object.assign(netherlands.rates, originalRates);
  }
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

test('every numeric country calculation parameter has an editable settings entry', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const start = html.indexOf('const configuredRates = new Set(config.settings.map(setting => setting.rate));');
  const end = html.indexOf('config.settings.forEach(setting => {', start);
  assert.ok(start !== -1 && end > start);
  const prepareSettings = html.slice(start, end);
  for (const [country, source] of Object.entries(countries)) {
    const config = {
      rates: { ...source.rates },
      settings: source.settings.map(setting => ({ ...setting })),
    };
    vm.runInNewContext(prepareSettings, { config });
    const settingRates = new Set(config.settings.map(setting => setting.rate));
    for (const [rate, value] of Object.entries(config.rates)) {
      if (typeof value === 'number') assert.ok(settingRates.has(rate), `${country} ${rate}`);
    }
  }
});
