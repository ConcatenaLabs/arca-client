'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { group, assetName, atomsText, feeText, feeListText, formatExitClaimQuote } = require('../src/renderer/format');

const USDX = '11'.repeat(32);
const SEQ = '22'.repeat(32);
const UNNAMED = 'abcdef0123456789'.repeat(4);
const LABELS = { [USDX]: 'USDX', [SEQ]: 'SEQ' };

test('fees and amounts name atoms explicitly rather than bare asset tickers', () => {
  assert.strictEqual(feeText({ amount: '192', asset: USDX }, LABELS), '192 atoms of USDX');
  assert.strictEqual(feeText({ amount: '288', asset: USDX }, LABELS), '288 atoms of USDX');
  assert.strictEqual(feeText({ amount: '1', asset: USDX }, LABELS), '1 atom of USDX');
  assert.strictEqual(feeText({ amount: '0', asset: USDX }, LABELS), '0 atoms of USDX');
  assert.strictEqual(feeText({ amount: '30', asset: UNNAMED }, LABELS), '30 atoms of abcdef01…6789');
  assert.strictEqual(feeText(null, LABELS), '—');
});

test('board fee formatting keeps the grouped atom count as the leading token', () => {
  const shown = feeText({ amount: '1234', asset: USDX }, LABELS);
  assert.strictEqual(shown, '1,234 atoms of USDX');
  assert.match(shown, /^\d[\d,]* /);
  assert.strictEqual(shown.split(' ')[0].replace(/,/g, ''), '1234');
});

test('exit step fee lists handle multiple assets and zero-fee steps', () => {
  assert.strictEqual(
    feeListText([{ amount: '192', asset: USDX }, { amount: '15', asset: SEQ }], LABELS),
    '192 atoms of USDX + 15 atoms of SEQ',
  );
  assert.strictEqual(feeListText([], LABELS), '0 atoms');
  assert.strictEqual(feeListText([], LABELS, ''), '');
});

test('exit claim quote names both the fee and payout in atoms of the asset', () => {
  const line = formatExitClaimQuote({
    asset: USDX,
    exit_delay_seconds: 129600,
    claim: {
      vsize: 168,
      fee: [{ amount: '22', asset: USDX }],
      pays: '1999999978',
    },
  }, LABELS);
  assert.strictEqual(
    line,
    'The claim, once the exit delay of 36 h has run: 168 vB, fee 22 atoms of USDX, paying 1,999,999,978 atoms of USDX.',
  );
  assert.ok(!line.includes('22 USDX'), 'must not print bare ticker beside atom count');
});

test('exit claim quote renders an omitted fee as a dash rather than zero atoms', () => {
  const line = formatExitClaimQuote({
    asset: USDX,
    exit_delay_seconds: 129600,
    claim: {
      vsize: 168,
      pays: '1999999978',
    },
  }, LABELS);
  assert.strictEqual(
    line,
    'The claim, once the exit delay of 36 h has run: 168 vB, fee —, paying 1,999,999,978 atoms of USDX.',
  );
  assert.ok(!line.includes('0 atoms'));
});

test('atomsText handles missing asset and missing amount cleanly', () => {
  assert.strictEqual(atomsText('1999999978', null, LABELS), '1,999,999,978 atoms');
  assert.strictEqual(atomsText('1', null, LABELS), '1 atom');
  assert.strictEqual(atomsText(null, USDX, LABELS), '—');
  assert.strictEqual(atomsText('', USDX, LABELS), '—');
  assert.strictEqual(group('2000000'), '2,000,000');
  assert.strictEqual(assetName('BTC', LABELS), 'BTC');
});
