const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const languages = ['en', 'lv', 'ru', 'fi', 'sv', 'no', 'lt', 'de', 'fr', 'es', 'pt', 'it', 'el', 'nl',
  'et', 'da', 'pl', 'cs', 'hu', 'ro', 'bg', 'hr', 'sk', 'sl', 'ga', 'mt',
  'is', 'uk', 'sr', 'sq', 'mk', 'bs', 'tr'];
const context = vm.createContext({});
for (const language of languages) {
  const source = fs.readFileSync(path.join(root, 'translations', `${language}.js`), 'utf8');
  vm.runInContext(source, context);
}
vm.runInContext(fs.readFileSync(path.join(root, 'translations', 'countries.js'), 'utf8'), context);
const translations = vm.runInContext('I18N', context);
vm.runInContext(fs.readFileSync(path.join(root, 'countries.generated.js'), 'utf8'), context);
const countries = vm.runInContext('COUNTRIES', context);

test('every language provides all translation keys', () => {
  const keys = Object.keys(translations.en);
  for (const language of languages) {
    for (const key of keys) {
      assert.equal(typeof translations[language][key], 'string', `${language}.${key}`);
      assert.notEqual(translations[language][key].trim(), '', `${language}.${key}`);
    }
  }
});

test('every locale explicitly defines the full key registry without English fallback', () => {
  const englishKeys = Object.keys(translations.en).sort();
  for (const language of languages) {
    const localeContext = vm.createContext({});
    vm.runInContext(fs.readFileSync(path.join(root, 'translations', 'en.js'), 'utf8'), localeContext);
    const localeSource = fs.readFileSync(path.join(root, 'translations', `${language}.js`), 'utf8');
    assert.doesNotMatch(localeSource, /\.\.\.I18N\.en\b/, `${language} must not inherit English`);
    if (language !== 'en') {
      vm.runInContext(localeSource, localeContext);
    }
    const locale = vm.runInContext(`I18N.${language}`, localeContext);
    assert.deepEqual(Object.keys(locale).sort(), englishKeys, `${language} must define exactly the canonical keys`);
    for (const key of englishKeys) {
      assert.equal(typeof locale[key], 'string', `${language}.${key}`);
      assert.notEqual(locale[key].trim(), '', `${language}.${key}`);
      const placeholders = value => (value.match(/\{[A-Za-z][A-Za-z0-9_]*\}/g) || []).sort();
      assert.deepEqual(placeholders(locale[key]), placeholders(translations.en[key]),
        `${language}.${key} must preserve interpolation placeholders`);
    }
  }
});

test('core interface labels are not silently left in English', () => {
  const keys = ['title', 'done', 'selectCountries', 'compare', 'amount', 'currency', 'periodMonthly',
    'taxSettings', 'lang', 'country', 'selectLanguage', 'referenceCurrency', 'compareCurrency',
    'fxRateUnavailable', 'saveCalculation', 'tabSettings'];
  for (const language of languages.filter(code => code !== 'en')) {
    for (const key of keys) {
      assert.notEqual(translations[language][key], translations.en[key], `${language}.${key} needs localization`);
    }
  }
});

test('each country configuration references translated labels', () => {
  for (const [code, country] of Object.entries(countries)) {
    const keys = [country.nameKey, country.estimateNote, country.taxBookLabel,
      ...country.breakdown.map(item => item.label),
      ...country.settings.map(item => item.label),
      ...(country.quickAdjustments || []).map(item => item.label)].filter(Boolean);
    for (const language of languages) {
      for (const key of keys) {
        assert.ok(translations[language][key], `${code}: ${language}.${key}`);
      }
    }
  }
});

test('country quick option labels use translation keys', () => {
  for (const [code, country] of Object.entries(countries)) {
    for (const adjustment of country.quickAdjustments || []) {
      for (const option of adjustment.options) {
        assert.ok(option.labelKey, `${code}: ${adjustment.key}.${option.value}`);
        for (const language of languages) {
          assert.ok(translations[language][option.labelKey],
            `${code}: ${language}.${option.labelKey}`);
        }
      }
    }
  }
});

test('new country and language options are registered', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  for (const country of ['de', 'fr', 'es', 'pt', 'it', 'gr', 'nl', 'be',
    'at', 'bg', 'hr', 'cy', 'cz', 'dk', 'hu', 'ie', 'lu', 'mt', 'pl', 'ro', 'sk', 'si',
    'gb', 'ch', 'is', 'al', 'ba', 'by', 'li', 'md', 'mc', 'me', 'mk', 'rs', 'sm', 'ua', 'va', 'xk', 'tr', 'ru']) {
    assert.ok(countries[country], country);
  }
  for (const language of ['de', 'fr', 'es', 'pt', 'it', 'el', 'nl',
    'et', 'da', 'pl', 'cs', 'hu', 'ro', 'bg', 'hr', 'sk', 'sl', 'ga', 'mt',
    'is', 'uk', 'sr', 'sq', 'mk', 'bs', 'tr']) {
    assert.ok(translations[language], language);
    assert.ok(translations.en[`langOption${language[0].toUpperCase()}${language.slice(1)}`]);
    assert.ok(html.includes(`<option value="${language}">`), `${language} language option`);
    assert.ok(html.includes(`translations/${language}.js`), `${language} translation script`);
  }
});

test('salary labels support the selected country currency', () => {
  for (const language of languages) {
    for (const key of ['gross', 'net', 'employerCost']) {
      assert.ok(translations[language][key].includes('EUR'), `${language}.${key}`);
    }
  }
});

test('German breakdown labels do not reuse unrelated Latvian payroll rates', () => {
  for (const language of ['lv', 'ru', 'fi', 'sv', 'no', 'lt']) {
    assert.notEqual(translations[language].dePension, translations[language].empSocial);
    assert.notEqual(translations[language].deEmployerContributions, translations[language].employerSocial);
    assert.notEqual(translations[language].deIncomeTax, translations[language].incomeTax);
  }
  assert.match(translations.ru.dePension, /Пенсионное/);
  assert.match(translations.ru.deHealth, /Медицинское/);
});

test('comparison picker count reports selected and available countries', () => {
  assert.match(translations.en.selectedCountries, /\{available\}/);
  assert.match(fs.readFileSync(path.join(root, 'index.html'), 'utf8'), /comparison\.countries\.length.*t\.selectedCountries\.replace\('\{available\}'/);
  assert.doesNotMatch(translations.en.selectedCountries, /5/);
});

test('comparison count is prominent and comparison currency follows Calculator Parameters styling', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(html, /\.compare-country-sheet \.sheet-heading span\s*\{[^}]*font-size:\s*15px;[^}]*font-weight:\s*700/s);
  assert.match(html, /class="tax-year-control">\s*<select id="compare-currency-select" aria-labelledby="compare-currency-label"><\/select>\s*<svg/s);
  assert.match(html, /<span class="compare-base-amount-currency" id="compare-base-currency" aria-hidden="true"><\/span>/);
  assert.match(html, /\$\('compare-base-currency'\)\.textContent = comparisonCurrencySelect\.value/);
});

test('Latvian and Russian comparison currency copy is translated and has no obsolete five-country limit', () => {
  for (const language of ['lv', 'ru']) {
    assert.notEqual(translations[language].referenceCurrency, translations.en.referenceCurrency);
    assert.notEqual(translations[language].compareCurrency, translations.en.compareCurrency);
    assert.notEqual(translations[language].compareCurrencyNote, translations.en.compareCurrencyNote);
    assert.notEqual(translations[language].fxRateDate, translations.en.fxRateDate);
    assert.notEqual(translations[language].fxRateUnavailable, translations.en.fxRateUnavailable);
    assert.doesNotMatch(translations[language].chooseCountries, /5/);
  }
});

test('country pickers search localized names and currency codes and expose local currency', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(html, /function filterContextCountryOptions\(\)[\s\S]*?getCountryLabel\(code\).*?COUNTRIES\[code\]\.currency/);
  assert.match(html, /compareCountrySearchQuery[\s\S]*?getCountryLabel\(code\).*?COUNTRIES\[code\]\.currency/);
  assert.match(html, /scenarioElement\('div', COUNTRIES\[code\]\.currency, 'compare-country-currency'\)/);
  assert.match(html, /settings-tax-country'\)\.addEventListener\('click'/);
});

test('Saved empty state offers direct Calculator and Compare navigation', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(html, /function renderSavedScenarios\(\)[\s\S]*?saved-empty-state/);
  assert.match(html, /\[\[t\.tabCalculator, '#tab-calculator'\], \[t\.compare, '#tab-compare'\]\]/);
  assert.match(html, /app\.tab\.show\(target\)/);
});

test('mobile Sankey view includes a downward cue for chart continuation', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(html, /@media \(max-width: 600px\)\s*\{\s*#breakdown-flow-svg::after\s*\{\s*content: '↓'/);
});

test('FX retry forces refresh, disables while active, and preserves last-rate date context', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(html, /function refreshFxSnapshot\(force = false\)/);
  assert.match(html, /if \(force\) calculatorFxSnapshot = null/);
  assert.match(html, /if \(force \|\| !calculatorFxSnapshot \|\| !calculatorFxSnapshot\.date\) recalc\(\)/);
  assert.match(html, /button\.disabled = fxRefreshing/);
  assert.match(html, /refreshFxSnapshot\(true\)/);
  assert.match(html, /fxRateDate\.replace\('\{date\}'/);
});
