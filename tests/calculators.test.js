const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const context = vm.createContext({
  taxBookToggle: { checked: true },
  getDependents: () => 1,
});
const countries = {
  lv: ['lvBreakdownFromGross', 'lvGrossFromNet', 'lvGrossFromEmployerCost'],
  ee: ['eeBreakdownFromGross', 'eeGrossFromNet', 'eeGrossFromEmployerCost'],
  se: ['seBreakdownFromGross', 'seGrossFromNet', 'seGrossFromEmployerCost'],
  lt: ['ltBreakdownFromGross', 'ltGrossFromNet', 'ltGrossFromEmployerCost'],
  fi: ['fiBreakdownFromGross', 'fiGrossFromNet', 'fiGrossFromEmployerCost'],
  no: ['noBreakdownFromGross', 'noGrossFromNet', 'noGrossFromEmployerCost'],
};

for (const country of Object.keys(countries)) {
  const source = fs.readFileSync(path.join(root, 'countries', `${country}.js`), 'utf8');
  vm.runInContext(source, context);
}

for (const [country, [breakdownName, grossFromNetName, grossFromEmployerName]] of Object.entries(countries)) {
  test(`${country} calculator converts gross, net, and employer cost consistently`, () => {
    const gross = 5000;
    const breakdown = vm.runInContext(`${breakdownName}(${gross})`, context);
    const grossFromNet = vm.runInContext(`${grossFromNetName}(${breakdown.net})`, context);
    const grossFromEmployerCost = vm.runInContext(`${grossFromEmployerName}(${breakdown.totalEmployerCost})`, context);

    assert.ok(Number.isFinite(breakdown.net));
    assert.ok(Number.isFinite(breakdown.totalEmployerCost));
    assert.ok(Math.abs(grossFromNet - gross) < 1e-8);
    assert.ok(Math.abs(grossFromEmployerCost - gross) < 1e-8);
  });
}
