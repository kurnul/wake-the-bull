/* Everything to change at launch lives here. */
const CONFIG = {
  name: 'Wake the Bull',
  ticker: 'WAKE',
  ca: '',                 // pump.fun contract address. Filling this in turns off the preview and starts live data
  x: '',                  // X profile link, e.g. https://x.com/yourcoin
  feeWallet: '',          // public address that collects the creator fees
  marketApi: '/api/market',
  feesApi: '/api/fees',   // returns {"sol": number}. Used only when ca is set
  holdersApi: '/api/holders', // returns {"count": number, "holders": [{"w": address, "n": tokens}]}
  feesSol: null,          // or type the fee total by hand
  burnTx: ''              // Solscan link to the burn, once it has happened
};
if (typeof module !== 'undefined') module.exports = CONFIG;
