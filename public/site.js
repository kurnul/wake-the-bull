{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion:reduce)').matches, wait = ms => new Promise(r => setTimeout(r, ms));
const asked = new URLSearchParams(location.search).get('test'), TEST = !CONFIG.released && asked !== null && !!CONFIG.testCa, DATA = !TEST ? CONFIG.ca : /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(asked) ? asked : CONFIG.testCa, qs = TEST ? '?test=' + DATA : '';
const LIVE = TEST || CONFIG.released && !!CONFIG.ca, BURN = 15e4, S = { cap: LIVE ? 0 : 6200, high: 0, fees: LIVE ? null : 1.4, sol: 0, holders: [], count: null, waiting: false, read: null, pool: '' };
const usd = n => '$' + Math.round(n).toLocaleString('en-US'), short = w => w.slice(0, 4) + '…' + w.slice(-4), amount = n => n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + 'M' : n >= 1e3 ? Math.round(n / 1e3) + 'K' : String(Math.round(n));
const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

/* ---------- the hill ---------- */
let shown = stageAt(S.cap), form = '', busy = false;
const slim = matchMedia('(max-width:820px)'), scene = $('#scene'), spotEl = i => scene.querySelector(`.spot[data-i="${i}"]`), mover = i => spotEl(i).querySelector('.mover');
const SKY = ['#e6e4ff', '#ffe9e6', '#e6f8ee', '#fff0dc', '#dff4ff', '#d3f0ff'];
function draw() { form = slim.matches ? 'slim' : 'wide'; scene.innerHTML = Hill.svg(form, shown, S.cap); sky(); }
function sky() { document.documentElement.style.setProperty('--sky', SKY[shown]); }
function walk() { /* move the pink line, the pin and the sun to the market cap */
  const o = Hill.L[form], cap = Math.min(S.cap, BURN), p = Hill.spot(o, cap), i = stageAt(cap), s = STAGES[i], up = (i + (cap - s.lo) / (s.hi - s.lo)) / 6;
  scene.querySelector('.done').setAttribute('stroke-dasharray', `${p.len} 9999`); const pin = scene.querySelector('.pin'); pin.setAttribute('cx', p.x); pin.setAttribute('cy', p.y); pin.style.cx = p.x + 'px'; pin.style.cy = p.y + 'px'; scene.querySelector('.sun').style.transform = `translateY(${(o.sun[2] - o.sun[1]) * up}px)`;
}
const swap = i => { const o = Hill.L[form], t = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); t.innerHTML = Hill.animal(o, i, i <= shown); spotEl(i).replaceWith(t.firstChild); scene.querySelectorAll('.step').forEach((g, n) => { g.classList.toggle('lit', n <= shown); g.classList.toggle('now', n === shown); }); };
const move = (el, frames, ms, easing = 'ease-in-out') => calm ? Promise.resolve() : el.animate(frames, { duration: ms, easing }).finished.catch(() => {});
const T = (x, y, r = 0, sx = 1, sy = 1) => ({ transform: `translate(${x}px,${y}px) rotate(${r}deg) scale(${sx},${sy})` });
/* the awake animal hops over and gives the next one a nudge */
async function wake() {
  const i = shown, o = Hill.L[form], z = o.size[i], dx = o.w / 6 * .5 / z, dy = (o.ys[i + 1] - o.ys[i]) / z, a = mover(i); spotEl(i).parentNode.insertBefore(spotEl(i), scene.querySelector('.pin'));
  await move(a, [T(0, 0), T(0, 0, 0, 1.08, .88), { ...T(dx * .5, dy - 70, 6), offset: .55 }, T(dx, dy, 0, 1.08, .92), T(dx, dy)], 760);
  if (!calm) { const hold = a.animate([T(dx, dy), T(dx + 16, dy, 7), T(dx, dy), T(dx + 16, dy, 7), T(dx, dy)], { duration: 560, fill: 'forwards' }); await move(mover(i + 1), [T(0, 0), T(3, 0, 3), T(-3, 0, -3), T(3, 0, 3), T(0, 0)], 560); shown++; swap(i + 1); burst(i + 1); sky(); words(); say(i + 1, STAGES[i + 1].say[0]); await move(mover(i + 1), [T(0, 0, 0, 1.1, .8), T(0, -46, 0, .95, 1.08), T(0, 0, 0, 1.08, .9), T(0, 0)], 620); hold.cancel(); await move(a, [T(dx, dy), { ...T(dx * .5, dy - 50, -6), offset: .5 }, T(0, 0, 0, 1.08, .92), T(0, 0)], 640); }
  else { shown++; swap(i + 1); sky(); words(); }
}
async function sync() { if (busy) return; busy = true; try { while (stageAt(S.cap) !== shown) { if (stageAt(S.cap) > shown) await wake(); else { const i = shown--; swap(i); swap(shown); sky(); words(); await wait(calm ? 0 : 160); } } } finally { busy = false; words(); } }
function burst(i, n = 7) { if (calm) return; const o = Hill.L[form], fx = scene.querySelector('.fx'), x = (i + .5) * o.w / 6, y = o.ys[i] - 150 * o.size[i], u = o.size[i]; for (let k = 0; k < n; k++) { const h = document.createElementNS('http://www.w3.org/2000/svg', 'path'); h.setAttribute('d', 'M0 8 C-18 -6 -8 -20 0 -9 C8 -20 18 -6 0 8 Z'); h.setAttribute('fill', ['#ff6f8e', '#ffd95e', '#fff'][k % 3]); h.setAttribute('stroke', '#47304f'); h.setAttribute('stroke-width', 3); fx.append(h); const a = (k / n - .5) * 2.6; h.animate([{ transform: `translate(${x}px,${y}px) scale(${u * .6})`, opacity: 1 }, { transform: `translate(${x + Math.sin(a) * 130 * u}px,${y - 70 * u - Math.cos(a) * 60 * u}px) scale(${u * 1.5})`, opacity: 0 }], { duration: 1100, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => h.remove(); } }
let bt; function say(i, t) { const b = $('#bubble'), r = spotEl(i).querySelector('.hit').getBoundingClientRect(), h = $('.hero').getBoundingClientRect(); b.textContent = t; b.hidden = false; const w = b.offsetWidth / 2 + 10; b.style.left = Math.max(w, Math.min(h.width - w, r.left - h.left + r.width / 2)) + 'px'; b.style.top = Math.max(b.offsetHeight + 6, r.top - h.top + (i === 1 && shown >= 1 ? r.height * .22 : -4)) + 'px'; clearTimeout(bt); bt = setTimeout(() => b.hidden = true, 2600); }
let sayN = 0; scene.onclick = e => { const g = e.target.closest('.spot'); if (!g || busy) return; const i = +g.dataset.i; if (i <= shown) { burst(i, 4); move(mover(i), [T(0, 0, 0, 1.08, .9), T(0, -26), T(0, 0, 0, 1.05, .95), T(0, 0)], 460); say(i, STAGES[i].say[++sayN % 2]); } else say(i, `Zzz… wake me at $${STAGES[i].lo / 1e3}K`); };
slim.addEventListener('change', draw);

/* ---------- words ---------- */
function words() {
  const s = STAGES[shown], n = STAGES[shown + 1], done = LIVE ? Math.max(S.high, S.cap) >= BURN : S.cap >= BURN;
  $('#h1').textContent = S.cap >= BURN ? 'He’s up! Time to burn' : shown === 5 ? 'The bull is awake!' : 'Shh, the bull is asleep';
  $('#caplabel').textContent = LIVE ? 'Market cap' : 'Preview market cap';
  if (LIVE && !S.cap) { $('#cap').textContent = S.waiting ? 'Soon' : 'Loading'; $('#next').textContent = S.waiting ? 'Waiting for WAKE on pump.fun. It shows up here by itself.' : 'Getting the price from pump.fun.'; }
  else { if (!counting) $('#cap').textContent = usd(S.cap); $('#next').textContent = s.now + ' ' + (n ? S.cap >= n.lo ? `Time to wake ${n.the}!` : `${usd(n.lo - S.cap)} more and ${s.the} wakes ${n.the}.` : S.cap < BURN ? `${usd(BURN - S.cap)} more until the burn.` : 'The jar is open.'); }
  $$('#bands .st').forEach((e, i) => e.textContent = i === shown ? 'Awake now' : i < shown ? 'Already up' : 'Asleep until $' + STAGES[i].lo / 1e3 + 'K');
  $('#burnline').textContent = CONFIG.burnTx ? 'It’s burned.' : done ? 'The market cap made it to $150,000. The burn is next.' : LIVE && !S.cap ? '' : `${usd(BURN - S.cap)} to go.`;
  $('#burntx').hidden = !CONFIG.burnTx; if (CONFIG.burnTx) $('#burntx').href = CONFIG.burnTx; $('#fees').textContent = S.fees == null ? 'Nothing yet' : `${S.fees.toFixed(2)} SOL`; jar();
}
let counting = 0; function setCap(v) {
  const from = S.cap, i = shown; S.cap = v; S.high = Math.max(S.high, v); cancelAnimationFrame(counting); counting = 0;
  if (LIVE && from && !calm) { const t0 = performance.now(), go = t => { const f = Math.min(1, (t - t0) / 600); $('#cap').textContent = usd(from + (v - from) * f); counting = f < 1 ? requestAnimationFrame(go) : 0; }; counting = requestAnimationFrame(go); if (!busy && Math.abs(v - from) / from > .02) move(mover(i), v > from ? [T(0, 0, 0, 1.06, .92), T(0, -20), T(0, 0)] : [T(0, 0), T(0, 0, 0, 1.06, .88), T(0, 0)], 500); }
  walk(); words(); sync();
}

/* ---------- the six bands ---------- */
$('#bands').innerHTML = STAGES.map((s, i) => `<li style="--c:${s.c};--w:${50 + i * 9}%;--m:${84 + i * 2.6}%">${Critters.svg(s.k)}<div><h3>${s.market}</h3><p>${s.text}</p><p><span>${s.name}</span>. <span class="st"></span></p></div></li>`).join('');

/* ---------- sheep ---------- */
let picked = ''; function setHolders(l, count) {
  S.holders = l.filter(h => h.n > 0).sort((a, b) => b.n - a.n); S.count = count ?? S.holders.length; const max = slim.matches ? 22 : 44, top = S.holders.slice(0, max), flock = $('#flock');
  $('#count').textContent = LIVE ? S.count ? `${S.count.toLocaleString('en-US')} ${S.count === 1 ? 'sheep' : 'sheep'} so far` : 'No sheep yet' : `${S.count} pretend sheep, until the coin is out`;
  /* mixed up, so the big ones are not all in the first row */
  flock.replaceChildren(...top.map((h, i) => ({ h, i, o: hash(h.w + 'q') })).sort((a, b) => a.o - b.o).map(({ h, i }) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.w = h.w; b.setAttribute('aria-label', `Sheep of ${short(h.w)}`); b.style.setProperty('--z', Math.round((slim.matches ? 50 : 62) + Math.min(1, Math.sqrt(h.n / 4e7)) * (slim.matches ? 52 : 88)) + 'px'); b.style.setProperty('--y', hash(h.w) % 15 - 7 + 'px'); b.innerHTML = Critters.svg('sheep', true, '16 70 160 130'); b.onclick = () => show(h.w); return b; }));
  if (picked) mark();
}
const mark = () => $$('#flock button').forEach(b => b.classList.toggle('on', b.dataset.w === picked));
function show(w) { const i = S.holders.findIndex(h => h.w === w), h = S.holders[i]; picked = w; mark(); if (!h) return $('#who').textContent = LIVE ? S.count > S.holders.length ? 'That wallet isn’t in the top 100 right now.' : 'That wallet isn’t holding any WAKE right now.' : 'Real wallets show up once the coin is out.'; $('#who').textContent = `${short(w)} holds ${amount(h.n)} WAKE, ${(h.n / 1e7).toFixed(2)}% of it all. Sheep number ${i + 1}.`; }
$('#find').onsubmit = e => { e.preventDefault(); const w = $('#wallet').value.trim(); if (!w) return $('#who').textContent = 'Paste a wallet address first.'; show(w); $('#flock .on')?.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); };
if (!calm) setInterval(() => { if (document.hidden) return; const l = $$('#flock svg'), s = l[Math.floor(Math.random() * l.length)]; s?.animate([{ transform: 'none' }, { transform: 'scale(1.05,.9)' }, { transform: 'translateY(-26px) rotate(-5deg)' }, { transform: 'scale(1.05,.92)' }, { transform: 'none' }], { duration: 620, easing: 'ease-in-out' }); }, 1500);

/* ---------- the jar ---------- */
let jarN = -1; function jar() {
  const n = !S.fees ? 0 : Math.max(1, Math.min(42, Math.round(9 * Math.log2(1 + S.fees)))); if (n === jarN) return; const was = jarN; jarN = n; let c = '';
  for (let i = 0; i < n; i++) { const r = Math.floor(i / 6), x = 70 + (i % 6) * 32 + (r % 2 ? 9 : -7) + (hash('c' + i) % 7 - 3), y = 292 - r * 27 - hash('d' + i) % 5; c += `<g${was >= 0 && i >= was ? ' class="drop"' : ''}><circle cx="${x}" cy="${y}" r="20" fill="#ffd95e" stroke="${INK}" stroke-width="5"/><path d="M${x - 7} ${y - 6} h13 l-13 12 h13" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>`; }
  $('#glass').innerHTML = `<svg viewBox="0 0 300 340" aria-hidden="true"><path d="M58 62 C20 84 22 110 22 140 V288 C22 314 38 326 62 326 H238 C262 326 278 314 278 288 V140 C278 110 280 84 242 62 Z" fill="#fff" fill-opacity=".75"/>${c}<path d="M58 62 C20 84 22 110 22 140 V288 C22 314 38 326 62 326 H238 C262 326 278 314 278 288 V140 C278 110 280 84 242 62 Z" fill="none" stroke="${INK}" stroke-width="6"/><path d="M48 120 V190" stroke="#fff" stroke-width="10" stroke-linecap="round"/><rect x="46" y="20" width="208" height="46" rx="14" fill="#ff9db5" stroke="${INK}" stroke-width="6"/></svg>`;
  if (!calm) $$('#glass .drop').forEach((g, i) => g.animate([{ transform: 'translateY(-240px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1, offset: .75 }, { transform: 'translateY(-10px)', offset: .88 }, { transform: 'none' }], { duration: 700, delay: i * 40, fill: 'backwards', easing: 'ease-in' }));
}

/* ---------- live data: the price comes straight from pump.fun's contract, every 2 seconds ---------- */
function take(cap, sol) { cap = Math.round(cap); if (sol) S.sol = sol; if (!(cap > 0) || cap === S.cap) return; if (!S.cap) { S.cap = cap; S.high = Math.max(S.high, cap); shown = stageAt(cap); draw(); words(); } else setCap(cap); }
const RPC = 'https://solana-rpc.publicnode.com', unb64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
async function chain() {
  const R = S.read; if (!R || !S.sol) return false; const r = await fetch(RPC, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'getMultipleAccounts', params: [R.acc, { encoding: 'base64', commitment: 'processed' }] }), signal: AbortSignal.timeout(4000) }), v = (await r.json()).result?.value; if (!v || v.some(a => !a)) return false;
  const c = CONFIG.capOf(R.kind, v.map(a => unb64(a.data[0])), R.supply); if (R.kind === 'curve' && c.done) { S.read = null; fullAt = 0; return true; } /* just graduated: ask the server where it trades now */
  if (!(c.sol > 0)) return false; take(c.sol * S.sol); return true;
}
/* spare, for when the chain cannot be reached */
let dexAt = 0; async function dex() {
  if (Date.now() - dexAt < 5500) return true; dexAt = Date.now(); const r = await fetch('https://api.dexscreener.com/latest/dex/tokens/' + DATA, { signal: AbortSignal.timeout(4000) }), p = CONFIG.pickPair(r.ok && (await r.json()).pairs, DATA, S.pool); if (!p) return false; take(p.marketCap || p.fdv); return true;
}
let fullAt = 0, miss = 0; async function poll() {
  if (!document.hidden || !S.cap) try { let ok = false; if (S.cap) { try { ok = await chain(); } catch {} miss = ok ? 0 : miss + 1; if (!ok && S.read && miss < 5) ok = true; /* a hiccup: keep the last price */ if (!ok) try { ok = await dex(); } catch {} } if (Date.now() - fullAt > (ok ? 60000 : 5000)) { fullAt = Date.now(); await pull(ok); } } catch {}
  setTimeout(poll, 2000);
}
async function pull(extras) {
  try { const r = await fetch(CONFIG.marketApi + qs), j = r.ok && await r.json(); if (j && j.cap > 0) { S.pool = j.pool; S.read = j.read; if (j.sol) S.sol = j.sol; S.high = Math.max(S.high, j.high || 0); if (!extras) take(j.cap, j.sol); return words(); } if (j && j.waiting && !S.cap && !S.waiting) { S.waiting = true; words(); } } catch {}
  if (!extras) try { await dex(); } catch {}
}
const pullHolders = async () => { try { const r = await (await fetch(CONFIG.holdersApi + qs)).json(); if (Array.isArray(r.holders)) setHolders(r.holders.filter(h => typeof h.w === 'string' && h.n > 0), r.count); } catch {} };
const pullFees = async () => { if (CONFIG.feesSol != null) { S.fees = CONFIG.feesSol; return words(); } try { const r = await (await fetch(CONFIG.feesApi + qs)).json(); if (typeof r.sol === 'number') { S.fees = r.sol; words(); } } catch {} };

/* ---------- start ---------- */
document.title = CONFIG.name; if (CONFIG.x) { $('#xlink').hidden = false; $('#xlink').href = CONFIG.x; }
if (CONFIG.ca) { $$('[data-buy]').forEach(a => { a.hidden = false; a.target = '_blank'; a.rel = 'noopener'; a.href = 'https://pump.fun/coin/' + CONFIG.ca; }); $('#ca').hidden = false; $('#ca').textContent = CONFIG.ca; $('#ca').onclick = async () => { try { await navigator.clipboard.writeText(CONFIG.ca); $('#canote').textContent = 'Copied.'; } catch { getSelection().selectAllChildren($('#ca')); } }; $('#chart').hidden = !LIVE; $('#chart').href = 'https://dexscreener.com/solana/' + DATA; }
$('#canote').textContent = !CONFIG.ca ? 'The new coin isn’t out yet. Its address will be posted right here.' : LIVE && !TEST ? 'Tap to copy. If an address you were sent doesn’t match this one, it isn’t this coin.' : 'Not launched yet. This is the address WAKE will launch with.';
if (CONFIG.oldCa && CONFIG.oldCa !== CONFIG.ca) $('#old').textContent = `An earlier WAKE coin (${CONFIG.oldCa}) was called off on December 28, 2026. This site doesn’t follow it.`;
if (TEST) { $('#testbar').hidden = false; $('#testbar').textContent = `Test page. Real numbers from another coin (${short(DATA)}), not WAKE.`; }
draw(); words();
if (LIVE) { $('#try').hidden = true; setHolders([], 0); poll(); const slowly = (f, got) => { const go = async () => { await f(); setTimeout(go, got() ? 60000 : 8000); }; go(); }; slowly(pullFees, () => S.fees != null); slowly(pullHolders, () => S.holders.length); }
else {
  const sim = $('#sim'), toCap = v => { const i = Math.min(5, Math.floor(v / 100)), s = STAGES[i], f = v / 100 - i; return Math.round((s.lo + f * (s.hi - s.lo)) / 100) * 100; }; sim.value = 62; sim.oninput = () => { setCap(toCap(+sim.value)); S.fees = 1.4 + S.cap / 9000; words(); };
  const abc = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz', rnd = n => Math.abs(Math.sin(n * 12.9898 + 4) * 43758.5453) % 1; setHolders(Array.from({ length: 34 }, (_, i) => ({ w: Array.from({ length: 44 }, (_, j) => abc[hash(i + 'x' + j * 7) % 57]).join(''), n: Math.round(4e5 + 36e6 * Math.pow(rnd(i), 4)) })));
}
}
