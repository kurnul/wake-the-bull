/* Everything to change at launch lives here. */
const CONFIG = {
  name: 'Wake the Bull',
  ticker: 'WAKE',
  released: false,        // THE LAUNCH SWITCH. true turns off the demo and starts live data
  ca: 'WakeBRKwjWTKPy3iefRzfe3o5udbdTic6ggPCcqDAff', // pump.fun contract address, shown on the page either way
  testCa: '5n9EhMVBrVbQmKG1ttzy2Q6BJ3BBKeCJpqj7vVwgBu9D', // only for the test page, /?test. Empty turns that page off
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
if (typeof module !== 'undefined') module.exports = CONFIG;
