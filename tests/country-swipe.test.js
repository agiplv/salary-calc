const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function setup() {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const start = html.indexOf('      function bindCountrySwipe(element) {');
  const end = html.indexOf("      langSelect.addEventListener('change'", start);
  assert.ok(start !== -1 && end !== -1, 'country swipe handlers exist');
  const makeTarget = () => {
    const handlers = {};
    return { handlers, addEventListener: (type, handler) => { handlers[type] = handler; } };
  };
  const selector = makeTarget();
  const salaryFields = [makeTarget(), makeTarget(), makeTarget()];
  const countrySelect = {
    options: [{ value: 'lv' }, { value: 'ee' }, { value: 'lt' }],
    selectedIndex: 1,
  };
  const applied = [];
  vm.runInNewContext(html.slice(start, end), {
    $: () => selector,
    document: { querySelectorAll: () => salaryFields },
    countrySelect,
    applyCountry: country => {
      applied.push(country);
      countrySelect.selectedIndex = countrySelect.options.findIndex(option => option.value === country);
    },
  });
  const touch = (x, y, identifier = 1) => ({ clientX: x, clientY: y, identifier });
  const dispatch = (type, touches, changedTouches = touches, target = selector) => {
    const event = { touches, changedTouches, prevented: false, preventDefault() { this.prevented = true; } };
    target.handlers[type](event);
    return event;
  };
  const swipe = (dx, dy = 0, target = selector) => {
    dispatch('touchstart', [touch(100, 100)], undefined, target);
    return dispatch('touchend', [], [touch(100 + dx, 100 + dy)], target);
  };
  return { applied, countrySelect, dispatch, swipe, touch, salaryFields };
}

test('country swipes follow selector order and stop at either end', () => {
  const { applied, countrySelect, swipe } = setup();
  assert.equal(swipe(-80).prevented, true);
  assert.equal(countrySelect.selectedIndex, 2);
  swipe(-80);
  swipe(80);
  swipe(80);
  swipe(80);
  assert.deepEqual(applied, ['lt', 'ee', 'lv']);
  assert.equal(countrySelect.selectedIndex, 0);
});

test('swiping any salary field changes country without affecting taps or vertical scroll', () => {
  const { applied, salaryFields, swipe } = setup();
  assert.equal(swipe(-80, 0, salaryFields[0]).prevented, true);
  assert.equal(swipe(80, 0, salaryFields[1]).prevented, true);
  assert.equal(swipe(-80, 0, salaryFields[2]).prevented, true);
  assert.equal(swipe(-5, 0, salaryFields[0]).prevented, false);
  assert.equal(swipe(-80, 90, salaryFields[0]).prevented, false);
  assert.deepEqual(applied, ['lt', 'ee', 'lt']);
});

test('short, vertical, cancelled and multi-touch gestures do not change country', () => {
  const { applied, dispatch, swipe, touch } = setup();
  assert.equal(swipe(-30).prevented, false);
  assert.equal(swipe(-80, 90).prevented, false);
  dispatch('touchstart', [touch(100, 100)]);
  dispatch('touchcancel', [], [touch(100, 100)]);
  dispatch('touchend', [], [touch(20, 100)]);
  dispatch('touchstart', [touch(100, 100)]);
  dispatch('touchstart', [touch(100, 100), touch(120, 100, 2)]);
  dispatch('touchend', [touch(100, 100)], [touch(120, 100, 2)]);
  dispatch('touchend', [], [touch(20, 100)]);
  assert.deepEqual(applied, []);
});

test('tax settings country label follows the selected country and language', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const start = html.indexOf('      function syncSelectionLabels() {');
  const end = html.indexOf('      function updateSalaryPresets()', start);
  assert.ok(start !== -1 && end !== -1);
  const elements = {
    'settings-tax-country': { setAttribute(name, value) { this[name] = value; } },
    'settings-tax-currency': {}, 'context-summary': {},
  };
  const context = {
    countryCurrent: {}, sourceModeCurrent: {}, inputPeriodCurrent: {}, langCurrent: {},
    currentCountry: 'lv', currentLang: 'en', currentTaxYear: '2026', lastEdited: 'gross', inputPeriod: 2,
    COUNTRIES: { lv: { currency: 'EUR' }, de: { currency: 'EUR' } },
    calculatorCurrency: 'EUR', calculatorCurrencySelect: { value: 'EUR' }, comparison: null,
    I18N: { en: { periodMonthly: 'Monthly', taxYearUnavailable: 'No verified year', taxSettingsCurrency: 'Local tax currency · {currency}' }, de: { periodMonthly: 'Monatlich', taxSettingsCurrency: 'Lokale Steuerwährung · {currency}' } },
    document: { querySelectorAll: () => [] },
    filterContextCountryOptions: () => {},
    $: id => elements[id],
    getCountryFlag: country => country.toUpperCase(),
    getCountryLabel: country => ({ en: { lv: 'Latvia', de: 'Germany' }, de: { lv: 'Lettland', de: 'Deutschland' } })[context.currentLang][country],
    getModeLabel: () => 'Gross',
    getLanguageLabel: lang => lang,
  };
  vm.runInNewContext(html.slice(start, end), context);
  context.syncSelectionLabels();
  assert.equal(elements['settings-tax-country'].textContent, 'LV Latvia');
  assert.equal(elements['settings-tax-currency'].textContent, 'Local tax currency · EUR');
  assert.equal(elements['context-summary'].textContent, 'LV Latvia · 2026 · Gross · Monthly');
  context.currentCountry = 'de';
  context.currentTaxYear = '2027';
  context.syncSelectionLabels();
  assert.equal(elements['settings-tax-country'].textContent, 'DE Germany');
  assert.equal(elements['context-summary'].textContent, 'DE Germany · 2027 · Gross · Monthly');
  context.currentTaxYear = '';
  context.syncSelectionLabels();
  assert.equal(elements['context-summary'].textContent, 'DE Germany · No verified year · Gross · Monthly');
  context.currentTaxYear = '2027';
  context.currentLang = 'de';
  context.syncSelectionLabels();
  assert.equal(elements['settings-tax-country'].textContent, 'DE Deutschland');
});

test('official tax source links bypass Framework7 routing', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const start = html.indexOf('      function updateTaxSources(country) {');
  const end = html.indexOf('      function activateTaxYear(', start);
  assert.ok(start !== -1 && end !== -1);
  const element = () => ({
    children: [],
    appendChild(child) { this.children.push(child); },
    replaceChildren() { this.children = []; },
  });
  const list = element();
  const status = element();
  const context = {
    COUNTRIES: { nl: { taxData: { sources: [{ title: 'Source', url: 'https://example.com' }], years: { 2026: { sources: [0] } } } } },
    currentTaxYear: '2026', currentLang: 'en',
    I18N: { en: { taxYearSourceStatus: 'Sources for {year}' } },
    document: { createElement: element },
    $: id => id === 'tax-source-list' ? list : status,
  };
  vm.runInNewContext(html.slice(start, end), context);
  context.updateTaxSources('nl');
  const link = list.children[0].children[0];
  assert.equal(link.className, 'external');
  assert.equal(link.href, 'https://example.com');
  assert.equal(link.target, '_blank');
  assert.equal(link.rel, 'noopener noreferrer');
});
