const { where, caOf, PUMP, pda, rpc, pairs, send } = require('./_lib.js');
module.exports = async (req, res) => {
  const CA = caOf(req); if (!CA) return send(res, 60, { count: 0, holders: [] });
  try {
    /* pools and the bonding curve hold tokens too, but they are not people */
    const skip = new Set([pda(['bonding-curve', CA], PUMP)]); try { const w = await where(CA); if (w) skip.add(w.acc[0]); } catch {} try { for (const p of await pairs(CA)) skip.add(p.pairAddress); } catch {}
    const by = new Map(), add = (w, n) => n > 0 && !skip.has(w) && by.set(w, (by.get(w) || 0) + n); let full = true;
    try { let page = 1, cursor; for (; page <= 10; page++) { const r = await rpc('getTokenAccounts', { mint: CA, limit: 1000, ...(cursor ? { cursor } : {}) }), l = r.token_accounts || []; for (const a of l) add(a.owner, a.amount / 1e6); cursor = r.cursor; if (!cursor || l.length < 1000) break; } }
    catch { /* no Helius key: the 20 largest accounts are still public */
      full = false; by.clear(); const top = (await rpc('getTokenLargestAccounts', [CA])).value, info = (await rpc('getMultipleAccounts', [top.map(a => a.address), { encoding: 'jsonParsed' }])).value; top.forEach((a, i) => add(info[i]?.data?.parsed?.info?.owner || a.address, +a.uiAmountString)); }
    const l = [...by].map(([w, n]) => ({ w, n: Math.round(n) })).filter(h => h.n > 0).sort((a, b) => b.n - a.n);
    send(res, l.length ? 45 : 5, { count: full ? l.length : null, holders: l.slice(0, 100) });
  } catch (e) { console.error('holders', e.message); send(res, 0, { error: 'Holders unavailable' }, 503); }
};
