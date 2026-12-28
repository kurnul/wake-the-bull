const { FEES, PUMP, AMM, SOL, pda, rpc, send } = require('./_lib.js');
/* unclaimed pump.fun fees, unclaimed PumpSwap fees, and whatever already sits in the fee wallet */
module.exports = async (req, res) => {
  if (!FEES) return send(res, 60, { sol: null });
  try { const wsol = async o => (await rpc('getTokenAccountsByOwner', [o, { mint: SOL }, { encoding: 'jsonParsed' }])).value.reduce((n, a) => n + +a.account.data.parsed.info.tokenAmount.uiAmount, 0);
    const vault = pda(['creator-vault', FEES], PUMP), [a, b, c, d] = await Promise.all([rpc('getBalance', [FEES]), rpc('getBalance', [vault]), wsol(pda(['creator_vault', FEES], AMM)), wsol(FEES)]);
    const parts = { wallet: a.value / 1e9 + d, curve: Math.max(0, b.value / 1e9 - .00089), swap: c }; send(res, 30, { sol: parts.wallet + parts.curve + parts.swap, parts });
  } catch (e) { console.error('fees', e.message); send(res, 0, { error: 'Fees unavailable' }, 503); }
};
