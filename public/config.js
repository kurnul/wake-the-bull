/* Everything to change at launch lives here. */
const CONFIG = {
  name: 'Wake the Bull',
  ticker: 'WAKE',
  released: false,        // THE LAUNCH SWITCH. true turns off the demo and starts live data
  ca: 'WakeBRKwjWTKPy3iefRzfe3o5udbdTic6ggPCcqDAff', // pump.fun contract address, shown on the page either way
  testCa: 'LGDBbYR7bbcHHjNcRTWFcQuSJ3M2ArypHFbd2FmFzpump', // only for the test page, /?test. Empty turns that page off
  x: '',                  // X profile link, e.g. https://x.com/yourcoin
  feeWallet: '',          // public address that collects the creator fees. Empty: read from the coin itself
  marketApi: '/api/market',
  feesApi: '/api/fees',   // returns {"sol": number}. Used only once released
  holdersApi: '/api/holders', // returns {"count": number, "holders": [{"w": address, "n": tokens}]}
  feesSol: null,          // or type the fee total by hand
  burnTx: ''              // Solscan link to the burn, once it has happened
};
if (typeof module !== 'undefined') module.exports = CONFIG;
