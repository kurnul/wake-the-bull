const { CONFIG, caOf, SOL, get, where, pairs, send } = require('./_lib.js');
async function solPrice() {
  try { const p = +(await get('https://api.coinbase.com/v2/prices/SOL-USD/spot')).data.amount; if (p > 0) return p; } catch {}
  const p = (await pairs(SOL)).filter(p => p.baseToken.address === SOL && /^USD/.test(p.quoteToken.symbol)).sort((a, b) => (b.liquidity?.usd || 0) - (a.liquidity?.usd || 0))[0]; return p ? +p.priceUsd : 0;
}
const seen = {};
async function history(CA, pool, supply) {
  if (Date.now() - (seen[CA]?.at || 0) < 6e4) return; const u = f => `https://api.geckoterminal.com/api/v2/networks/solana/pools/${pool}/ohlcv/${f}&currency=usd&token=${CA}`, row = k => ({ o: k[1] * supply, h: k[2] * supply, l: k[3] * supply, c: k[4] * supply });
  const [a, b] = await Promise.all([get(u('minute?aggregate=15&limit=120')), get(u('hour?aggregate=1&limit=1000'))]), L = j => j.data.attributes.ohlcv_list; const all = [...L(a), ...L(b)];
  /* body highs, not wicks: one freak trade should not open the burn gate */
  seen[CA] = { at: Date.now(), l: L(a).reverse().map(row), high: Math.max(0, ...all.map(k => Math.max(k[1], k[4]) * supply)) };
}
/* The price comes from pump.fun's own contract. DexScreener only adds the change figures, and stands in for coins that are not on pump.fun.
   `read` tells the page which accounts to watch, so it can follow the price itself every couple of seconds. */
module.exports = async (req, res) => {
  const CA = caOf(req); if (!CA) return send(res, 60, { live: false });
  const errs = [], safe = p => p.catch(e => { errs.push(e.message); return null; }); let cap = 0, from = '', pool = '', units = 1e9;
  const [w, sol0, list] = await Promise.all([safe(where(CA)), safe(solPrice()), safe(pairs(CA))]); let sol = sol0 || 0;
  if (w && w.cap && sol) { cap = w.cap * sol; from = 'pump.fun'; pool = w.acc[0]; units = w.supply / 1e6; }
  const p = CONFIG.pickPair(list, CA, pool), m = p?.priceChange || {};
  if (!cap && p) { cap = p.marketCap || p.fdv; from = 'dexscreener'; pool = p.pairAddress; units = cap / p.priceUsd; }
  if (pool) await safe(history(CA, pool, units)); if (errs.length) console.warn('market', errs.join(' | '));
  if (!cap) return send(res, 2, { live: true, waiting: true }); /* switched on, but the coin is not on pump.fun yet */
  const hist = seen[CA] || { l: [], high: 0 };
  send(res, 20, { live: true, cap, sol, from, pool, read: from === 'pump.fun' ? { kind: w.kind, acc: w.acc, supply: w.supply } : null, change: { h1: m.h1 || 0, h24: m.h24 || 0 }, high: Math.max(cap, hist.high), hist: hist.l });
};
