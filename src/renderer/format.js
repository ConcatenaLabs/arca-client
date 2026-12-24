'use strict';
// Pure amount and fee formatters shared by the renderer and its unit tests.
// Every Sequentia asset amount the wallet prints is in the asset's own atoms,
// never scaled into whole units: naming "atoms of <asset>" avoids reading 192
// atoms as 192 whole units of the ticker.

(function init(root) {
  function group(n) {
    const s = String(n);
    if (!/^[0-9]+$/.test(s)) return s;
    return s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function assetName(id, labels) {
    if (!id) return '';
    if (id === 'BTC') return 'BTC';
    return (labels && labels[id]) || `${id.slice(0, 8)}…${id.slice(-4)}`;
  }

  function atomsText(amount, asset, labels) {
    if (amount == null || amount === '') return '—';
    const unit = String(amount) === '1' ? 'atom' : 'atoms';
    const name = asset ? assetName(asset, labels) : '';
    return name ? `${group(amount)} ${unit} of ${name}` : `${group(amount)} ${unit}`;
  }

  function feeText(f, labels) {
    return f ? atomsText(f.amount, f.asset, labels) : '—';
  }

  function feeListText(fees, labels, empty = '0 atoms') {
    const text = (fees || []).map((f) => feeText(f, labels)).join(' + ');
    return text || empty;
  }

  function formatExitClaimQuote(q, labels) {
    const hours = Math.round(q.exit_delay_seconds / 3600);
    const fee = feeListText(q.claim && q.claim.fee, labels, '—');
    const pays = atomsText(q.claim && q.claim.pays, q.asset, labels);
    return `The claim, once the exit delay of ${hours} h has run: ${q.claim.vsize} vB, fee ${fee}, paying ${pays}.`;
  }

  const api = { group, assetName, atomsText, feeText, feeListText, formatExitClaimQuote };
  root.ArcaFormat = api;
  if (typeof module === 'object' && module && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
