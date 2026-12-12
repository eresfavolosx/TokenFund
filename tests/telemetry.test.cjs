const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');

function render(online) {
  const values = {};
  const document = { querySelector: () => null };
  const $ = id => ({ ready: fn => fn(), text: value => { values[id] = value; } });
  $.ajax = ({url}) => ({ then: (ok, fail) => online
    ? ok(url.includes('ticker') ? {USD:{last:50000, symbol:'$'}} : {final_balance:100000000})
    : fail() });
  $.when = (...results) => ({ done: cb => cb(...results) });
  vm.runInNewContext(readFileSync('public/Assets/JS/script.js','utf8'), { $, document });
  return values;
}

test('converts satoshis and quotes the fundraising goal', () => {
  const data = render(true);
  assert.equal(data['#walletData'], '1.0000 BTC out of 2.00 BTC');
  assert.equal(data['#USDData'], '$50000.00 USD out of $100000.00 USD');
});
test('offline telemetry still renders every currency', () => {
  const data = render(false);
  for (const code of ['USD','EUR','JPY','GBP','CHF','CAD']) {
    assert.match(data['#'+code+'Data'], /0[.]00 /);
  }
});
