/* Shared by the three endpoints. The coin address comes from config.js, so it is set in one place. */
const { PublicKey } = require('@solana/web3.js');
const CONFIG = require('../public/config.js');
/* /?test reads the test coin; everyone else gets SNOOZE, and only once it is released */
const caOf = req => !CONFIG.released && CONFIG.testCa && req.query?.test !== undefined ? (/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(req.query.test) ? req.query.test : CONFIG.testCa) : process.env.WAKE_CA || (CONFIG.released ? CONFIG.ca : ''), FEES = process.env.FEE_WALLET || CONFIG.feeWallet;
const RPC = process.env.SOLANA_RPC || (process.env.HELIUS_API_KEY ? 'https://mainnet.helius-rpc.com/?api-key=' + process.env.HELIUS_API_KEY : 'https://api.mainnet-beta.solana.com');
const PUMP = new PublicKey('6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P'), AMM = new PublicKey('pAMMBay6oceH9fJKBRHGP5D4bD4sWpmSwMn52FMfXEA');
const SOL = 'So11111111111111111111111111111111111111112';
const pda = ([label, key], prog) => PublicKey.findProgramAddressSync([Buffer.from(label), new PublicKey(key).toBuffer()], prog)[0].toBase58();
const get = async (u, o = {}) => { const r = await fetch(u, { ...o, signal: AbortSignal.timeout(8000), headers: { accept: 'application/json', ...o.headers } }); if (!r.ok) throw new Error(new URL(u).hostname + ' ' + r.status); return r.json(); };
const rpc = async (method, params) => { const j = await get(RPC, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) }); if (j.error) throw new Error(method + ': ' + j.error.message); return j.result; };
const pairs = async mint => (await get('https://api.dexscreener.com/latest/dex/tokens/' + mint)).pairs || [];
/* pump.fun price straight from the chain, for the minutes before DexScreener lists the coin */
async function curve(mint) {
  const a = (await rpc('getAccountInfo', [pda(['bonding-curve', mint], PUMP), { encoding: 'base64', commitment: 'confirmed' }])).value; if (!a) return null;
  const b = Buffer.from(a.data[0], 'base64'), tok = Number(b.readBigUInt64LE(8)), sol = Number(b.readBigUInt64LE(16)), supply = Number(b.readBigUInt64LE(40)), done = b[48] === 1;
  return { done, supply, creator: b.length >= 81 ? new PublicKey(b.subarray(49, 81)).toBase58() : null, len: b.length, capSol: tok && sol ? sol / tok * supply / 1e9 : 0 };
}
/* where the coin's real price lives: pump.fun's own curve, then the one PumpSwap pool pump.fun creates when a coin graduates.
   Side pools cannot be mistaken for it, because its address is worked out from the coin's. */
const key = s => new PublicKey(s).toBuffer();
async function where(mint) {
  const [c, coin] = await Promise.all([curve(mint), rpc('getAccountInfo', [mint, { encoding: 'base64', commitment: 'confirmed' }])]); if (!c) return null;
  /* what is left after burns, which is also what pump.fun multiplies by */
  const supply = coin.value ? Number(Buffer.from(coin.value.data[0], 'base64').readBigUInt64LE(36)) || c.supply : c.supply;
  if (!c.done) return { kind: 'curve', acc: [pda(['bonding-curve', mint], PUMP)], supply, cap: c.capSol / c.supply * supply, creator: c.creator };
  const boss = PublicKey.findProgramAddressSync([Buffer.from('pool-authority'), key(mint)], PUMP)[0], pool = PublicKey.findProgramAddressSync([Buffer.from('pool'), Buffer.from([0, 0]), boss.toBuffer(), key(mint), key(SOL)], AMM)[0].toBase58();
  const a = (await rpc('getAccountInfo', [pool, { encoding: 'base64', commitment: 'confirmed' }])).value; if (!a) return null; const b = Buffer.from(a.data[0], 'base64'), k = o => new PublicKey(b.subarray(o, o + 32)).toBase58(), acc = [pool, k(139), k(171)];
  const v = (await rpc('getMultipleAccounts', [acc, { encoding: 'base64', commitment: 'confirmed' }])).value.map(x => new Uint8Array(Buffer.from(x.data[0], 'base64')));
  return { kind: 'pool', acc, supply, cap: CONFIG.capOf('pool', v, supply).sol, creator: c.creator };
}
/* every reply is cached at Vercel's edge, so a thousand visitors cost one upstream call */
const send = (res, secs, body, code = 200) => { res.setHeader('cache-control', code === 200 ? `public, max-age=0, s-maxage=${secs}${secs < 20 ? '' : ', stale-while-revalidate=' + secs * 4}` : 'no-store'); res.status(code).json(body); };
module.exports = { CONFIG, caOf, FEES, PUMP, AMM, SOL, pda, get, rpc, curve, where, pairs, send };
