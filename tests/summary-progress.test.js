const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

test('salary summary updates and clears its net and tax progress', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const start = html.indexOf('      function renderUnavailableCurrency() {');
  const end = html.indexOf('      // ── Recalc', start);
  assert.ok(start !== -1 && end !== -1);

  const elements = new Map();
  function element(id) {
    if (!elements.has(id)) {
      const attributes = {};
      elements.set(id, {
        textContent: '',
        style: {},
        firstElementChild: { style: {} },
        classList: { toggle: (name, value) => { attributes[name] = value; } },
        setAttribute: (name, value) => { attributes[name] = String(value); },
        removeAttribute: name => { delete attributes[name]; },
        attributes,
      });
    }
    return elements.get(id);
  }
  const context = { $: element, money: value => String(value), scenarioMoney: value => String(value), round2: value => Math.round(value * 100) / 100, COUNTRIES: { lv: { breakdown: [] } }, currentCountry: 'lv', currentPeriod: 2, currentLang: 'en' };
  vm.runInNewContext(html.slice(start, end), context);

  context.render({ gross: 100, net: 56, totalEmployerCost: 125, taxableBase: 80 });
  const progress = element('salary-progress');
  assert.equal(element('bar-net-pct').textContent, '56%');
  assert.equal(element('bar-taxes-pct').textContent, '44%');
  assert.equal(progress.firstElementChild.style.transform, 'translate3d(-44%, 0, 0)');
  assert.equal(progress.attributes['aria-valuenow'], '56');
  assert.equal(progress.attributes['is-empty'], false);
  assert.equal(progress.style.flexBasis, '80%');
  assert.equal(element('employer-segment').style.flex, '0 0 20%');
  assert.equal(element('bar-gross-pct').textContent, '100%');
  assert.equal(element('bar-employer-pct').textContent, '+25%');
  assert.equal(element('employer-extra').textContent, '25');

  context.render({ gross: 100, net: 56, totalEmployerCost: 100, taxableBase: 80 });
  assert.equal(progress.style.flexBasis, '100%');
  assert.equal(element('employer-segment').style.flex, '0 0 0%');
  assert.equal(element('bar-employer-pct').textContent, '+0%');

  context.currentLang = 'de';
  context.render({ gross: 100, net: 56, totalEmployerCost: 225.5, taxableBase: 80 });
  assert.equal(element('bar-employer-pct').textContent, '+125,5%');
  assert.ok(parseFloat(element('employer-segment').style.flex.split(' ')[2]) > 50);

  context.render({ gross: 0, net: 0, totalEmployerCost: 0, taxableBase: 0 });
  assert.equal(element('bar-net-pct').textContent, '—');
  assert.equal(element('bar-taxes-pct').textContent, '—');
  assert.equal(progress.firstElementChild.style.transform, 'translate3d(-100%, 0, 0)');
  assert.equal(progress.attributes['aria-valuenow'], undefined);
  assert.equal(progress.attributes['is-empty'], true);
  assert.equal(element('bar-gross-pct').textContent, '—');
  assert.equal(element('bar-employer-pct').textContent, '—');
  assert.equal(element('employer-extra').textContent, '0');
});

test('empty source salary clears calculated values and hides salary sections', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const visibilityStart = html.indexOf('      function hasAnySalaryValue() {');
  const visibilityEnd = html.indexOf('      // ── Render', visibilityStart);
  const recalcStart = html.indexOf('      function recalc() {');
  const recalcEnd = html.indexOf('      // ── Event handlers', recalcStart);
  assert.ok(visibilityStart !== -1 && visibilityEnd !== -1 && recalcStart !== -1 && recalcEnd !== -1);

  const grossInput = { value: '' };
  const netInput = { value: '' };
  const employerInput = { value: '' };
  const hidden = {};
  const sections = Object.fromEntries(['adjustments-section', 'breakdown-section'].map(id => [
    id, { classList: { toggle: (name, value) => { hidden[id] = value; } } },
  ]));
  const context = {
    grossInput, netInput, employerInput, inputPeriod: 2, lastEdited: 'gross', currentCountry: 'lv', currentLang: 'en', calculatorCurrency: 'EUR',
    calculatorFxSnapshot: null, fxSnapshot: { base: 'EUR', rates: { EUR: 1 } }, calculatorCurrencySelect: { value: 'EUR' },
    convertCurrency: amount => amount, convertResult: result => result, I18N: { en: { fxRateUnavailable: 'FX unavailable', fxRateStatus: 'Rates · {date}', localCurrency: 'Local currency' } },
    $: id => ({ textContent: '', style: {}, classList: { add() {} }, removeAttribute() {}, setAttribute() {}, firstElementChild: { style: {} } }),
    isInternalUpdate: false,
    document: { getElementById: id => sections[id] },
    getInputByMode: mode => ({ gross: grossInput, net: netInput, employer: employerInput })[mode],
    parseAmount: value => Number(value) > 0 ? Number(value) : 0,
    periodFactor: () => 1,
    round2: value => Math.round(value * 100) / 100,
    setInputValue: (input, value) => { input.value = value; },
    render: result => { context.result = result; },
    updateCurrencyNotes: () => {},
    updateSalaryPresets: () => {},
    COUNTRIES: { lv: { currency: 'EUR', calculator: {
      breakdownFromGross: gross => ({ gross, net: gross, totalEmployerCost: gross + 0.36, riskDuty: 0.36 }),
      grossFromNet: net => net,
      grossFromEmployerCost: cost => Math.max(0, cost - 0.36),
    } } },
  };
  vm.runInNewContext(html.slice(visibilityStart, visibilityEnd) + html.slice(recalcStart, recalcEnd), context);

  context.recalc();
  assert.equal(context.result.totalEmployerCost, 0);
  assert.equal(employerInput.value, '');
  assert.equal(hidden['breakdown-section'], true);
  assert.equal(hidden['adjustments-section'], true);

  grossInput.value = '2000';
  context.recalc();
  assert.equal(context.result.totalEmployerCost, 2000.36);
  assert.equal(hidden['breakdown-section'], false);

  grossInput.value = '';
  context.recalc();
  assert.equal(context.result.riskDuty, 0);
  assert.equal(netInput.value, '');
  assert.equal(employerInput.value, '');
  assert.equal(hidden['breakdown-section'], true);
});

test('salary amounts use the selected language number format', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const start = html.indexOf('      function money(value) {');
  const end = html.indexOf('      function selectPeriod', start);
  assert.ok(start !== -1 && end !== -1);
  const context = { round2: value => Math.round(value * 100) / 100, periodFactor: () => 1, currentPeriod: 2, currentLang: 'en', calculatorCurrency: 'EUR', getCurrencySymbol: () => '€' };
  vm.runInNewContext(html.slice(start, end), context);
  assert.equal(context.money(1484.52), '1,484.52 EUR');
  context.currentLang = 'de';
  assert.equal(context.money(1484.52), '1.484,52 EUR');
});

test('salary presets follow the input period, currency, and active input', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const start = html.indexOf('      function updateSalaryPresets() {');
  const end = html.indexOf('      function activateSalaryInput', start);
  assert.ok(start !== -1 && end !== -1);
  const buttons = [1500, 2000, 4000].map(monthly => ({
    dataset: { monthly },
    setAttribute(name, value) { this[name] = value; },
  }));
  const input = { value: '2000' };
  const context = {
    document: { querySelectorAll: () => buttons },
    getInputByMode: () => input,
    parseAmount: Number,
    round2: value => Math.round(value * 100) / 100,
    periodFactor: period => [12 / 2080, 12 / 260, 1, 12][period],
    convertCurrencyAmount: (amount, from, to, snapshot) => {
      const fromRate = snapshot.rates[from], toRate = snapshot.rates[to];
      return Number.isFinite(fromRate) && Number.isFinite(toRate)
        ? Math.round(amount / fromRate * toRate * 100) / 100 : null;
    },
    fxSnapshot: { rates: { EUR: 1, SEK: 10, USD: 1.12 } }, calculatorFxSnapshot: null,
    inputPeriod: 2, lastEdited: 'gross', currentLang: 'en', calculatorCurrency: 'EUR', getCurrencySymbol: () => '€',
  };
  vm.runInNewContext(html.slice(start, end), context);
  context.updateSalaryPresets();
  assert.equal(buttons[1].textContent, '2,000 EUR');
  assert.equal(buttons[1]['aria-pressed'], 'true');
  context.calculatorCurrency = 'SEK';
  input.value = '40000';
  context.updateSalaryPresets();
  assert.equal(buttons[2].value, 40000);
  assert.equal(buttons[2].textContent, '40,000 SEK');
  assert.equal(buttons[2]['aria-pressed'], 'true');
  context.fxSnapshot.rates.SEK = 11.2;
  input.value = '45000';
  context.updateSalaryPresets();
  assert.equal(buttons[2].value, 45000);
  assert.equal(buttons[2].textContent, '45,000 SEK');
  context.calculatorCurrency = 'USD';
  input.value = '4500';
  context.updateSalaryPresets();
  assert.equal(buttons[2].value, 4500);
  assert.equal(buttons[2].textContent, '4,500 USD');
  context.calculatorCurrency = 'EUR';
  context.inputPeriod = 0;
  context.currentLang = 'de';
  input.value = '11.54';
  context.updateSalaryPresets();
  assert.equal(buttons[1].value, 11.54);
  assert.equal(buttons[1].textContent, '11,54 EUR');
  assert.equal(buttons[1]['aria-pressed'], 'true');
  assert.equal(buttons[0]['aria-pressed'], 'false');
  context.calculatorCurrency = 'SEK';
  context.fxSnapshot.rates = { EUR: 1 };
  context.updateSalaryPresets();
  assert.equal(buttons[2].disabled, true);
  assert.equal(buttons[2].textContent, '— SEK');
});
