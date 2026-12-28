/* Everything to change at launch lives here. */
const CONFIG = {
  name: 'Wake the Bull',
  ticker: 'WAKE',
  released: false,        // THE LAUNCH SWITCH. true turns off the demo and starts live data
  ca: '',                 // pump.fun contract address. Empty until the new coin exists; the first one, WakeBRKwjWTKPy3iefRzfe3o5udbdTic6ggPCcqDAff, was called off on 2026-12-28
  oldCa: 'WakeBRKwjWTKPy3iefRzfe3o5udbdTic6ggPCcqDAff', // the coin that was called off, named at the bottom of the page so nobody buys it by mistake
  testCa: '',             // off. Put a coin's address here to bring back the test page, /?test or /?test=ANOTHER_ADDRESS
  x: '',                  // X profile link, e.g. https://x.com/yourcoin
  feeWallet: '',          // public address that collects the creator fees. Empty: read from the coin itself
  marketApi: '/api/market',
  feesApi: '/api/fees',   // returns {"sol": number}. Used only once released
  holdersApi: '/api/holders', // returns {"count": number, "holders": [{"w": address, "n": tokens}]}
  feesSol: null,          // or type the fee total by hand
  burnTx: ''              // Solscan link to the burn, once it has happened
};
/* Which market is the coin's real one? Anybody can open a side pool with a few dollars in it and a nonsense price, so:
   a PumpSwap pool with real money in it (the coin has graduated), else the pool our server confirmed on chain, else pump.fun itself. */
CONFIG.pickPair = (pairs, mint, pool) => {
  const l = (pairs || []).filter(p => p.baseToken?.address === mint && (p.marketCap || p.fdv) && +p.priceUsd > 0).sort((a, b) => (b.liquidity?.usd || 0) - (a.liquidity?.usd || 0));
  return l.find(p => p.dexId === 'pumpswap' && p.liquidity?.usd >= 1000) || (pool && l.find(p => p.pairAddress === pool)) || l.find(p => p.dexId === 'pumpfun') || l[0];
};
/* Market cap in SOL, read from pump.fun's own accounts. Used by the page and by our server, so both always agree.
   curve: the bonding curve account. pool: the graduated pool, its token vault and its SOL vault. */
CONFIG.capOf = (kind, acc, supply) => {
  const u = (b, o) => Number(new DataView(b.buffer, b.byteOffset).getBigUint64(o, true)), i = (b, o) => Number(new DataView(b.buffer, b.byteOffset).getBigInt64(o, true));
  if (kind === 'curve') { const tok = u(acc[0], 8), sol = u(acc[0], 16); return { done: acc[0][48] === 1, sol: tok && sol ? sol / tok * supply / 1e9 : 0 }; }
  const [pool, base, quote] = acc, virt = pool.length >= 261 ? i(pool, 245) : 0, tok = u(base, 64); return { done: true, sol: tok ? (u(quote, 64) + virt) / tok * supply / 1e9 : 0 };
};
if (typeof module !== 'undefined') module.exports = CONFIG;
