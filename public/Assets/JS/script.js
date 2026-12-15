$(document).ready(function () {
  var GOAL_USD = 100000;
  var DEFAULT_RATES = {
    USD: { last: 68500, symbol: '$' },
    EUR: { last: 63200, symbol: '€' },
    JPY: { last: 10450000, symbol: '¥' },
    GBP: { last: 54100, symbol: '£' },
    CHF: { last: 60200, symbol: 'CHF ' },
    CAD: { last: 94800, symbol: 'CA$' }
  };

  function round2(val) {
    var num = Number(val);
    if (!Number.isFinite(num)) return '0.00';
    return (Math.round(num * 100) / 100).toFixed(2);
  }

  var progressEl = document.querySelector('#p3');
  var currentProgressPct = 0;

  function updateProgressBar(pct) {
    currentProgressPct = Math.min(100, Math.max(0, Number(pct) || 0));
    if (progressEl && progressEl.MaterialProgress) {
      progressEl.MaterialProgress.setProgress(currentProgressPct);
      progressEl.MaterialProgress.setBuffer(100);
    }
  }

  if (progressEl) {
    progressEl.addEventListener('mdl-componentupgraded', function () {
      updateProgressBar(currentProgressPct);
    });
  }

  function validQuote(entry) {
    return entry && Number.isFinite(entry.last) && entry.last > 0;
  }

  function renderTelemetry(balanceBtc, rates) {
    var hasBalance = Number.isFinite(balanceBtc) && balanceBtc >= 0;
    var safeBtc = hasBalance ? balanceBtc : 0;
    var hasUsd = rates && validQuote(rates.USD);
    var usdRate = hasUsd ? rates.USD.last : DEFAULT_RATES.USD.last;
    var goalBtc = GOAL_USD / usdRate;
    var isLive = hasBalance && hasUsd;
    var sample = 'Sample only · ';

    $('#walletData').text((isLive ? '' : sample) + safeBtc.toFixed(4) + ' BTC out of ' + goalBtc.toFixed(2) + ' BTC');
    if (progressEl) progressEl.hidden = !isLive;
    updateProgressBar(isLive ? ((safeBtc * usdRate) / GOAL_USD) * 100 : 0);

    var currencies = ['USD', 'EUR', 'JPY', 'GBP', 'CHF', 'CAD'];
    currencies.forEach(function (code) {
      var hasQuote = hasUsd && validQuote(rates[code]);
      var entry = hasQuote ? rates[code] : DEFAULT_RATES[code];
      var rate = entry.last;
      var symbol = entry.symbol || DEFAULT_RATES[code].symbol;
      var raised = round2(safeBtc * rate);
      var target = round2(code === 'USD' ? GOAL_USD : goalBtc * rate);
      var label = isLive && hasQuote ? '' : sample;
      $('#' + code + 'Data').text(label + symbol + raised + ' ' + code + ' out of ' + symbol + target + ' ' + code);
    });
  }

  // Fetch live BTC address balance and currency ticker asynchronously without blocking the main thread
  var balancePromise = $.ajax({
    url: 'https://api.blockcypher.com/v1/btc/main/addrs/1PsA7MX1jDYcTqRTJusLrC4Cds8y5bmWJJ/balance',
    dataType: 'json',
    timeout: 6000
  }).then(
    function (data) {
      var raw = data && data.final_balance;
      return Number.isSafeInteger(raw) && raw >= 0 ? raw / 1e8 : null;
    },
    function () {
      return null;
    }
  );

  var tickerPromise = $.ajax({
    url: 'https://blockchain.info/ticker?cors=true',
    dataType: 'json',
    timeout: 6000
  }).then(
    function (data) {
      return data;
    },
    function () {
      return null;
    }
  );

  $.when(balancePromise, tickerPromise).done(function (balanceBtc, rates) {
    renderTelemetry(balanceBtc, rates);
  });
});
