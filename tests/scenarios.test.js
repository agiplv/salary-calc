const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function createContext() {
  const root = path.join(__dirname, '..');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const start = html.indexOf('      const FX_STORAGE_KEY');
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
    console, alert: () => {}, app: { dialog: { alert: () => {} } },
    I18N: { en: { storageError: 'Storage error' } }, currentLang: 'en',
  });
  vm.runInContext(fs.readFileSync(path.join(root, 'countries.generated.js'), 'utf8'), context);
  context.currencyCodes = vm.runInContext('[...new Set(Object.values(COUNTRIES).map(country => country.currency))]', context);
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

test('fresh saved scenarios stay empty and previously seeded samples are removed', () => {
  const context = createContext();
  vm.runInContext(`
    I18N.en.sampleComparisonTitle = 'Seeded comparison';
    I18N.en.sampleCalculationTitle = 'Seeded calculation';
    loadScenarios();
    const codes = ['lv', 'ee', 'de'];
    const comparisonSample = {
      type: 'comparison', title: I18N.en.sampleComparisonTitle, amount: 4000, mode: 'gross', period: 2,
      currency: 'EUR', countries: codes, countryOptions: defaultCountryOptions(codes),
      settings: snapshotSettings(codes),
    };
    const calculationSample = {
      type: 'calculation', title: I18N.en.sampleCalculationTitle, amount: 4000, mode: 'gross', period: 2,
      country: 'de', outputPeriod: 2, settings: snapshotSettings(['de']),
    };
    const personalCalculation = { ...calculationSample, title: 'My saved calculation' };
    localStorage.setItem(scenarioStorageKey, JSON.stringify([comparisonSample, calculationSample, personalCalculation]));
    loadScenarios();
  `, context);

  assert.equal(vm.runInContext('savedScenarios.length', context), 1);
  assert.equal(vm.runInContext('savedScenarios[0].title', context), 'My saved calculation');
  assert.equal(vm.runInContext('localStorage.getItem(scenarioStorageKey)', context),
    vm.runInContext('JSON.stringify(savedScenarios)', context));
});

test('comparison allows removing every selected country', () => {
  const context = createContext();
  vm.runInContext(`
    comparison = { countries: ['lv', 'ee'], countryOptions: { lv: {}, ee: {} } };
    removeComparisonCountry('lv');
    removeComparisonCountry('ee');
  `, context);
  assert.deepEqual(Array.from(vm.runInContext('comparison.countries', context)), []);
});

test('breakdown shows gross-based shares without presenting fixed rates as results', () => {
  const context = createContext();
  vm.runInContext(`
    const elements = {};
    const $ = id => elements[id] ||= { textContent: '', innerHTML: '', setAttribute(name, value) { this[name] = value; } };
    const round2 = value => Math.round(value * 100) / 100;
    const getCountryFlag = () => '';
    const getCountryLabel = code => code;
    let currentCountry = 'lv', currentTaxYear = '2026';
    I18N.en = {
      breakdown: 'Details', taxYear: 'Year', periodMonthly: 'Monthly',
      breakdownShareOfGross: '{percent}% of gross',
      breakdownShareOfTotal: '{percent}% of employer cost', breakdownInfo: 'Info',
      breakdownFrenchAllowance: 'Standard tax allowance',
      inHand: 'Net pay', totalEmployer: 'Total employer cost',
      breakdownEmployeeDeductions: 'Employee deductions', employerContributions: 'Employer contributions',
      empSocial: 'Employee VSAOI (10.5%)', iin: 'PIT (25.5%)',
      employerSocial: 'Employer VSAOI (23.59%)', riskDuty: 'Risk Duty', allowance: 'Allowance',
    };
    const rows = COUNTRIES.lv.breakdown.map(item => {
      const title = {}, amount = {}, share = {};
      item.output = amount;
      return {
        dataset: { country: 'lv' }, classList: { toggle() {} },
        querySelector(selector) {
          return { '.item-title': title, '.breakdown-amount': amount, '.breakdown-share': share }[selector];
        },
      };
    });
    const document = { querySelectorAll: () => rows };
    getDependents = () => 0;
    const result = COUNTRIES.lv.calculator.breakdownFromGross(3000);
    prepareBreakdownSheet('lv', result, 2);
  `, context);
  assert.equal(vm.runInContext("rows[0].querySelector('.item-title').textContent", context), 'Employee VSAOI');
  assert.equal(vm.runInContext("rows[0].querySelector('.breakdown-share').textContent", context), '−10.5% of gross');
  assert.equal(vm.runInContext("rows[1].querySelector('.breakdown-share').textContent", context), '−18.15% of gross');
  assert.equal(vm.runInContext("elements['share-total-employer'].textContent", context), '123.6% of gross');
  assert.equal(vm.runInContext("rows[3].querySelector('.breakdown-share').textContent", context), '+0.01% of gross');
  assert.equal(vm.runInContext("rows[2].querySelector('.breakdown-amount').textContent", context), '+707.70 EUR');
  assert.equal(vm.runInContext("rows[4].querySelector('.breakdown-share').textContent", context), 'Info · 18.33% of gross');
  assert.equal(vm.runInContext("elements['share-taxable-base'].textContent", context), 'Info · 71.17% of gross');
  assert.match(vm.runInContext("elements['breakdown-flow-svg'].innerHTML", context), /Net pay/);
  assert.match(vm.runInContext("elements['breakdown-flow-svg'].innerHTML", context), /Employee VSAOI/);
  assert.match(vm.runInContext("elements['breakdown-flow-svg'].innerHTML", context), /Employer VSAOI/);
  assert.match(vm.runInContext("elements['breakdown-flow-svg'].innerHTML", context), /aria-label="Total employer cost Sankey breakdown"/);
  assert.equal(vm.runInContext("breakdownImpact('it', 'regionalTax')", context), 'info');
  assert.equal(vm.runInContext("breakdownImpact('se', 'kommunalskatt')", context), 'info');
  assert.equal(vm.runInContext("breakdownImpact('se', 'churchFee')", context), 'deduction');
  assert.equal(vm.runInContext("breakdownImpact('fi', 'stateTax')", context), 'deduction');
  assert.equal(vm.runInContext("breakdownSigned(-4, 'deduction')", context), '+');
  assert.equal(vm.runInContext("breakdownFlow({ gross: 0, net: 0, totalEmployerCost: 0 })", context), null);
  assert.equal(vm.runInContext("breakdownFlow({ gross: 100, net: -10, totalEmployerCost: 120 })", context), null);
  assert.equal(vm.runInContext("breakdownFlow({ gross: 100, net: 110, totalEmployerCost: 120 })", context), null);
  assert.equal(vm.runInContext("breakdownFlow({ gross: 100, net: 80, totalEmployerCost: 90 })", context), null);
  assert.equal(vm.runInContext("breakdownShare(0.001, 3000, I18N.en)", context), '<0.01% of gross');
  assert.equal(vm.runInContext("breakdownShare(0, 0, I18N.en)", context), '—');
  assert.equal(vm.runInContext("breakdownLabel('Standard 10% Tax Allowance', 'frDeductions', I18N.en)", context), 'Standard tax allowance');
  vm.runInContext(`
    COUNTRIES.lv.rates.employeeVsaoi = 0.2;
    prepareBreakdownSheet('lv', COUNTRIES.lv.calculator.breakdownFromGross(3000), 3);
  `, context);
  assert.equal(vm.runInContext("rows[0].querySelector('.item-title').textContent", context), 'Employee VSAOI');
  assert.equal(vm.runInContext("rows[0].querySelector('.breakdown-share').textContent", context), '−20% of gross');
  assert.equal(vm.runInContext("rows[0].querySelector('.breakdown-amount').textContent", context), '−7,200.00 EUR');
  vm.runInContext(`
    fxSnapshot = { base: 'EUR', date: '2026-12-26', rates: { EUR: 1, SEK: 10 } };
    const resultInSek = convertResult(COUNTRIES.lv.calculator.breakdownFromGross(3000), 'EUR', 'SEK', fxSnapshot);
    prepareBreakdownSheet('lv', resultInSek, 2, '2026', 'SEK');
  `, context);
  assert.equal(vm.runInContext("elements['r-gross'].textContent", context), '30,000.00 SEK');
  assert.equal(vm.runInContext("rows[2].querySelector('.breakdown-amount').textContent", context), '+7,077.00 SEK');
  assert.equal(vm.runInContext("elements['share-total-employer'].textContent", context), '123.6% of gross');
  assert.match(vm.runInContext("elements['breakdown-flow-svg'].innerHTML", context), /SEK/);
  assert.doesNotMatch(vm.runInContext("elements['breakdown-flow-svg'].innerHTML", context), /EUR/);
  vm.runInContext("currentLang = 'de'; I18N.de = { breakdownShareOfGross: '{percent}% brutto' }", context);
  assert.equal(vm.runInContext("breakdownShare(10.5, 100, I18N.de)", context), '10,5% brutto');
});

test('itemized Sankey flows conserve employer cost across country models and provide safe fallbacks', () => {
  const context = createContext();
  vm.runInContext(`
    I18N.en = {
      inHand: 'Net pay', totalEmployer: 'Total employer cost',
      breakdownEmployeeDeductions: 'Employee deductions', employerContributions: 'Employer contributions',
      breakdownShareOfGross: '{percent}% of gross',
    };
    const round2 = value => Math.round(value * 100) / 100;
  `, context);
  for (const gross of [100, 4000, 20000]) {
    const cases = vm.runInContext(`Object.values(COUNTRIES).map(country => {
      const result = country.calculator.breakdownFromGross(${gross});
      return { code: country.code, result, items: breakdownFlowItems(result, country.code, I18N.en) };
    })`, context);
    for (const { code, result, items } of cases) {
      assert.ok(items?.length, `${code} has non-empty flow items`);
      assert.ok(Math.abs(items.reduce((sum, item) => sum + item.value, 0) - result.totalEmployerCost) < 0.01, `${code} itemized flows conserve total employer cost`);
      assert.ok(items.every(item => Number.isFinite(item.value) && item.value > 0), `${code} has only finite positive flows`);
    }
  }
  assert.equal(vm.runInContext(`breakdownFlowItems(COUNTRIES.se.calculator.breakdownFromGross(4000), 'se', I18N.en).find(item => item.key === 'employee-deductions').label`, context), 'Employee deductions');
  assert.equal(vm.runInContext(`breakdownFlowItems(COUNTRIES.lv.calculator.breakdownFromGross(0), 'lv', I18N.en)`, context), null);
  assert.equal(vm.runInContext(`breakdownCompactMoney(5214500, 'ru', 2)`, context), '5.2145M RUB');
  assert.equal(vm.runInContext(`breakdownCompactMoney(5244.3, 'ru', 2)`, context), '5.2443K RUB');
  assert.equal(vm.runInContext(`breakdownCompactMoney(521.45, 'ru', 2)`, context), '521.45 RUB');
  assert.equal(vm.runInContext(`breakdownFlowPercent({ value: 25, impact: 'deduction' }, 100)`, context), '−25%');
  assert.equal(vm.runInContext(`breakdownFlowPercent({ value: 25, impact: 'addition' }, 100)`, context), '+25%');
  assert.equal(vm.runInContext(`breakdownFlowPercent({ value: 25, impact: 'net' }, 100)`, context), '25%');
  assert.equal(vm.runInContext(`breakdownFlowAmount({ value: 25, impact: 'deduction' }, 'de', 2)`, context), '−25.00 EUR');
  assert.equal(vm.runInContext(`breakdownFlowAmount({ value: 25, impact: 'addition' }, 'de', 2)`, context), '+25.00 EUR');
  assert.equal(vm.runInContext(`breakdownFlowAmount({ value: 25, impact: 'net' }, 'de', 2)`, context), '25.00 EUR');
  assert.equal(vm.runInContext(`breakdownFlowPercent({ value: 25, impact: 'addition' }, 0)`, context), '—');

  const svg = vm.runInContext(`(() => {
    const result = COUNTRIES.de.calculator.breakdownFromGross(4000);
    const items = breakdownFlowItems(result, 'de', I18N.en);
    return { items, markup: breakdownFlowSvg(items, result.totalEmployerCost, result.gross, 'de', 2, I18N.en) };
  })()`, context);
  const pathCount = (svg.markup.match(/<path /g) || []).length;
  const rectCount = (svg.markup.match(/<rect /g) || []).length;
  assert.equal(pathCount, svg.items.length * 2, 'each flow ribbon has a filled body and a centerline');
  assert.equal(rectCount, svg.items.length + 1, 'each category gets a node plus one source node');
  assert.match(svg.markup, /data-flow-key="net" data-flow-color="#[0-9a-f]+" role="button" tabindex="0" aria-pressed="false"/);
  assert.match(svg.markup, /121\.2% of gross/, 'source shows employer cost including contributions relative to gross');
  for (const impact of ['deduction', 'addition']) {
    const item = svg.items.find(flow => flow.impact === impact);
    assert.ok(item, `Germany has a ${impact} flow`);
    const pct = vm.runInContext(`breakdownFlowPercent({ value: ${item.value}, impact: '${impact}' }, 4000)`, context);
    const amount = vm.runInContext(`breakdownFlowAmount({ value: ${item.value}, impact: '${impact}' }, 'de', 2)`, context);
    const share = vm.runInContext(`breakdownFlowShare({ value: ${item.value}, impact: '${impact}' }, 4000, I18N.en)`, context);
    assert.ok(svg.markup.includes(`>${pct}</text>`), `${impact} Sankey percentage is relative to gross and has the correct sign`);
    assert.ok(svg.markup.includes(`aria-label="${item.label}: ${amount} · ${share}"`), `${impact} accessibility label uses the same signed gross-based values`);
  }
  const selectedDetail = vm.runInContext(`(() => {
    const result = COUNTRIES.de.calculator.breakdownFromGross(4000);
    const selected = breakdownFlowItems(result, 'de', I18N.en).find(item => item.impact === 'deduction');
    let accent = '', scrolled = false;
    const pick = { dataset: { flowKey: selected.key, flowColor: '#ff9f0a' }, classList: { toggle() {}, contains: () => true }, setAttribute() {} };
    const elements = {
      'breakdown-flow': { hidden: false }, 'breakdown-flow-unavailable': { hidden: false },
      'breakdown-flow-svg': { querySelectorAll: () => [pick] },
      'breakdown-flow-detail': {
        hidden: true, textContent: '', style: { setProperty(name, value) { accent = value; } },
        scrollIntoView() { scrolled = true; },
      },
    };
    globalThis.$ = id => elements[id];
    renderBreakdownFlow(result, 'de', 2, I18N.en);
    elements['breakdown-flow-svg'].onclick({ target: { closest: () => pick } });
    return { text: elements['breakdown-flow-detail'].textContent, accent, scrolled };
  })()`, context);
  assert.match(selectedDetail.text, /: −.* · −.*% of gross$/, 'interactive detail keeps deductions negative and uses gross as its reference');
  assert.equal(selectedDetail.accent, '#ff9f0a', 'selected detail uses the selected node accent');
  assert.equal(selectedDetail.scrolled, true, 'selected detail is brought into view');
  assert.match(svg.markup, new RegExp(`viewBox="0 0 360 ${16 + svg.items.length * 55 + (svg.items.length - 1) * 9}"`));
  assert.match(svg.markup, /<tspan x="15" y="30">TOTAL EMPLOYER<\/tspan><tspan x="15" y="41">COST<\/tspan>/, 'source label wraps inside its narrow node');
});

test('signed country breakdown items reconcile with totals without counting intermediate figures', () => {
  const context = createContext();
  for (const gross of [100, 4000, 20000]) {
    const results = vm.runInContext(`Object.values(COUNTRIES).map(country => {
      const result = country.calculator.breakdownFromGross(${gross});
      const sum = impact => country.breakdown.filter(item => breakdownImpact(country.code, item.value) === impact)
        .reduce((total, item) => total + result[item.value], 0);
      return { code: country.code, deductions: sum('deduction'), additions: sum('addition'), result };
    })`, context);
    for (const { code, deductions, additions, result } of results) {
      assert.ok(Math.abs(additions - (result.totalEmployerCost - result.gross)) < 0.001, `${code} employer additions`);
      // Swedish municipal and state figures are shown before the pension credit.
      if (code !== 'se') assert.ok(Math.abs(deductions - (result.gross - result.net)) < 0.001, `${code} deductions`);
    }
  }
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

test('removing comparison countries clears their options and allows an empty list', () => {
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
  assert.equal(vm.runInContext("removeComparisonCountry('lv')", context), true);
  assert.equal(vm.runInContext('comparison.countries.length', context), 0);
  assert.equal(vm.runInContext("'lv' in comparison.countryOptions", context), false);
});

test('zero-amount comparison shows an amount CTA instead of misleading result cards', () => {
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
      listeners: {},
      addEventListener(name, handler) { this.listeners[name] = handler; },
    });
    const results = makeElement('div');
    const document = { createElement: makeElement };
    const $ = () => results;
    const getCountryLabel = code => code;
    const getCountryFlag = () => '';
    const round2 = value => Math.round(value * 100) / 100;
    I18N.en = {
      taxes: 'Taxes', netLabel: 'Net', employerTab: 'Employer', optionsSection: 'Adjustments',
      enterAmount: 'Enter a salary greater than zero.', baseAmount: 'Base amount',
    };
    let openedSheet = null;
    app.sheet = { open: target => { openedSheet = target; } };
    comparison = { amount: 0, mode: 'gross', period: 2, countries: ['lv'] };
  ` + html.slice(start, end) + `
    renderComparisonResults();
    const descendants = node => [node, ...node.children.flatMap(descendants)];
    const rendered = descendants(results);
  `, context);
  assert.equal(vm.runInContext('results.children.length', context), 1);
  assert.equal(vm.runInContext("rendered.some(node => node.className.includes('compare-card'))", context), false);
  assert.equal(vm.runInContext("rendered.find(node => node.tag === 'strong').textContent", context), 'Enter a salary greater than zero.');
  assert.equal(vm.runInContext("rendered.find(node => node.tag === 'button').textContent", context), 'Base amount');
  vm.runInContext("rendered.find(node => node.tag === 'button').listeners.click()", context);
  assert.equal(vm.runInContext('openedSheet', context), '.compare-base-sheet');
});

test('comparison with no countries renders a localized selection prompt and no cards', () => {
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
    I18N.en = { chooseCountries: 'Select at least one country' };
    comparison = { amount: 4000, mode: 'gross', period: 2, countries: [] };
  ` + html.slice(start, end) + `
    renderComparisonResults();
  `, context);
  assert.equal(vm.runInContext('results.children.length', context), 1);
  assert.equal(vm.runInContext('results.children[0].textContent', context), 'Select at least one country');
  assert.equal(vm.runInContext('results.children[0].className', context), 'scenario-message');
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

test('saved comparisons accept mixed currencies and reject unexpected rate countries', () => {
  const context = createContext();
  vm.runInContext(`
    const item = { type: 'comparison', title: 'Test', amount: 4000, mode: 'gross', period: 2,
      countries: ['lv', 'de'], settings: snapshotSettings(['lv', 'de']),
      countryOptions: { lv: { taxBook: true, dependents: 2 }, de: { taxBook: false, dependents: 0 } } };
  `, context);
  assert.equal(vm.runInContext('validScenario(item)', context), true);
  assert.equal(vm.runInContext("validScenario({ ...item, countries: ['lv', 'no'], settings: { ...item.settings, rates: { lv: item.settings.rates.lv, no: { ...COUNTRIES.no.rates } } }, countryOptions: { lv: item.countryOptions.lv, no: { taxBook: false, dependents: 0 } } })", context), true);
  assert.equal(vm.runInContext("validScenario({ ...item, settings: { ...item.settings, rates: { ...item.settings.rates, no: {} } } })", context), false);
  assert.equal(vm.runInContext(`(() => {
    const countries = ['lv', 'de', 'no', 'gb', 'fr', 'pl'];
    return validScenario({ ...item, countries, settings: { ...item.settings,
      rates: Object.fromEntries(countries.map(code => [code, { ...COUNTRIES[code].rates }])) } });
  })()`, context), true);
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

test('mixed-currency comparisons rank by net retention rather than raw amounts', () => {
  const context = createContext();
  assert.equal(vm.runInContext('netRetention({ gross: 100, net: 85 })', context), 0.85);
  assert.equal(vm.runInContext('netRetention({ gross: 200, net: 150 })', context), 0.75);
});


test('currency conversion uses EUR-base reference rates in either direction', () => {
  const context = createContext();
  vm.runInContext("fxSnapshot = { base: 'EUR', date: '2026-12-26', rates: { EUR: 1, USD: 2, PLN: 4 } }", context);
  assert.equal(vm.runInContext("convertCurrency(100, 'USD', 'PLN')", context), 200);
  assert.equal(vm.runInContext("convertCurrency(100, 'PLN', 'USD')", context), 50);
  assert.equal(vm.runInContext("convertCurrency(10, 'EUR', 'EUR')", context), 10);
  assert.equal(vm.runInContext("convertCurrency(10, 'EUR', 'RUB')", context), null);
});

test('currency switches convert calculator and comparison amounts instead of reinterpreting them', () => {
  const context = createContext();
  vm.runInContext("fxSnapshot = { base: 'EUR', date: '2026-12-26', rates: { EUR: 1, SEK: 10, USD: 1.2 } }", context);
  assert.equal(vm.runInContext("convertCalculatorInputValue('4000', 'EUR', 'SEK', fxSnapshot).value", context), '40000.00');
  assert.equal(vm.runInContext("convertCurrencyAmount(4000, 'EUR', 'SEK', fxSnapshot)", context), 40000);
  assert.equal(vm.runInContext("convertCurrencyAmount(4000, 'EUR', 'USD', fxSnapshot)", context), 4800);
  assert.equal(vm.runInContext("convertCalculatorInputValue('', 'EUR', 'SEK', fxSnapshot).hasValue", context), false);
  vm.runInContext("fxSnapshot = { base: 'EUR', date: '', rates: { EUR: 1 } }", context);
  assert.equal(vm.runInContext("convertCalculatorInputValue('4000', 'EUR', 'SEK', fxSnapshot)", context), null);
});

test('comparison converts selected-currency salary to local before tax, then converts outputs back', () => {
  const context = createContext();
  vm.runInContext(`
    fxSnapshot = { base: 'EUR', date: '2026-12-26', rates: { EUR: 1, PLN: 4 } };
    comparison = { amount: 100, currency: 'EUR', mode: 'gross', period: 2, countries: ['pl'], fxSnapshot };
  `, context);
  const result = vm.runInContext("calculateComparison('pl')", context);
  assert.equal(result.gross, 100, 'gross is converted back to EUR for display');
  assert.equal(result.localResult.gross, 400, 'the Polish tax calculator receives 400 PLN');
  assert.equal(result.net, result.localResult.net / 4, 'net result is converted to EUR after local tax calculation');
  assert.equal(vm.runInContext("convertCurrency(100, 'EUR', 'PLN', fxSnapshot)", context), 400);
});

test('same-currency comparison works without FX data; missing cross-currency rates are unavailable', () => {
  const context = createContext();
  vm.runInContext(`
    fxSnapshot = { base: 'EUR', date: '', rates: { EUR: 1 } };
    comparison = { amount: 100, currency: 'EUR', mode: 'gross', period: 2, countries: ['de'], fxSnapshot };
  `, context);
  assert.equal(vm.runInContext("calculateComparison('de').localResult.gross", context), 100);
  vm.runInContext("comparison = { amount: 100, currency: 'EUR', mode: 'gross', period: 2, countries: ['ru'], fxSnapshot }", context);
  assert.equal(vm.runInContext("calculateComparison('ru').exchangeUnavailable", context), true);
});

test('saved calculation preserves selected display currency in card and action sheet', () => {
  const context = createContext();
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const start = html.indexOf('      function openSavedActions(item) {');
  const end = html.indexOf('      function saveScenario(type)', start);
  assert.ok(start !== -1 && end !== -1);
  vm.runInContext(`
    const nodes = {};
    const makeNode = (tag, text, className) => ({
      tag, textContent: text || '', className: className || '', children: [], attrs: {},
      append(...items) { this.children.push(...items); },
      appendChild(item) { this.children.push(item); },
      replaceChildren() { this.children = []; },
      setAttribute(name, value) { this.attrs[name] = value; },
      addEventListener() {},
    });
    const container = makeNode('div');
    const $ = id => nodes[id] ||= makeNode('div');
    $('saved-results'); nodes['saved-results'] = container;
    scenarioElement = makeNode;
    scenarioMoney = (value, code, period, currency = COUNTRIES[code].currency) => String(value) + ' ' + currency;
    savedResultForCalculation = () => ({ gross: 40000, net: 32000 });
    getCountryFlag = () => 'flag';
    getCountryLabel = () => 'Latvia';
    getModeLabel = () => 'Gross';
    currentLang = 'en';
    I18N.en = { savedActions: 'Saved actions', openCalculation: 'Open calculation',
      renameScenario: 'Rename', copySummary: 'Copy', deleteScenario: 'Delete', cancel: 'Cancel' };
    app.sheet = { open() {} };
    const item = { type: 'calculation', title: 'SE salary', country: 'lv', currency: 'SEK',
      amount: 40000, mode: 'gross', period: 2, outputPeriod: 2, savedNet: 32000, savedGross: 40000 };
    savedScenarios = [item];
    savedScenarioType = 'calculation';
  `, context);
  vm.runInContext(html.slice(start, end), context);
  vm.runInContext('renderSavedScenarios(); openSavedActions(savedScenarios[0])', context);
  assert.equal(vm.runInContext("container.children[0].children[0].children.find(node => node.className === 'saved-card-net').textContent", context), '32000 SEK');
  assert.match(vm.runInContext("nodes['saved-action-subtitle'].textContent", context), /32000 SEK/);
});

test('legacy saved comparisons continue treating the same number as each country’s local currency', () => {
  const context = createContext();
  vm.runInContext(`
    fxSnapshot = { base: 'EUR', date: '', rates: { EUR: 1 } };
    comparison = { amount: 2500, mode: 'gross', period: 2, countries: ['lv', 'pl'], legacyLocalCurrency: true, fxSnapshot };
  `, context);
  const lv = vm.runInContext("calculateComparison('lv')", context);
  const pl = vm.runInContext("calculateComparison('pl')", context);
  assert.equal(lv.localResult.gross, 2500);
  assert.equal(pl.localResult.gross, 2500);
  assert.equal(vm.runInContext("validScenario({ type: 'comparison', title: 'Old', amount: 2500, mode: 'gross', period: 2, countries: ['lv'], settings: { rates: { lv: { ...COUNTRIES.lv.rates } }, taxBook: true, dependents: 2 } })", context), true);
});

test('saved summaries suppress unavailable FX values and comparison leaders ignore them', () => {
  const context = createContext();
  vm.runInContext(`
    I18N.en = { periodMonthly: 'Monthly', summaryGross: 'Gross', netLabel: 'Net', totalEmployer: 'Employer', fxRateUnavailable: 'Rates unavailable' };
    currentLang = 'en';
    withSavedSettings = (_item, callback) => callback();
    savedResultForCalculation = () => ({ unavailable: true });
    getModeLabel = () => 'Gross';
    getCountryFlag = () => '';
    getCountryLabel = code => code;
    currencyMoney = () => { throw new Error('unavailable values must not be formatted'); };
  `, context);
  const calculationSummary = vm.runInContext(`savedSummary({ type: 'calculation', title: 'Saved pay', amount: 4000,
    currency: 'GBP', mode: 'gross', period: 2, country: 'lv' })`, context);
  assert.match(calculationSummary, /Rates unavailable/);
  assert.doesNotMatch(calculationSummary, /NaN|undefined/);

  vm.runInContext(`
    calculateComparison = code => code === 'lv' ? { unavailable: true } : { gross: 100, net: 80 };
    currencyMoney = value => String(value);
    savedItem = { type: 'comparison', title: 'Saved comparison', amount: 4000, mode: 'gross', period: 2, countries: ['lv', 'de'] };
  `, context);
  vm.runInContext('itemResult = savedNetForComparison(savedItem)', context);
  assert.equal(vm.runInContext('itemResult.code', context), 'de');
  const comparisonSummary = vm.runInContext('savedSummary(savedItem)', context);
  assert.match(comparisonSummary, /lv · Rates unavailable/);
  assert.match(comparisonSummary, /de · Net: 80/);
  assert.doesNotMatch(comparisonSummary, /NaN|undefined/);
});
