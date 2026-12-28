const { CONFIG, caOf, SOL, get, curve, pairs, send } = require('./_lib.js');
async function solPrice() { const ps = await pairs(SOL), p = ps.filter(p => p.baseToken.address === SOL && /^USD/.test(p.quoteToken.symbol)).sort((a, b) => (b.liquidity?.usd || 0) - (a.liquidity?.usd || 0))[0]; return p ? +p.priceUsd : 0; }
const seen = {};
async function history(CA, pool, supply) {
  if (Date.now() - (seen[CA]?.at || 0) < 6e4) return; const u = f => `https://api.geckoterminal.com/api/v2/networks/solana/pools/${pool}/ohlcv/${f}&currency=usd&token=${CA}`, row = k => ({ o: k[1] * supply, h: k[2] * supply, l: k[3] * supply, c: k[4] * supply });
  const [a, b] = await Promise.all([get(u('minute?aggregate=15&limit=120')), get(u('hour?aggregate=1&limit=1000'))]), L = j => j.data.attributes.ohlcv_list; const all = [...L(a), ...L(b)];
  /* body highs, not wicks: one freak trade should not open the burn gate */
  seen[CA] = { at: Date.now(), l: L(a).reverse().map(row), high: Math.max(0, ...all.map(k => Math.max(k[1], k[4]) * supply)) };
}
module.exports = async (req, res) => {
  const CA = caOf(req); if (!CA) return send(res, 60, { live: false });
  const errs = []; let cap = 0, sol = 0, m = {}, pool = '', from = '';
  let c = null; try { c = await curve(CA); } catch (e) { errs.push(e.message); }
  try { const l = await pairs(CA), home = c && l.filter(p => p.dexId === (c.done ? 'pumpswap' : 'pumpfun') && p.baseToken?.address === CA).sort((a, b) => (b.liquidity?.usd || 0) - (a.liquidity?.usd || 0))[0], p = CONFIG.pickPair(c && !c.done ? l.filter(p => p.dexId === 'pumpfun') : l, CA, home?.pairAddress); if (p) { cap = p.marketCap || p.fdv; m = p.priceChange || {}; pool = p.pairAddress; from = 'dexscreener'; if (p.quoteToken?.symbol === 'SOL') sol = p.priceUsd / p.priceNative; try { await history(CA, pool, cap / p.priceUsd); } catch (e) { errs.push(e.message); } } } catch (e) { errs.push(e.message); }
  if (!cap) try { if (c && !c.done && c.capSol) { sol = await solPrice(); cap = c.capSol * sol; from = 'chain'; } } catch (e) { errs.push(e.message); }
  if (!sol) try { sol = await solPrice(); } catch {}
  if (errs.length) console.warn('market', errs.join(' | '));
  if (!cap) return send(res, 0, { live: true, error: 'No price yet' }, 503);
  const hist = seen[CA] || { l: [], high: 0 };
  send(res, 8, { live: true, cap, sol, from, pool, change: { h1: m.h1 || 0, h24: m.h24 || 0 }, high: Math.max(cap, hist.high), hist: hist.l });
};
