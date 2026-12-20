const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

test('salary summary updates and clears its net and tax progress', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const start = html.indexOf('      function render(result) {');
  const end = html.indexOf('      // ── Recalc', start);
  assert.ok(start !== -1 && end !== -1);

  const elements = new Map();
  function element(id) {
    if (!elements.has(id)) {
      const attributes = {};
      elements.set(id, {
        textContent: '',
        firstElementChild: { style: {} },
        classList: { toggle: (name, value) => { attributes[name] = value; } },
        setAttribute: (name, value) => { attributes[name] = String(value); },
        removeAttribute: name => { delete attributes[name]; },
        attributes,
      });
    }
    return elements.get(id);
  }
  const context = { $: element, money: value => String(value), COUNTRIES: { lv: { breakdown: [] } }, currentCountry: 'lv' };
  vm.runInNewContext(html.slice(start, end), context);

  context.render({ gross: 100, net: 56, totalEmployerCost: 125, taxableBase: 80 });
  const progress = element('salary-progress');
  assert.equal(element('bar-net-pct').textContent, '56%');
  assert.equal(element('bar-taxes-pct').textContent, '44%');
  assert.equal(progress.firstElementChild.style.transform, 'translate3d(-44%, 0, 0)');
  assert.equal(progress.attributes['aria-valuenow'], '56');
  assert.equal(progress.attributes['is-empty'], false);

  context.render({ gross: 0, net: 0, totalEmployerCost: 0, taxableBase: 0 });
  assert.equal(element('bar-net-pct').textContent, '—');
  assert.equal(element('bar-taxes-pct').textContent, '—');
  assert.equal(progress.firstElementChild.style.transform, 'translate3d(-100%, 0, 0)');
  assert.equal(progress.attributes['aria-valuenow'], undefined);
  assert.equal(progress.attributes['is-empty'], true);
});
