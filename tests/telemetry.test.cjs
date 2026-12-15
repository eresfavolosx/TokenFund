const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');

function render(online, ticker = {USD:{last:50000, symbol:'$'}}, wallet = {final_balance:100000000}) {
  const values = {};
  const document = { querySelector: () => null };
  const $ = id => ({ ready: fn => fn(), text: value => { values[id] = value; } });
  $.ajax = ({url}) => ({ then: (ok, fail) => online
    ? ok(url.includes('ticker') ? ticker : wallet)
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
  assert.match(data['#walletData'], /^Sample only/);
  for (const code of ['USD','EUR','JPY','GBP','CHF','CAD']) {
    assert.match(data['#'+code+'Data'], /^Sample only.*0[.]00 /);
  }
});

test('keeps the full goal precision and flags only missing or invalid rates', () => {
  const data = render(true, {
    USD: {last:60000, symbol:'$'},
    EUR: {last:54000, symbol:'€'},
    GBP: {last:-100, symbol:'£'}
  });
  assert.equal(data['#EURData'], '€54000.00 EUR out of €90000.00 EUR');
  assert.match(data['#GBPData'], /^Sample only/);
  assert.match(data['#CADData'], /^Sample only/);
});

test('distinguishes a zero balance from bad API data', () => {
  assert.match(render(true, undefined, {final_balance:0})['#walletData'], /^0.0000 BTC/);
  assert.match(render(true, undefined, {})['#USDData'], /^Sample only/);
  assert.match(render(true, {USD:{last:0}})['#walletData'], /^Sample only/);
});
