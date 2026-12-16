const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const languages = ['en', 'lv', 'ru', 'fi', 'sv', 'no', 'lt'];
const context = vm.createContext({});
for (const language of languages) {
  const source = fs.readFileSync(path.join(root, 'translations', `${language}.js`), 'utf8');
  vm.runInContext(source, context);
}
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

test('each country configuration references translated labels', () => {
  for (const [code, country] of Object.entries(countries)) {
    const keys = [country.nameKey, country.estimateNote, country.taxBookLabel,
      ...country.breakdown.map(item => item.label),
      ...country.settings.map(item => item.label)].filter(Boolean);
    for (const language of languages) {
      for (const key of keys) {
        assert.ok(translations[language][key], `${code}: ${language}.${key}`);
      }
    }
  }
});

test('salary labels support the selected country currency', () => {
  for (const language of languages) {
    for (const key of ['gross', 'net', 'employerCost']) {
      assert.ok(translations[language][key].includes('EUR'), `${language}.${key}`);
    }
  }
});
