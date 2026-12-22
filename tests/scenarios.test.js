const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function createContext() {
  const root = path.join(__dirname, '..');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const start = html.indexOf('      function snapshotSettings(countries) {');
  const end = html.indexOf('      function renderScenarioUI()', start);
  assert.ok(start !== -1 && end !== -1);
  const storage = new Map();
  const context = vm.createContext({
    taxBookToggle: { checked: true },
    dependentsSelect: { value: '2' },
    dependentsValue: {},
    getDependents: () => 2,
    quickTaxSettingsList: { querySelectorAll: () => [] },
    setTaxInputValue: () => {},
    periodFactor: period => [12 / 2080, 12 / 260, 1, 12][period],
    localStorage: {
      getItem: key => storage.get(key) || null,
      setItem: (key, value) => storage.set(key, value),
    },
    console, alert: () => {},
    I18N: { en: { storageError: 'Storage error' } }, currentLang: 'en',
  });
  vm.runInContext(fs.readFileSync(path.join(root, 'countries.generated.js'), 'utf8'), context);
  vm.runInContext(`
    const modes = ['gross', 'net', 'employer'];
    const scenarioStorageKey = 'test';
    let comparison = null;
    let savedScenarios = [];
    let storageAvailable = true;
  ` + html.slice(start, end), context);
  return context;
}

test('comparison uses country calculators, periods, and source modes', () => {
  const context = createContext();
  vm.runInContext("comparison = { amount: 48000, mode: 'gross', period: 3 }", context);
  const result = vm.runInContext("calculateComparison('lv')", context);
  const expected = vm.runInContext('COUNTRIES.lv.calculator.breakdownFromGross(4000)', context);
  assert.equal(result.net, expected.net);
  vm.runInContext("comparison = { amount: 3000, mode: 'net', period: 2 }", context);
  assert.ok(Math.abs(vm.runInContext("calculateComparison('de').net", context) - 3000) < 0.0001);
  vm.runInContext("comparison = { amount: 0, mode: 'employer', period: 2 }", context);
  assert.equal(vm.runInContext("calculateComparison('lv').totalEmployerCost", context), 0);
});

test('comparison applies saved country options independently and restores global selections', () => {
  const context = createContext();
  vm.runInContext(`
    comparison = {
      amount: 4000, mode: 'gross', period: 2, countries: ['lv', 'de'],
      countryOptions: { lv: { taxBook: false, dependents: 0 }, de: { taxBook: true, dependents: 3 } },
    };
  `, context);
  const result = vm.runInContext("calculateComparison('lv')", context);
  assert.equal(vm.runInContext('taxBookToggle.checked', context), true);
  assert.equal(vm.runInContext('dependentsSelect.value', context), '2');
  vm.runInContext('taxBookToggle.checked = false; dependentsSelect.value = "0"', context);
  const expected = vm.runInContext('COUNTRIES.lv.calculator.breakdownFromGross(4000)', context);
  assert.equal(result.net, expected.net);
  vm.runInContext('taxBookToggle.checked = true; dependentsSelect.value = "2"', context);
  vm.runInContext("calculateComparison('lv')", context);
  assert.equal(vm.runInContext('taxBookToggle.checked', context), true);
  assert.equal(vm.runInContext('dependentsSelect.value', context), '2');
});

test('removing a comparison country clears its options and preserves the final country', () => {
  const context = createContext();
  vm.runInContext(`
    comparison = {
      countries: ['lv', 'de'],
      countryOptions: { lv: { dependents: 2 }, de: { dependents: 1 } },
    };
  `, context);
  assert.equal(vm.runInContext("removeComparisonCountry('de')", context), true);
  assert.equal(vm.runInContext("comparison.countries.join(',')", context), 'lv');
  assert.equal(vm.runInContext("'de' in comparison.countryOptions", context), false);
  assert.equal(vm.runInContext("removeComparisonCountry('lv')", context), false);
  assert.equal(vm.runInContext("comparison.countries.join(',')", context), 'lv');
  assert.equal(vm.runInContext("'lv' in comparison.countryOptions", context), true);
});

test('empty comparison does not show a leader or a 100% tax rate', () => {
  const context = createContext();
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const start = html.indexOf('      function renderComparisonResults() {');
  const end = html.indexOf('      function renderComparePicker()', start);
  assert.ok(start !== -1 && end !== -1);
  vm.runInContext(`
    const makeElement = tag => ({
      tag, children: [], style: {}, attrs: {}, textContent: '', className: '',
      append(...nodes) { this.children.push(...nodes); },
      appendChild(node) { this.children.push(node); },
      replaceChildren() { this.children = []; },
      setAttribute(name, value) { this.attrs[name] = value; },
      addEventListener() {},
    });
    const results = makeElement('div');
    const document = { createElement: makeElement };
    const $ = () => results;
    const getCountryLabel = code => code;
    const getCountryFlag = () => '';
    const round2 = value => Math.round(value * 100) / 100;
    I18N.en = { taxes: 'Taxes', netLabel: 'Net', employerTab: 'Employer', optionsSection: 'Adjustments' };
    comparison = { amount: 0, mode: 'gross', period: 2, countries: ['lv'] };
  ` + html.slice(start, end) + `
    renderComparisonResults();
    const descendants = node => [node, ...node.children.flatMap(descendants)];
    const rendered = descendants(results);
  `, context);
  assert.equal(vm.runInContext("rendered.some(node => node.className.includes('compare-rank'))", context), false);
  assert.equal(vm.runInContext("rendered.find(node => node.className === 'ratio-tax').style.width", context), '0%');
  assert.equal(vm.runInContext("rendered.some(node => node.textContent === 'Taxes: —')", context), true);
});

test('saved settings restore independent rate snapshots and adjustments', () => {
  const context = createContext();
  vm.runInContext(`
    const savedSettings = snapshotSettings(['lv', 'de']);
    COUNTRIES.lv.rates.incomeTaxLow = 0.5;
    COUNTRIES.de.rates.pensionRate = 0.7;
    taxBookToggle.checked = false;
    dependentsSelect.value = '0';
    restoreSettings(savedSettings);
  `, context);
  assert.equal(vm.runInContext('COUNTRIES.lv.rates.incomeTaxLow', context), 0.255);
  assert.equal(vm.runInContext('COUNTRIES.de.rates.pensionRate', context), 0.093);
  assert.equal(vm.runInContext('taxBookToggle.checked', context), true);
  assert.equal(vm.runInContext('dependentsSelect.value', context), '2');
});

test('saved scenarios reject mismatched currencies and unexpected rate countries', () => {
  const context = createContext();
  vm.runInContext(`
    const item = { type: 'comparison', title: 'Test', amount: 4000, mode: 'gross', period: 2,
      countries: ['lv', 'de'], settings: snapshotSettings(['lv', 'de']),
      countryOptions: { lv: { taxBook: true, dependents: 2 }, de: { taxBook: false, dependents: 0 } } };
  `, context);
  assert.equal(vm.runInContext('validScenario(item)', context), true);
  assert.equal(vm.runInContext("validScenario({ ...item, countries: ['lv', 'no'] })", context), false);
  assert.equal(vm.runInContext("validScenario({ ...item, settings: { ...item.settings, rates: { ...item.settings.rates, no: {} } } })", context), false);
  assert.equal(vm.runInContext("validScenario({ ...item, countryOptions: { ...item.countryOptions, lv: { taxBook: 'yes', dependents: 2 } } })", context), false);
});

test('saved scenarios accept only tax years supported by every included country', () => {
  const context = createContext();
  vm.runInContext(`
    const calculation = {
      type: 'calculation', title: '2027 Latvia', amount: 4000, mode: 'gross', period: 2,
      country: 'lv', outputPeriod: 2, taxYear: '2027',
      settings: { rates: { lv: { ...COUNTRIES.lv.rates } }, taxBook: true, dependents: 0 },
    };
  `, context);
  assert.equal(vm.runInContext('validScenario(calculation)', context), true);
  assert.equal(vm.runInContext(
    "validScenario({ ...calculation, country: 'de', settings: { ...calculation.settings, rates: { de: { ...COUNTRIES.de.rates } } } })",
    context,
  ), false);
});

test('failed storage writes do not update the in-memory saved list', () => {
  const context = createContext();
  vm.runInContext("localStorage.setItem = () => { throw new Error('full'); }; console = { error() {} };", context);
  assert.equal(vm.runInContext("persistScenarios([{ title: 'Test' }])", context), false);
  assert.equal(vm.runInContext('savedScenarios.length', context), 0);
});

test('saved summaries use stored tax settings without changing current settings', () => {
  const context = createContext();
  vm.runInContext(`
    I18N.en = { periodMonthly: 'Monthly', summaryGross: 'Gross', netLabel: 'Net', totalEmployer: 'Employer' };
    const round2 = value => Math.round(value * 100) / 100;
    const getModeLabel = mode => mode;
    const getCountryFlag = code => code.toUpperCase();
    const getCountryLabel = code => code.toUpperCase();
    const calc = { type: 'calculation', title: 'Offer', amount: 4000, mode: 'gross', period: 2,
      outputPeriod: 2, country: 'lv', settings: snapshotSettings(['lv']) };
    const comp = { type: 'comparison', title: 'Comparison', amount: 4000, mode: 'gross', period: 2,
      countries: ['lv', 'de'], settings: snapshotSettings(['lv', 'de']),
      countryOptions: { lv: { taxBook: false, dependents: 0 }, de: { taxBook: false, dependents: 2 } } };
    const initialCalcSummary = savedSummary(calc);
    const initialCompSummary = savedSummary(comp);
    COUNTRIES.lv.rates.incomeTaxLow = 0.5;
    taxBookToggle.checked = false;
  `, context);
  assert.equal(vm.runInContext('savedSummary(calc)', context), vm.runInContext('initialCalcSummary', context));
  assert.equal(vm.runInContext('savedSummary(comp)', context), vm.runInContext('initialCompSummary', context));
  assert.match(vm.runInContext('savedSummary(calc)', context), /Gross:.*\nNet:.*\nEmployer:/);
  assert.match(vm.runInContext('savedSummary(comp)', context), /LV.*Net:.*\nDE.*Net:|DE.*Net:.*\nLV.*Net:/);
  assert.equal(vm.runInContext('COUNTRIES.lv.rates.incomeTaxLow', context), 0.5);
  assert.equal(vm.runInContext('taxBookToggle.checked', context), false);
  assert.throws(() => vm.runInContext("withSavedSettings(calc, () => { throw new Error('test'); })", context), /test/);
  assert.equal(vm.runInContext('COUNTRIES.lv.rates.incomeTaxLow', context), 0.5);
  assert.equal(vm.runInContext('taxBookToggle.checked', context), false);
});
