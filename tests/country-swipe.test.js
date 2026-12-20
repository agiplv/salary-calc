const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function setup() {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const start = html.indexOf("      const countrySelector = $('country-selector');");
  const end = html.indexOf("      langSelect.addEventListener('change'", start);
  assert.ok(start !== -1 && end !== -1, 'country swipe handlers exist');
  const handlers = {};
  const selector = { addEventListener: (type, handler) => { handlers[type] = handler; } };
  const countrySelect = {
    options: [{ value: 'lv' }, { value: 'ee' }, { value: 'lt' }],
    selectedIndex: 1,
  };
  const applied = [];
  vm.runInNewContext(html.slice(start, end), {
    $: () => selector,
    countrySelect,
    applyCountry: country => {
      applied.push(country);
      countrySelect.selectedIndex = countrySelect.options.findIndex(option => option.value === country);
    },
  });
  const touch = (x, y, identifier = 1) => ({ clientX: x, clientY: y, identifier });
  const dispatch = (type, touches, changedTouches = touches) => {
    const event = { touches, changedTouches, prevented: false, preventDefault() { this.prevented = true; } };
    handlers[type](event);
    return event;
  };
  const swipe = (dx, dy = 0) => {
    dispatch('touchstart', [touch(100, 100)]);
    return dispatch('touchend', [], [touch(100 + dx, 100 + dy)]);
  };
  return { applied, countrySelect, dispatch, swipe, touch };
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
