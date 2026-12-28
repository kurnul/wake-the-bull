const { CONFIG, caOf, FEES, PUMP, AMM, SOL, pda, rpc, curve, send } = require('./_lib.js');
/* unclaimed pump.fun fees, unclaimed PumpSwap fees, and whatever already sits in the fee wallet */
module.exports = async (req, res) => {
  const CA = caOf(req), named = CA && CA === CONFIG.ca && FEES; if (!CA && !named) return send(res, 60, { sol: null });
  try { const W = named || (await curve(CA))?.creator; if (!W) return send(res, 60, { sol: null });
    const wsol = async o => (await rpc('getTokenAccountsByOwner', [o, { mint: SOL }, { encoding: 'jsonParsed' }])).value.reduce((n, a) => n + +a.account.data.parsed.info.tokenAmount.uiAmount, 0);
    const vault = pda(['creator-vault', W], PUMP), [a, b, c, d] = await Promise.all([named ? rpc('getBalance', [W]) : { value: 0 }, rpc('getBalance', [vault]), wsol(pda(['creator_vault', W], AMM)), named ? wsol(W) : 0]);
    const parts = { wallet: a.value / 1e9 + d, curve: Math.max(0, b.value / 1e9 - .00089), swap: c }; send(res, 30, { sol: parts.wallet + parts.curve + parts.swap, parts });
  } catch (e) { console.error('fees', e.message); send(res, 0, { error: 'Fees unavailable' }, 503); }
};
