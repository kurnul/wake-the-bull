{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('b2b-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('b2b-' + k, JSON.stringify(v)); } catch {} } };
const asked = new URLSearchParams(location.search).get('test'), TEST = !CONFIG.released && asked !== null && !!CONFIG.testCa, DATA = !TEST ? CONFIG.ca : /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(asked) ? asked : CONFIG.testCa, qs = TEST ? '?test=' + DATA : '';
const LIVE = TEST || CONFIG.released && !!CONFIG.ca, pick = a => a[Math.floor(Math.random() * a.length)], S = { cap: LIVE ? 0 : 6240, high: 0, fees: LIVE ? null : 0, sol: 0, hist: [], burned: false, ate: store.get('ate', 0), plates: store.get('plates', []) };
let world, busy = false, settle = 0, auto = null;
const st = () => STAGES[world.stage], liveSt = () => STAGES[world.live], V = () => VOICE[liveSt().k];
/* what each animal stands for: the first sentence of its meaning */
const cond = k => VOICE[k].mean.split('.')[0];
const goalOf = c => STAGES[stageAt(c)].hi;
const feeText = () => S.fees == null ? 'The fees' : S.fees.toFixed(2) + ' SOL';
const fill = (s, f) => s.replace(/\{cap\}/g, LIVE && !S.cap ? 'No price yet' : money(S.cap)).replace(/\{goal\}/g, money(goalOf(S.cap))).replace(/\{left\}/g, money(Math.max(0, goalOf(S.cap) - S.cap))).replace(/\{fees\}/g, feeText()).replace(/\{f\}/g, f || '').replace(/^./, c => c.toUpperCase());

/* ---------- headlines made of characters ---------- */
const bigs = new Map(), scr = mk(4, 4, () => {}).getContext('2d', { willReadFrequently: true });
function big(el, txt, col) {
  let b = bigs.get(el); if (!b) { el.textContent = ''; const s = document.createElement('span'), c = document.createElement('canvas'); s.className = 'sr'; c.setAttribute('aria-hidden', 'true'); el.append(s, c); bigs.set(el, b = { s, c, src: mk(4, 4, () => {}), p: null }); el.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); b.p = [(e.clientX - r.left) / b.cw, (e.clientY - r.top) / b.ch]; b.hot = Math.max(b.hot || 0, 1); }); el.addEventListener('click', () => b.hot = 6); }
  if (txt != null) { if (b.txt === txt && b.w === el.clientWidth && b.theme === world?.stage && b.ok === fontOk) return; b.txt = txt; b.s.textContent = txt; } b.col = col || b.col; layout(el, b); paintBig(b, 0);
}
let fontOk = false; const face = 'Recur,Menlo,monospace';
function layout(el, b) {
  b.w = el.clientWidth; b.theme = world?.stage; b.ok = fontOk; const cs = getComputedStyle(el), px = parseFloat(cs.fontSize); b.cw = px < 60 ? 1.8 : 2.5; b.ch = px < 60 ? 2.7 : 3.8; const kx = 2 / b.cw, ky = 3 / b.ch, g = scr; g.font = `1000 100px ${face}`; const wd = t => g.measureText(t).width * px / 100 * .93, max = Math.max(120, parseFloat(cs.maxWidth) || b.w); const L = [''];
  for (const w of b.txt.split(' ')) { const t = (L.at(-1) + ' ' + w).trim(); if (wd(t) > max && L.at(-1)) L.push(w); else L[L.length - 1] = t; }
  const lh = px * .86, W = Math.ceil(Math.max(...L.map(wd)) * kx / 2 + 1) * 2, H = Math.ceil(L.length * lh * ky / 3 + 1) * 3, c = b.src; c.width = W; c.height = H; const q = c.getContext('2d'); q.scale(kx, ky); q.font = `1000 ${px}px ${face}`; q.textBaseline = 'alphabetic'; q.letterSpacing = -px * .045 + 'px'; q.fillStyle = b.col === 'acc' ? st().css.acc : st().css.ink; L.forEach((t, i) => q.fillText(t, 1, lh * i + px * .77));
  b.c.style.width = W / 2 * b.cw + 'px'; b.c.style.height = H / 3 * b.ch + 'px';
}
function paintBig(b, t) { Ascii(b.c, { act: b.src }, { cw: b.cw, ch: b.ch, bg: st().css.bg, t, clear: true, txt: true }); if (b.p && b.hot > 0) { const g = b.c.getContext('2d'), kx = b.c.width / (b.src.width / 2), ky = b.c.height / (b.src.height / 3); g.font = `700 ${ky * 1.1}px monospace`; for (let i = 0; i < 26 + b.hot * 40; i++) { const a = Math.random() * 6.28, r = Math.random() * 5 * b.hot, x = Math.floor(b.p[0] + Math.cos(a) * r * 1.6), y = Math.floor(b.p[1] + Math.sin(a) * r); g.clearRect(x * kx, y * ky, kx, ky); if (Math.random() < .6) { g.fillStyle = st().css.acc; g.fillText(GLYPHS[4 + Math.floor(Math.random() * 10)], x * kx, (y + .85) * ky); } } b.hot -= b.hot > 1 ? .5 : .06; } }
let bigT = 0; function tickBigs(n) { if (n - bigT < 110 || calm) return; bigT = n; for (const [el, b] of bigs) { const r = el.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) paintBig(b, n / 1000); } }

/* ---------- sound ---------- */
let ac = null, bus = null, sndOn = store.get('snd2', false);
function audio() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; } bus = ac.createDynamicsCompressor(); bus.threshold.value = -14; bus.ratio.value = 5; bus.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); }
const cry = (k, z = 1, g = 1) => { if (sndOn && ac) try { Cries.play(ac, bus, k, ac.currentTime + .02, z, g); } catch {} };
for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => sndOn && audio(), { capture: true, passive: true });
const tone = (f, f2, d, type = 'square', v = .06, at = 0) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(bus); o.start(t); o.stop(t + d); };
const noise = (d, f, v = .12) => { const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length); const s = ac.createBufferSource(), l = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; l.type = 'lowpass'; l.frequency.value = f; g.gain.value = v; s.connect(l).connect(g).connect(bus); s.start(); };
const FX = { jump: () => tone(180, 420, .16), throw: () => tone(300, 700, .2, 'triangle'), eat: () => { [0, .09, .18].forEach(t => tone(160, 70, .07, 'square', .07, t)); }, pet: () => { tone(520, 780, .1, 'triangle'); tone(780, 1040, .14, 'triangle', .06, .1); }, grow: () => tone(400, 900, .12, 'triangle', .05), pump: () => { [220, 294, 370, 494, 740].forEach((f, i) => tone(f, f * 1.05, .16, 'square', .05, i * .06)); }, dump: () => { noise(.6, 700, .28); tone(320, 40, .6, 'sawtooth', .1); }, coin: () => { tone(1100, 1100, .05, 'square', .02); tone(1500, 1500, .08, 'square', .02, .05); }, smash: n => { noise(.22, 1800); tone(240 + (n || 0) * 70, 60, .18); }, wall: () => { noise(.8, 900, .25); [262, 330, 392, 523, 659].forEach((f, i) => tone(f, f, .22, 'square', .05, .25 + i * .09)); }, roar: k => cry(k, .4, .45), beat: () => { Cries.thud(ac, bus, ac.currentTime, 74, .22, .9); Cries.thud(ac, bus, ac.currentTime + .2, 60, .26, .7); }, creak: () => { Cries.puff(ac, bus, ac.currentTime, .5, [300, 900], .3); tone(90, 140, .5, 'sawtooth', .05); }, snap: () => { Cries.thud(ac, bus, ac.currentTime, 150, .7, 1); Cries.puff(ac, bus, ac.currentTime, .5, [5000, 400], .8); tone(1180, 1120, 1.1, 'triangle', .06); tone(1250, 1190, 1.1, 'triangle', .06); }, rise: () => { Cries.puff(ac, bus, ac.currentTime, 1.9, [200, 4200], .3); tone(60, 420, 1.8, 'sawtooth', .04); } };
const sound = (n, a) => { if (sndOn && ac) try { FX[n]?.(a); } catch {} };
const sndUI = () => { $('#snd').textContent = sndOn ? 'Sound on' : 'Sound off'; $('#snd').setAttribute('aria-pressed', sndOn); }; sndUI(); setTimeout(() => { zsUI(); snUI(); });
$('#snd').onclick = () => { sndOn = !sndOn; store.set('snd2', sndOn); sndUI(); if (sndOn) { audio(); sound('pet'); } else if (ac) { ac.suspend(); } };
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(t.h); t.h = setTimeout(() => t.classList.remove('on'), 2600); };

/* ---------- speech bubble ---------- */
const bub = $('#bubble'), bt = bub.firstChild; let bh = 0, bw = 0, bhh = 0;
function speak(s, ms) { clearInterval(bub.i); clearTimeout(bh); bub.style.visibility = 'visible'; bt.textContent = s; bub.style.width = bub.style.minHeight = ''; bw = bub.offsetWidth; bhh = bub.offsetHeight; bub.style.width = bw + 1 + 'px'; let n = 0; if (!calm) { bt.textContent = ''; bub.style.minHeight = bhh + 'px'; bub.i = setInterval(() => { n += 2; bt.textContent = s.slice(0, n); if (n >= s.length) { clearInterval(bub.i); } }, 28); } world.say(Math.min(3, s.length * .02)); den.talk = Math.min(4, s.length * .035); bh = setTimeout(() => bub.style.visibility = 'hidden', ms || 2600 + s.length * 45); }
const hero = $('#hero');

/* ---------- world ---------- */
world = World($('#world'), {
  sound,
  bubble(x, y) { if (bub.style.visibility !== 'visible') return; const W = hero.clientWidth, small = W < 720, right = W - 14, top = small ? $('.hud').offsetHeight + 8 : 10; if (small) x = 9e3; bub.style.transform = `translate(${Math.round(Math.max(8, Math.min(right - bw, x - bw / 2)))}px,${Math.round(Math.max(top, y - bhh - 6))}px)`; },
  pet() { speak(fill(V().love)); }, smash() { $('#smashed').textContent = world.smashed; }, wall() { if (Math.random() < .5) speak(fill(world.stage === 5 ? 'The gate opens at $150,000.' : `Not yet. We go through at ${money(st().hi)}.`)); },
  grew() { store.set('plants', world.plants); }, meter,
  ate(n) {
    const v = V(), line = fill(v.fav.test(n) ? v.favs : v.bad.test(n) ? v.bads : pick(v.eat), n); S.ate++; S.plates.unshift({ n, line, k: st().k }); S.plates.length = Math.min(S.plates.length, 8); store.set('ate', S.ate); store.set('plates', S.plates); plates(); speak(line);
    if (world.frenzy <= 0) { world.full++; if (world.full >= 5) { world.frenzy = 9; world.pop('ZOOMIES', st().css.acc); sound('wall'); } } meter();
  },
  holder(w) { card(w); }, jolt() { $('#snooze').classList.remove('on'); sound('jump'); speak(pick(MORE)); },
  shh() { world.poke(4); sound('pet'); speak(pick(['Zzz. Zzzzzz.', 'Mmf. No.', 'Zzz... go away... zzz.', 'Not yet. Zzz.']), 1800); toast(`Shh. The ${st().one} is asleep`); }, next() { toast(`The ${STAGES[world.live + 1].one} is asleep. It wakes up at ${money(STAGES[world.live].hi)}`); }
});
world.plants = store.get('plants', {});
function meter() { $('#meter').textContent = '[' + '#'.repeat(Math.min(5, world.full)) + '.'.repeat(Math.max(0, 5 - world.full)) + ']'; $('#mlab').textContent = world.frenzy > 0 ? 'Zoomies! Run through everything' : 'Feed it five times for zoomies'; }
function plates() { $('#ate').textContent = S.ate; $('#plates').replaceChildren(...(S.plates.length ? S.plates : [{ n: 'Nothing yet', line: 'Throw it something from the top of the page.' }]).map(p => { const li = document.createElement('li'), b = document.createElement('b'); b.textContent = p.n; li.append(b, p.line); return li; })); }

/* ---------- theme ---------- */
function theme() {
  const s = st(), r = document.documentElement.style; for (const k in s.css) r.setProperty('--' + k, s.css[k]);
  const v = V(), Lv = liveSt(), here = world.stage === world.live, past = world.stage < world.live, done = S.high >= BURN_AT;
  big($('#h1'), here ? `The ${s.one} is\u00a0awake` : `The ${s.one} is\u00a0asleep`); hero.classList.toggle('peek', !here); $$('h2').forEach(h => h.id === 'askh' || big(h, bigs.get(h)?.txt ?? h.textContent, h.id === 'vh' ? 'acc' : ''));
  $('#cond').textContent = cond(s.k); $('#mood').innerHTML = '<span></span>'; $('#mood').firstChild.textContent = here ? v.line : past ? `It had its turn. The ${Lv.one} is awake further up.` : `Shh. It wakes up at ${money(s.lo)}.`;
  $('#hitword').textContent = Lv.hit + ' a red candle'; $('#food').placeholder = 'Feed it ' + v.ph; big($('#askh'), `Talk to the\u00a0${Lv.one}`); $('#askp').textContent = v.mean;
  $('#back').classList.toggle('here', here); $('#back').textContent = here ? 'Go to the market cap' : `Back to the ${Lv.one}`;
  $('#snacks').innerHTML = v.foods.map(f => `<button type="button" data-f="${f}" title="Throw ${f}" aria-label="Throw ${f}"aria-hidden="false">${f}</button>`).join(''); $$('#snacks button').forEach(b => { b.onclick = () => world.feed(b.dataset.f); });
  $('#chips').innerHTML = ['Who are you?', 'What is the market cap?', 'When do the fees burn?', `What do you think of the ${STAGES[world.live === 5 ? 0 : 5].one}?`, 'Tell me a joke'].map(q => `<button type="button">${q}</button>`).join(''); $$('#chips button').forEach(b => b.onclick = () => ask(b.textContent));
  if (greeted !== Lv.k) { greeted = Lv.k; log.replaceChildren(); say(fill(v.hi[0])); }  strength(); herdList(); ticker(); portraits(); den.art = null; numbers(); drawMap(); drawChart();
}
let greeted = '';

/* ---------- block wipe between animals ---------- */
const wc = $('#wipe'), tt = $('#title');
function wipe(i, txt, mid) {
  if (busy) return; busy = world.busy = true; bub.style.visibility = 'hidden'; const c = STAGES[i].css;
  if (calm) { mid(); busy = world.busy = false; return; }
  const g = wc.getContext('2d'), W = wc.width = innerWidth, H = wc.height = innerHeight, q = Math.max(18, Math.round(W / 64)), cells = []; g.font = `700 ${q}px "DejaVu Sans Mono",Menlo,Consolas,monospace`; g.textBaseline = 'top'; wc.style.display = 'block';
  for (let y = 0; y < H; y += q) for (let x = 0; x < W; x += q) cells.push([x, y, (x / W * .5 + (1 - y / H) * .5) * .62 + Math.random() * .38, Math.random() < .5 ? c.bg2 : blend(c.bg2, c.bg, .5), GLYPHS[2 + Math.floor(Math.random() * 12)]]);
  const D = txt ? 620 : 380, hold = txt ? 900 : 60; let t0 = performance.now(), m = false;
  tt.style.color = c.ink; tt.style.background = 'none'; tt.innerHTML = '<span></span>'; tt.firstChild.textContent = txt || ''; tt.firstChild.style.background = c.bg;
  (function f(n) { const e = n - t0, out = e > D + hold; g.clearRect(0, 0, W, H); const p = out ? (e - D - hold) / D : e / D;
    for (const o of cells) if (out ? p < o[2] : p >= o[2]) { g.fillStyle = c.bg; g.fillRect(o[0], o[1], q, q); g.fillStyle = o[3]; g.fillText(o[4], o[0] + q * .2, o[1]); }
    if (e > D && !m) { m = true; mid(); if (txt) { big(tt.firstChild, txt); tt.style.visibility = 'visible'; } } if (out) tt.style.visibility = 'hidden';
    if (e < 2 * D + hold) requestAnimationFrame(f); else { wc.style.display = 'none'; busy = world.busy = false; check(); } })(t0);
}
function visit(i, from) { if (busy || i < 0 || i > 5) return; if (i === world.stage) { world.home(); return; } clearTimeout(peekT); wipe(i, '', () => { world.show(i, from); theme(); if (i !== world.live) peekT = setTimeout(() => world.stage !== world.live && visit(world.live), 9000); }); }
let peekT = 0; const wakeView = () => { if (world.stage !== world.live && !busy) { clearTimeout(peekT); world.show(world.live); theme(); } };

/* ---------- hard price moves hit the climber ---------- */
const flash = $('#flash'), mainEl = $('main');
function react(d) {
  S.ref = S.cap; S.refT = Date.now(); if (busy) return; const k = Math.min(1, Math.abs(d) / .3), up = d > 0; bub.style.visibility = 'hidden'; clearTimeout(bh); clearInterval(bub.i); world.react(d); strength();
  clearTimeout(react.t); react.t = setTimeout(() => { if (!busy && world.stage === world.live) speak(pick(up ? V().up : V().down)); }, 1700); if (!up) den.atk = 0; den.hurt = up ? 0 : 1;
}
/* live: 6% within a minute counts as a hard move. Preview: 9%, so the full climb is not one long earthquake */
function feel(v) { const now = Date.now(); if (!S.ref) { S.ref = v; S.refT = now; return; } const d = v / S.ref - 1; if (Math.abs(d) >= (LIVE ? .06 : .09) && now - (S.hitT || 0) > 3200) { S.hitT = now; react(d); } else if (now - S.refT > 60000) { S.ref = v; S.refT = now; } }
const MOOD = n => n < 20 ? 'very tired' : n < 40 ? 'tired' : n < 62 ? 'steady' : n < 82 ? 'strong' : 'full of beans';
function strength() { const n = Math.round(world.str), k = Math.round(n / 100 * 12); $('#str').innerHTML = `[<b>${'#'.repeat(k)}</b>${'.'.repeat(12 - k)}] <b>${MOOD(n)}</b>`; $('#str').className = n < 40 ? 'low' : ''; }

/* ---------- holders ---------- */
const B58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz', fake = () => Array.from({ length: 44 }, () => B58[Math.floor(Math.random() * 58)]).join('');
S.holders = []; S.count = 0; const SUPPLY = 1e9, kind = w => HERD[liveSt().k][hash(w) % 3], cap1 = t => t.replace(/^./, c => c.toUpperCase());
function setHolders(l, quiet, count) { S.holders = l.filter(h => h.n > 0).sort((a, b) => b.n - a.n); S.count = count || S.holders.length; world.setHolders(S.holders, quiet); herdList(); ticker(); if (S.card) card(S.card, true); }
function sampleHolders() { const l = []; for (let i = 0; i < 34; i++) l.push({ w: fake(), n: Math.round(36e6 / (i + 1) ** .82 * (.7 + Math.random() * .6)) }); setHolders(l, true); }
/* preview only: a move brings wallets in or scares them off */
function churn(d) { const l = S.holders.map(h => ({ ...h })); if (d > 0) { for (let i = 0; i < 2; i++) l.push({ w: fake(), n: Math.round((2 + Math.random() * 14) * 1e6) }); const h = l[Math.floor(Math.random() * 8)]; if (h) h.n = Math.round(h.n * (1.1 + Math.random() * .3)); } else { for (let i = 0; i < 2 && l.length > 14; i++) l.splice(6 + Math.floor(Math.random() * (l.length - 8)), 1); const h = l[Math.floor(Math.random() * 8)]; if (h) h.n = Math.round(h.n * .7); } setHolders(l); }
function card(w, keep) {
  const c = $('#card'), i = S.holders.findIndex(h => h.w === w); S.card = i < 0 ? null : w; if (i < 0) { c.hidden = true; if (!keep) world.pick(null); return; } const h = S.holders[i]; c.hidden = false; $('#ck').textContent = `${cap1(kind(w))}, holder number ${i + 1}`; $('#cw').textContent = w; $('#cn').textContent = `${Math.round(h.n).toLocaleString('en-US')} SNOOZE`; $('#cp').textContent = `${(h.n / SUPPLY * 100).toFixed(2)}% of the supply`; const a = $('#cs'); a.hidden = !LIVE; a.href = 'https://solscan.io/account/' + encodeURIComponent(w);
}
$('#cx').onclick = () => card(null);
function herdList() {
  const k = liveSt(), names = HERD[k.k]; $('#herdp').textContent = `Every holder is a small animal walking along with the ${k.one}. Right now they are ${many(names[0])}, ${many(names[1])} and ${many(names[2])}. The bigger the bag, the bigger the animal.`;
  $('#herdn').textContent = LIVE ? `${S.count.toLocaleString('en-US')} holders` : `${S.count} sample holders. These wallets are made up until the coin is live.`;
  $('#top').replaceChildren(...S.holders.slice(0, 12).map((h, i) => { const li = document.createElement('li'), b = document.createElement('button'), c = document.createElement('canvas'), t = document.createElement('span'), n = document.createElement('b'), p = document.createElement('small'); b.type = 'button'; t.textContent = addr(h.w); n.textContent = tokens(h.n) + ' SNOOZE'; p.textContent = `${(h.n / SUPPLY * 100).toFixed(2)}%, ${kind(h.w)}`; b.append(c, t, n, p); b.onclick = () => show(h.w); li.append(b); critPic(c, h.w); return li; }));
}
function critPic(cv, w, f = 0) { const q = hash(w), m = mk(CW, CH, g => g.drawImage(critter(HERD[liveSt().k][q % 3], (q >>> 4) % 6, f), 0, 0)); Ascii(cv, { act: m }, { cw: 4, ch: 6, bg: st().css.bg, clear: true }); }
const show = w => { if (world.stage !== world.live) wakeView(); hero.scrollIntoView(); card(w); world.pick(w); };
$('#find').onsubmit = e => { e.preventDefault(); const v = $('#wal').value.trim(), o = $('#found'); o.textContent = ''; if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(v)) { o.textContent = 'That is not a full Solana address. Paste the whole thing, 32 to 44 characters.'; return; } const h = S.holders.find(h => h.w === v); if (h) return show(v); o.textContent = `Not in the herd${LIVE ? '' : ' yet'}. If it held SNOOZE it would be a ${kind(v)} right now.`; };

/* ---------- market cap ---------- */
const barCells = (n, w = 24) => { const k = Math.floor(n * w); return `[<b>${'#'.repeat(k)}</b>${k < w ? '<i>+</i>' : ''}${'.'.repeat(Math.max(0, w - k - 1))}]`; };
function setCap(v, quiet) {
  S.cap = v; S.high = Math.max(S.high, v); world.setCap(v); if (!LIVE) S.fees = Math.round(S.high * .00042 * 100) / 100;
  const n = Date.now(), last = S.hist.at(-1); if (!LIVE) { if (last && last.n < 6) { last.c = v; last.h = Math.max(last.h, v); last.l = Math.min(last.l, v); last.n++; } else { S.hist.push({ o: last ? last.c : v, c: v, h: v, l: v, n: 1 }); if (S.hist.length > 110) S.hist.shift(); } }
  numbers(); ticker(); if (!quiet) { feel(v); check(); }
}
/* the price crossed a wall: the climber charges it without being told, one wall at a time */
function check(delay) { clearTimeout(settle); if (!busy && (stageAt(S.cap) !== world.live || S.high >= BURN_AT && !S.burned)) settle = setTimeout(advance, delay || 0); }
function advance() {
  if (busy) return; const to = stageAt(S.cap), up = to > world.live, gate = to === world.live, seenIt = hero.getBoundingClientRect().bottom > 200; if (gate && !(S.high >= BURN_AT && !S.burned)) return;
  if ((up || gate) && seenIt && world.stage !== world.live) return visit(world.live);
  const run = f => { if (!seenIt) return f(); busy = world.busy = true; bub.style.visibility = 'hidden'; world.charge(() => { busy = world.busy = false; f(); }); };
  if (gate) return run(() => { S.burned = world.gate = true; wipe(5, '$150,000! Time to burn', () => theme()); });
  const i = up && seenIt ? world.live + 1 : to, last = i === to, s = STAGES[i], full = up && last;
  const next = () => (full ? takeover : wipe)(i, up ? `The ${s.one} is\u00a0awake` : `Back to the ${s.one} for now`, () => { world.live = i; S.ref = S.cap; S.hitT = Date.now(); world.setCap(S.cap); world.show(i); world.setHolders(S.holders, true); theme(); rail(); cry(s.k); if (last) setTimeout(() => speak(fill(pick(VOICE[s.k].hi))), 1500); });
  up ? run(next) : next();
}
function numbers() {
  const g = goalOf(S.cap), s = liveSt(), lo = s.lo, f = Math.max(0, Math.min(1, (S.cap - lo) / (g - lo))), done = S.high >= BURN_AT, nx = STAGES[stageAt(S.cap) + 1];
  big($('#cap'), LIVE && !S.cap ? S.wait ? 'Soon' : 'Loading' : money(S.cap), 'acc'); $('#simv').textContent = money(S.cap); if (document.activeElement !== $('#sim') || auto) $('#sim').value = S.cap;
  $('#capl').textContent = LIVE ? 'Market cap' : 'Preview market cap';
  $('#bar').innerHTML = barCells(f); $('#bar').setAttribute('aria-label', Math.round(f * 100) + ' percent of the way to ' + money(g));
  $('#goal').innerHTML = '<span></span>'; $('#goal').firstChild.textContent = S.wait && !S.cap ? 'Waiting for SNOOZE on pump.fun. This page picks it up by itself.' : done ? 'The burn gate is open.' : stageAt(S.cap) > world.live ? `Time to wake the ${STAGES[world.live + 1].one}!` : nx ? `${money(Math.max(0, g - S.cap))} more and the ${liveSt().one} wakes the ${nx.one}.` : `${money(Math.max(0, BURN_AT - S.cap))} more until the full buyback and burn.`;
  $('#next').textContent = done ? 'All six are up. The vault opens.' : `${money(g - S.cap)} to the next wall. ${world.live + 1} of 6 animals awake so far.`;
  big($('#fees'), S.fees == null ? 'Not posted yet' : S.fees.toFixed(2), 'acc'); $('#feel').textContent = S.fees == null ? '' : 'SOL in fees generated so far' + (LIVE ? S.sol ? `, about ${money(S.fees * S.sol)}` : '' : ' (preview)');
  $('#lock').innerHTML = barCells(Math.min(1, S.high / BURN_AT)); $('#lock').setAttribute('aria-label', Math.min(100, Math.round(S.high / BURN_AT * 100)) + ' percent of the way to the burn');
  $('#vp').textContent = done ? (CONFIG.burnTx ? 'The fees bought back SNOOZE and burned it. The transaction is on Solscan.' : LIVE ? 'The gate is open. The burn transaction will be posted here.' : 'This is what $150,000 looks like. All the fees buy back SNOOZE and burn it.') : 'Every trade pays a creator fee and it waits in here. The bull takes over at $100,000. At $150,000 all of it buys back SNOOZE and burns it.';
  $('#stats').innerHTML = [['Market cap', money(S.cap)], ['Highest so far', money(S.high)], ['Animals woken', `${world.live + 1} of 6`], ['Left until the burn', money(Math.max(0, BURN_AT - S.high))]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $$('#rail button').forEach((b, i) => { const q = STAGES[i], F = i < 6 ? (S.cap - q.lo) / ((q.top || q.hi) - q.lo) : S.high / BURN_AT; b.style.setProperty('--f', Math.max(0, Math.min(1, F))); b.classList.toggle('live', i === world.live); b.classList.toggle('seen', i === world.stage && i !== world.live); });
  $$('#six li').forEach((b, i) => { b.classList.toggle('live', i === world.live); const a = b.querySelector('.aw'); if (a) a.textContent = i === world.live ? 'Awake now' : i < world.live ? 'Had its turn' : `Asleep until ${short(STAGES[i].lo)}`; });
}
let tickT = 0; function ticker() { const s = liveSt(), g = goalOf(S.cap), a = [['Climbing now', s.name], ['Market cap', money(S.cap)], ['Next wall', money(g)], ['Strength', MOOD(world.str)], ['Holders', S.count.toLocaleString('en-US')], ['Fees waiting', S.fees == null ? 'not posted yet' : S.fees.toFixed(2) + ' SOL'], ['Highest so far', money(S.high)]], h = a.map(([k, v]) => `<span>${k} <b>${v}</b></span>`).join(''); $('#tick div').innerHTML = h; }

/* ---------- rail + six meanings ---------- */
const rimOf = k => k === 'swan' && st().k !== 'swan' ? '#c9b8f0' : STAGES.find(s => s.k === k).rim;
const psp = makeSprite(), pm = mk(BW, 195, () => {});
function portrait(cv, k, cw, t = 1) { const up = k === liveSt().k, g = pm.getContext('2d'); paint(psp, k, up ? { t, ph: t * 5, go: k === 'swan' ? 0 : .8, blink: t % 4 < .12 } : { t: t + k.length, sleep: 1 }, { rim: up ? rimOf(k) : blend(rimOf(k), st().css.bg, .45), dim: up ? '' : st().css.bg }); g.clearRect(0, 0, BW, 195); g.drawImage(psp.c, 0, -24); const o = Ascii(cv, { act: pm }, { cw, ch: cw * 1.42, bg: st().css.bg, t, clear: true }); if (!up) for (let i = 0; i < 3; i++) { const q = (t * .45 + i / 3) % 1; text(o, 'Z', cv.width * (.66 + q * .16 + Math.sin(q * 6 + i) * .02), cv.height * (.5 - q * .44), st().css.mute, Math.max(1, Math.round((1 + q * 2.4) * cv.width / 370))); } }
function rail() {
  $('#rail').innerHTML = STAGES.map((s, i) => `<li><button type="button" aria-label="Look at the ${s.one}, ${short(s.lo)} to ${short(s.hi)}"><b>${s.name === 'Black swan' ? 'Swan' : s.name}<i class="zz">zz</i></b><span>${s.lo ? short(s.lo) : '$0'} to ${short(s.hi)}</span></button></li>`).join('') + '<li><button type="button" class="fire"><b>Burn</b><span>$150K</span></button></li>';
  $$('#rail button').forEach((b, i) => { b.onclick = () => i < 6 ? visit(i) : $('#vault').scrollIntoView(); }); numbers();
}
$('#six').innerHTML = STAGES.map(s => `<li><canvas></canvas><h3>${s.name}</h3><p class="r">${s.lo ? short(s.lo) : '$0'} to ${short(s.hi)}</p><p class="aw"></p><p class="cond">${cond(s.k)}</p><p>${VOICE[s.k].mean.slice(cond(s.k).length + 2)}</p></li>`).join('') + '<li class="end"><h3>Burn</h3><p class="r">$150K</p><p class="cond">Full buyback</p><p>All fees buy back SNOOZE and burn it.</p></li>';
const portraits = t => $$('#six canvas').forEach((c, i) => portrait(c, STAGES[i].k, 3, t));

/* ---------- den: the animal up close ---------- */
const den = { talk: 0, t: 0, look: 0, mouth: 0, atk: 0, art: null, hearts: [] }, dc = $('#den'), DL = [0, 1, 2].map(() => mk(4, 4, () => {}).getContext('2d')), dsp = makeSprite(); let dptr = null;
function drawDen(dt) {
  const b = dc.parentElement.getBoundingClientRect(), q = b.width < 500 ? 1.5 : 2, qy = q, W = Math.ceil(b.width / q / 2) * 2, H = Math.ceil(b.height / qy / 3) * 3, s = liveSt(); let dg = DL[0]; if (dg.canvas.width !== W || dg.canvas.height !== H) { for (const l of DL) { l.canvas.width = W; l.canvas.height = H; } dc.style.width = W * q + 'px'; dc.style.height = H * qy + 'px'; den.art = null; } for (const l of DL) l.clearRect(0, 0, W, H);
  if (!den.art) den.art = { sky: skyArt(s, W, H), far: farArt(s, 91), g: groundArt(s) }; den.t += dt; den.talk = Math.max(0, den.talk - dt); den.atk = Math.max(0, den.atk - dt * 1.4);
  const lk = dptr ? Math.max(-1, Math.min(1, (dptr.y / b.height - .5) * 2.4)) : Math.sin(den.t * .7) * .3; den.look += (lk - den.look) * .1; den.mouth += ((den.talk > 0 ? .2 + .5 * Math.abs(Math.sin(den.t * 12)) : den.atk > .1 ? 1 : 0) - den.mouth) * .35;
  const gy = Math.round(H * .8 / 3) * 3, swim = SWIM[s.k] ? 14 + Math.sin(den.t * 1.7) * 4 : 0, dir = dptr && dptr.x < b.width * .3 ? -1 : 1; dg.drawImage(den.art.sky, 0, 0); dg.drawImage(den.art.far, -120 - den.look * 6 | 0, gy - 170);
  for (let i = 0; i < 14; i++) { const x = (i * 53 + den.t * (4 + i % 5) * 2) % W, y = (i * 37 + den.t * (SWIM[s.k] ? -9 : 9) * (1 + i % 3) + 9e4) % H; dg.fillStyle = '#ffffff'; dg.globalAlpha = .9; dg.fillRect(x | 0, y | 0, 3, 3); } dg.globalAlpha = 1; dg = DL[1];
  for (let x = 0; x < W; x += 512) dg.drawImage(den.art.g, x, gy); paint(dsp, s.k, { t: den.t, look: den.look, mouth: den.mouth, blink: den.t % 4 < .12, atk: Math.sin(den.atk * Math.PI), happy: den.atk, flap: s.k === 'swan' && den.atk > 0 ? .5 + .5 * Math.sin(den.t * 13) : 0 }, { rim: s.rim });
  dg = DL[2]; dg.save(); dg.translate(W / 4 * 2 | 0, gy + 3 - swim | 0); dg.scale(dir, 1); dg.drawImage(dsp.c, -OX, -OY); dg.restore();
  den.hearts = den.hearts.filter(h => (h.l -= dt) > 0); for (const h of den.hearts) { h.y -= 24 * dt; dg.fillStyle = s.css.acc; const x = h.x + Math.sin(h.l * 6) * 3 | 0, y = h.y | 0; dg.fillRect(x - 3, y - 2, 3, 3); dg.fillRect(x + 1, y - 2, 3, 3); dg.fillRect(x - 3, y, 7, 2); dg.fillRect(x - 1, y + 2, 3, 2); }
  den.q = q; den.qy = qy; Ascii(dc, { back: DL[0].canvas, mid: DL[1].canvas, act: DL[2].canvas }, { cw: q * 2, ch: qy * 3, bg: s.css.bg, spr: [Math.round(W / 4), Math.round((gy - swim) / 3)], ptr: dptr && [dptr.x / q / 2, dptr.y / qy / 3], t: den.t });
}
dc.onpointermove = e => { const b = dc.getBoundingClientRect(); dptr = { x: e.clientX - b.left, y: e.clientY - b.top }; }; dc.onpointerleave = () => dptr = null;
dc.onclick = e => { den.atk = 1; sound('roar', liveSt().k); for (let i = 0; i < 7; i++) den.hearts.push({ x: DL[0].canvas.width / 2 + (Math.random() - .5) * 90, y: DL[0].canvas.height * .5 + Math.random() * 20, l: .8 + Math.random() }); };

/* ---------- chat ---------- */
const log = $('#log'), say = (m, me) => { const li = document.createElement('li'); if (me) li.className = 'me'; li.textContent = m; log.append(li); while (log.children.length > 40) log.firstChild.remove(); log.scrollTop = 9e9; return li; };
let lastA = '';
function answer(q) {
  const v = V(), s = liveSt(), l = q.toLowerCase(), t = r => r.test(l), nx = STAGES[world.live + 1];
  const other = STAGES.find(o => o.k !== s.k && l.includes(o.k)); if (other && !t(/market|when|wen|become|takes/)) return v.on[other.k];
  if (t(/\b(contract|address|ca)\b/)) return CONFIG.ca ? `It is printed at the bottom of this page. It starts ${CONFIG.ca.slice(0, 4)} and ends ${CONFIG.ca.slice(-4)}. Match every letter.${LIVE ? '' : ' The coin itself is not out yet.'}` : 'It is not out yet. When it is, it will be on this page first.';
  if (t(/should i|good (buy|invest)|financial|worth buying|how much.*(buy|put)|will it (go|pump|moon)|price predict/)) return pick(['I climb. I do not tell anyone to buy. That one is yours.', 'No animal on this hill gives financial advice.']);
  if (t(/how.*(buy|get)|where.*buy|\bbuy\b/)) return (LIVE ? '' : 'It is not out yet. When it is: ') + 'On pump.fun. The button on this page goes there. Check that the address matches first.';
  if (t(/holder|herd|wallet|who.*hold|small animals|biggest bag/)) { const h = S.holders[0]; return h ? `${S.count} of them down here with me. The biggest is a ${kind(h.w)}, ${addr(h.w)}, with ${tokens(h.n)} SNOOZE.` : 'Nobody down here yet. Quiet.'; }
  if (t(/\b(mean|represent|stand for|stands for|purpose|symbol)|market condition|what.*(project|coin|site).*about|why.*animals/)) return `Every animal here is a kind of market. I am this one: ${cond(liveSt().k).toLowerCase()}. The higher the climb, the better the market, all the way to the bull.`;
  if (t(/hurt|strength|strong|health|pain|how (are|do) you (feel|doing)|you ok/)) return `I am ${MOOD(world.str)}. ${pick(world.str < 45 ? v.down : v.up)}`;
  if (t(/fee|burn|vault|inject/)) return `${feeText()} ${S.fees == null ? 'are' : 'is'} waiting in the vault. At $150,000 all of it buys back SNOOZE and burns it. ${money(Math.max(0, BURN_AT - S.high))} to go.`;
  if (t(/rug|scam|safe|trust|legit|honeypot/)) return fill(v.rug);
  if (t(/market ?cap|mcap|\bmc\b|price|chart|how (high|far)|where are (we|you)/)) return fill(v.price);
  if (t(/what('s| is)? next|next (animal|stage|level)|takes? over|wall|resistance|milestone|goal/)) return nx ? `${money(nx.lo)} breaks and the ${nx.one} takes over. That is ${money(nx.lo - S.cap)} away.` : fill('No animal after me. Only the burn gate at $150,000.');
  if (t(/\b(wen|when)\b/)) return pick(['When the market cap gets there. Nobody knows the minute.', fill('After {left} more.')]);
  if (t(/who are you|what are you|your name|about you|explain/)) return fill(v.who); if (t(/how (does|do) (this|it|the)|rules|what do i do/)) return 'The market cap decides which animal climbs. When it reaches the next wall, I run through it and wake the next animal. The small animals are the holders. You can walk me with the arrow keys and throw me food.';
  if (t(/joke|funny|laugh/)) return v.joke; if (t(/scared|fear|afraid|down bad|sad|lost|panic|rekt/)) return v.scared; if (t(/love|cute|good (boy|girl|bear|wolf)|beautiful|handsome|pet you|best/)) return v.love;
  if (t(/ate|eat|hungry|food|fed/)) return S.plates.length ? `Last thing down was ${S.plates[0].n}. ${S.ate} things so far. I prefer ${v.foods[0]}.` : `Nothing yet. I like ${v.foods[0]}.`;
  if (t(/\b(hi|hey|hello|yo|gm|sup|hola|gn|morning)\b/)) return fill(pick(v.hi)); if (t(/smash|candle/)) return `${world.smashed} red candles bopped so far. They grow back.`; if (t(/moon|lambo|pump it|send it|lfg/)) return fill('First {goal}. Then we will see about the moon.');
  if (t(/thank/)) return 'Pay me in ' + v.foods[0] + '.'; if (t(/are you (real|ai|a bot|human)/)) return 'I am a scripted animal made of letters. The numbers I read are ' + (LIVE ? 'real.' : 'pretend until the coin is live.');
  return pick(v.or.filter(a => a !== lastA));
}
function ask(q) { q = q.trim(); if (!q) return; say(q, true); const a = lastA = answer(q), li = say('…'); setTimeout(() => { den.talk = Math.min(4, a.length * .04); let n = 0; const f = () => { n += 2; li.textContent = calm ? a : a.slice(0, n); log.scrollTop = 9e9; if (!calm && n < a.length) setTimeout(f, 24); }; f(); }, 420); }
$('#chat').onsubmit = e => { e.preventDefault(); ask($('#msg').value); $('#msg').value = ''; };
$('#feed').onsubmit = e => { e.preventDefault(); const i = $('#food'), v = i.value.trim().slice(0, 24) || pick(V().foods); world.feed(v.toLowerCase()); i.value = ''; };

/* ---------- the whole mountain ---------- */
const mc = $('#map'), ML = [0, 1].map(() => mk(4, 4, () => {}).getContext('2d')), mini = $('#mini'), msp = makeSprite();  let hoverX = null;
const colW = W => W / 6.55, capToX = (c, W) => { const i = stageAt(c), s = STAGES[i], w = colW(W); return i === 5 ? 5 * w + Math.min(1, (c - 1e5) / 5e4) * w * 1.4 : (i + (c - s.lo) / (s.hi - s.lo)) * w; }, xToCap = (x, W) => { const w = colW(W), i = Math.min(5, Math.floor(x / w)); return i === 5 ? 1e5 + (x - 5 * w) / (w * 1.4) * 5e4 : STAGES[i].lo + (x / w - i) * (STAGES[i].hi - STAGES[i].lo); };
const ridge = (x, W, H) => { const u = Math.min(1, x / W / .955); return H - 16 - u ** 1.25 * H * .6 - Math.sin(x * .09) * 3 - Math.sin(x * .031) * 6 - 6 + (x > W * .955 ? (x - W * .955) * 1.4 : 0); };
function drawMap() {
  const b = mc.parentElement.getBoundingClientRect(), q = b.width < 720 ? 2 : 3, qy = q, W = Math.ceil(b.width / q / 2) * 2, H = Math.ceil(b.height / qy / 3) * 3; if (!W) return; for (const l of ML) { l.canvas.width = W; l.canvas.height = H; } mc.style.width = W * q + 'px'; mc.style.height = H * qy + 'px'; mc.W = W; const w = colW(W), at = capToX(S.cap, W), hs = S.high ? capToX(S.high, W) : 0, c = st().css;
  for (let x = 0; x < W; x += 6) { const i = Math.min(5, Math.floor(x / w)), s = STAGES[i], y = Math.round(ridge(x, W, H) + Math.sin(x * 7.7) * 4), on = x <= hs, hot = hoverX != null && Math.floor(hoverX / w) === i;
    const mg = ML[1]; mg.globalAlpha = 1; mg.fillStyle = on || hot ? mapCol[i][0] : mapCol[i][1]; mg.fillRect(x, y, 5, H); mg.fillStyle = on || hot ? mapCol[i][2] : mapCol[i][1]; mg.fillRect(x, y, 5, 3); mg.fillRect(x + 2, y - 5 - Math.abs(Math.sin(x * 3.1)) * 7, 1, 7 + Math.abs(Math.sin(x * 3.1)) * 7); }
  const mo = Ascii(mc, { back: ML[0].canvas, act: ML[1].canvas }, { cw: q * 2, ch: qy * 3, bg: c.bg, t: performance.now() / 1000, clear: true }), u = mc.width / W / q, X = v => v * mc.width / W, Y = v => v * mc.height / H;
  for (let i = 1; i < 7; i++) { const x = Math.round(i < 6 ? i * w : W * .955), y = Math.round(ridge(x, W, H)), v = i < 6 ? STAGES[i].lo : BURN_AT, on = S.high >= v; mo.fillStyle = on ? c.acc : c.mute; for (let j = 0; j < 8; j++) mo.fillRect(X(x), Y(y - 30 + j * 4), 3 * u, Y(2.4)); text(mo, short(v), Math.min(X(x) + 34 * u, mc.width - 34 * u), Math.max(5 * u, Y(y - 29)), on ? c.acc : c.ink, Math.max(1, Math.round((b.width < 720 ? 2 : 3) * u)), c.bg); }
  const px = Math.round(at) * q, py = ridge(at, W, H) * qy, mw = mini.offsetWidth; mini.style.left = Math.max(-20, Math.min(b.width - mw + 10, px - mw / 2)) + 'px'; mini.style.top = py - mini.offsetHeight * .84 + 'px'; mc.q = q;
}
const mapCol = [['#8fc3e2', '#c9e2f0', '#b0d5ea'], ['#e79c92', '#f7d3cb', '#f0b8af'], ['#7dbd90', '#c8e3cd', '#a5d3b0'], ['#6fccc6', '#c2ebe6', '#9adcd7'], ['#ffa873', '#ffdcc2', '#ffc49d'], ['#fbc02d', '#ffe59a', '#ffd766']];
mc.onpointermove = e => { const b = mc.getBoundingClientRect(), x = e.clientX - b.left; hoverX = x / mc.q; const cap = Math.min(BURN_AT, xToCap(hoverX, mc.W)), i = stageAt(cap), t = $('#tip'); t.textContent = `${money(Math.round(cap / 100) * 100)}, ${STAGES[i].ground}`; t.style.visibility = 'visible'; t.style.left = Math.min(b.width - t.offsetWidth - 8, x + 14) + 'px'; t.style.top = Math.max(4, e.clientY - b.top - 44) + 'px'; drawMap(); };
mc.onpointerleave = () => { hoverX = null; $('#tip').style.visibility = 'hidden'; drawMap(); }; mc.onclick = e => { const i = Math.min(5, Math.floor((e.clientX - mc.getBoundingClientRect().left) / mc.q / colW(mc.W))); hero.scrollIntoView(); visit(i); };

/* ---------- history chart ---------- */
const hc = $('#chart');
const CL = [0, 1].map(() => mk(4, 4, () => {}).getContext('2d'));
function drawChart() {
  const w0 = hc.parentElement.clientWidth, cw = 5, ch = 7; if (!w0) return; const W = Math.floor(w0 / cw) * 2, H = 46 * 3, c = st().css, L = S.hist; for (const l of CL) { l.canvas.width = W; l.canvas.height = H; } hc.style.width = W / 2 * cw + 'px'; hc.style.height = 46 * ch + 'px';
  const mx = Math.max(12000, ...L.map(k => k.h)) * 1.12, R = 26, y = v => H - 3 - v / mx * (H - 9), n = Math.max(44, L.length), w = (W - R) / n, lines = [...STAGES.slice(1).map(s => s.lo), BURN_AT].filter(v => v < mx);
  for (const v of lines) { CL[0].fillStyle = c.mute; for (let x = 0; x < W - R; x += 6) CL[0].fillRect(x, Math.round(y(v) / 3) * 3, 3, 3); }
  L.forEach((k, i) => { const x = Math.round(i * w / 2) * 2, up = k.c >= k.o, g = CL[1], z = Math.max(2, Math.floor(w * .8 / 2) * 2); g.fillStyle = up ? '#5fc795' : '#ff8d99'; g.fillRect(x + z / 2 - 1, y(k.h), 2, Math.max(1, y(k.l) - y(k.h))); g.fillRect(x, y(Math.max(k.o, k.c)), z, Math.max(3, Math.abs(y(k.o) - y(k.c)))); });
  const g = Ascii(hc, { back: CL[0].canvas, act: CL[1].canvas }, { cw, ch, bg: c.bg, clear: true }), u = hc.width / (W / 2 * cw); for (const v of lines) text(g, short(v), hc.width - 24 * u, Math.round(y(v) / 3) * ch * u - 2 * u, c.ink, Math.max(1, Math.round(2 * u)));
  if (L.length < 2) { g.fillStyle = c.mute; g.font = 14 * u + 'px Recur,monospace'; g.fillText('The first candles show up here once trading starts.', 0, 30 * u); }
}

/* ---------- vault of coins you can shove around ---------- */
const cc = $('#coins'), VL = [0, 1].map(() => mk(4, 4, () => {}).getContext('2d')), cg = VL[1]; let coins = [], cp = null, cq = 3, cqy = 3, fire = [], ct = 0;
function vaultStep(dt) {
  const b = cc.parentElement.getBoundingClientRect(); cq = cqy = b.width < 720 ? 1.7 : 2.2; const W = Math.ceil(b.width / cq / 2) * 2, H = Math.ceil(b.height / cqy / 3) * 3, s = st(), R = 11; if (cg.canvas.width !== W || cg.canvas.height !== H) { cg.canvas.width = W; cg.canvas.height = H; cc.style.width = W * cq + 'px'; cc.style.height = H * cqy + 'px'; } ct += dt;
  const want = S.burned && !LIVE ? 0 : Math.min(120, Math.round(20 + (S.fees || 0) * 1.6)); if (coins.length < want && Math.random() < .5) { coins.push({ x: W * (.62 + Math.random() * .34), y: -10, vx: (Math.random() - .5) * 30, vy: 20, r: R, s: Math.random() * 6 }); if (Math.random() < .3) sound('coin'); } if (coins.length > want && !S.burned) coins.length = want;
  if (S.burned && !LIVE && coins.length && Math.random() < .7) { const k = coins.shift(); for (let i = 0; i < 9; i++) fire.push({ x: k.x, y: k.y, vx: (Math.random() - .5) * 50, vy: -60 - Math.random() * 90, l: 1 }); }
  if (S.burned && !LIVE) for (let i = 0; i < 4; i++) fire.push({ x: Math.random() * W, y: H, vx: (Math.random() - .5) * 10, vy: -40 - Math.random() * 90, l: .7 + Math.random() * .5 });
  for (const k of coins) { k.vy += 300 * dt; if (cp) { const dx = k.x - cp.x, dy = k.y - cp.y, d = Math.hypot(dx, dy) || 1; if (d < 44) { k.vx += dx / d * (44 - d) * 26 * dt * 3 + cp.vx * .2; k.vy += dy / d * (44 - d) * 26 * dt * 3 + cp.vy * .2; } } k.vx *= .985; k.x += k.vx * dt; k.y += k.vy * dt; }
  for (let z = 0; z < 3; z++) { for (let i = 0; i < coins.length; i++) for (let j = i + 1; j < coins.length; j++) { const a = coins[i], o = coins[j], dx = o.x - a.x; if (dx > 22 || dx < -22) continue; const dy = o.y - a.y, d2 = dx * dx + dy * dy; if (d2 < 484 && d2 > 0) { const d = Math.sqrt(d2), p = (22 - d) / d * .5; a.x -= dx * p; a.y -= dy * p; o.x += dx * p; o.y += dy * p; const rv = (o.vx - a.vx) * dx / d + (o.vy - a.vy) * dy / d; if (rv < 0) { const f = rv * .55; a.vx += f * dx / d; a.vy += f * dy / d; o.vx -= f * dx / d; o.vy -= f * dy / d; } } }
    for (const k of coins) { if (k.y > H - R - 5) { k.y = H - R - 5; k.vy *= -.25; k.vx *= .9; } if (k.x < R) { k.x = R; k.vx *= -.4; } if (k.x > W - R) { k.x = W - R; k.vx *= -.4; } } }
  cg.clearRect(0, 0, W, H); const bx = (c, x, y, w, h) => { cg.fillStyle = c; cg.fillRect(Math.round(x), Math.round(y), w, h); };
  for (let x = 0; x < W; x += 9) bx(s.rock[1], x, H - 5, 8, 5); const [A, B, L] = ['#ffd95e', '#47304f', '#fff6c8'];
  for (const k of coins) { const x = Math.round(k.x), y = Math.round(k.y); for (const [r, f] of [[11, '#c98f1e'], [9, A], [5.5, '#ffeaa0']]) { cg.fillStyle = f; cg.beginPath(); cg.arc(x, y, r, 0, 6.284); cg.fill(); } }
  fire = fire.filter(f => (f.l -= dt * 1.1) > 0); for (const f of fire) { f.x += f.vx * dt; f.y += f.vy * dt; const z = Math.ceil(f.l * 7); bx(f.l > .8 ? '#fff0a0' : f.l > .5 ? '#ffd95e' : f.l > .25 ? '#ffab57' : '#ff8fae', f.x - z / 2, f.y - z / 2, z, z); }
  Ascii(cc, { act: cg.canvas }, { cw: cq * 2, ch: cqy * 3, bg: s.css.bg, t: ct, clear: true });
}
cc.parentElement.onpointermove = e => { const b = cc.getBoundingClientRect(), x = (e.clientX - b.left) / cq, y = (e.clientY - b.top) / cqy; cp = { x, y, vx: cp ? (x - cp.x) * 3 : 0, vy: cp ? (y - cp.y) * 3 : 0 }; }; cc.parentElement.onpointerleave = () => cp = null;
$('#lever').onclick = () => { const done = S.high >= BURN_AT; $('#leverp').textContent = done ? 'It is open.' : `Locked. ${money(BURN_AT - S.high)} to go.`; const v = $('.vt'); v.classList.remove('shk'); void v.offsetWidth; v.classList.add('shk'); coins.forEach(k => { k.vy -= 90 + Math.random() * 160; k.vx += (Math.random() - .5) * 120; }); sound('smash', 0); };

/* ---------- one awake, five asleep, by the contract address ---------- */
const mh = $('#march'), hm = mk(4, 4, () => {}).getContext('2d'), hg = mk(4, 4, () => {}).getContext('2d'), msA = makeSprite(), msB = makeSprite(); let mhx = null, half = 0, wk = { x: 200, d: 1, atk: 0 };
mh.onpointermove = e => { mhx = (e.clientX - mh.getBoundingClientRect().left) / (mh.q || 2); }; mh.onpointerleave = () => mhx = null; mh.onclick = () => { wk.atk = 1; sound('roar', liveSt().k); };
function march(dt, n) {
  half += dt; if (half < .03) return; const d = Math.min(.1, half); half = 0; const b = mh.parentElement.getBoundingClientRect(), small = b.width < 720, q = mh.q = small ? 1.5 : 2, W = Math.ceil(innerWidth / q / 2) * 2, H = Math.floor((small ? 210 : 294) / q / 3) * 3; for (const g of [hg, hm]) { if (g.canvas.width !== W || g.canvas.height !== H) { g.canvas.width = W; g.canvas.height = H; } g.clearRect(0, 0, W, H); g.imageSmoothingEnabled = false; } mh.style.width = W * q + 'px'; mh.style.height = H * q + 'px';
  const span = Math.max(W, 820), t = n / 1000, c = st().css, L = liveSt(), gr = st().rock, z = .5, cx = Math.round(Math.max(0, Math.min(span - W, wk.x - W / 2)) / 2) * 2;
  const want = mhx != null ? mhx + cx : null; if (want != null && Math.abs(want - wk.x) > 14) wk.d = Math.sign(want - wk.x); else if (wk.x > span - 120) wk.d = -1; else if (wk.x < 120) wk.d = 1; const go = want != null && Math.abs(want - wk.x) <= 14 ? 0 : 1; wk.x += wk.d * 46 * d * go; wk.atk = Math.max(0, wk.atk - d);
  hm.fillStyle = gr[0]; hm.fillRect(0, H - 15, W, 3); hm.fillStyle = gr[1]; hm.fillRect(0, H - 12, W, 12); const zs = [];
  STAGES.filter(s => s !== L).forEach((s, i) => { const x = span * (i + .5) / 5 - cx; if (x < -90 || x > W + 90) return; paint(msB, s.k, { t: t + i * 2, sleep: 1 }, { dim: c.bg, rim: blend(rimOf(s.k), c.bg, .45) }); hg.drawImage(msB.c, Math.round(x - OX * z), Math.round(H - 14 - OY * z), BW * z, BH * z); for (let j = 0; j < 3; j++) { const u = (t * .4 + j / 3 + i * .17) % 1; zs.push([x + 30 + u * 22, H - 58 - u * 46, u]); } });
  const sw = SWIM[L.k]; paint(msA, L.k, { t, ph: t * 6, go: L.k === 'swan' ? 0 : go * .9, atk: Math.sin(wk.atk * Math.PI), mouth: wk.atk > .2 ? 1 : 0, blink: t % 4 < .12, flap: L.k === 'swan' && wk.atk > 0 ? .5 + .5 * Math.sin(t * 13) : 0 }, { rim: rimOf(L.k) }); hg.save(); hg.translate(Math.round((wk.x - cx) / 2) * 2, H - 6); hg.scale(wk.d * .74, .74); hg.imageSmoothingEnabled = true; hg.drawImage(msA.c, -OX, -OY - (sw ? 8 + Math.round(Math.sin(t * 2) * 3) : 0)); hg.restore();
  const o = Ascii(mh, { mid: hm.canvas, act: hg.canvas }, { cw: q * 2, ch: q * 3, bg: c.bg, t, clear: true }), k = mh.width / W; for (const [x, y, u] of zs) text(o, 'Z', x * k, y * k, c.mute, Math.max(1, Math.round((1 + u * 1.8) * k / 1.6)));
}

/* the wake-up is played on the hill itself: the climber runs over and the next one opens its eyes */
const takeover = wipe;

/* ---------- the pointer: letters light up behind it, z's float off, clicks throw feathers ---------- */
const tr = $('#trail'), tg = tr.getContext('2d'), Q = 13, LIT = ' .:-=+*x%#&8@$'; let lit = new Map(), bitsUp = [], feathers = [], rings = [], lastP = null, walked = 0, tq = 1;
const fit = () => { document.documentElement.style.setProperty('--pv', $('#preview').offsetHeight + 'px'); tq = Math.min(2, devicePixelRatio || 1); tr.width = innerWidth * tq; tr.height = innerHeight * tq; };
const zUp = (x, y, k = 1) => bitsUp.length < 60 && bitsUp.push({ x, y, l: 1.5, k: k * (.7 + Math.random() * .8), q: Math.random() * 6 });
const feather = (x, y, vx, vy) => feathers.length < 260 && feathers.push({ x, y, vx, vy, l: 2.4 + Math.random(), q: Math.random() * 6, c: '~~))((,`'[Math.floor(Math.random() * 8)], z: 14 + Math.random() * 14 });
if (!calm) addEventListener('pointermove', e => {
  if (e.pointerType === 'touch') return; const x = e.clientX, y = e.clientY, p = lastP || [x, y], d = Math.hypot(x - p[0], y - p[1]), n = Math.min(30, Math.ceil(d / Q)); lastP = [x, y];
  for (let i = 1; i <= n; i++) { const cx = Math.round((p[0] + (x - p[0]) * i / n) / Q), cy = Math.round((p[1] + (y - p[1]) * i / n) / Q); lit.set(cx + ',' + cy, 1); for (let j = 0; j < 2; j++) { const k = cx + Math.round(Math.random() * 4 - 2) + ',' + (cy + Math.round(Math.random() * 4 - 2)); lit.set(k, Math.max(lit.get(k) || 0, .3 + Math.random() * .45)); } }
  walked += d; if (walked > 120) { walked = 0; zUp(x, y - 8); }
}, { passive: true });
let combo = 0, comboT = 0, zs = store.get('zs', 0); const zsUI = () => $('#zs').textContent = zs.toLocaleString('en-US') + ' z';
addEventListener('pointerdown', e => {
  if (e.button) return; const n = Date.now(); combo = n - comboT < 650 ? combo + 1 : 1; comboT = n; zs++; store.set('zs', zs); zsUI(); if (calm) return;
  rings.push({ x: e.clientX, y: e.clientY, l: 1, n: combo }); for (let i = 0; i < 6 + Math.min(8, combo); i++) { const a = Math.random() * 6.28, v = 60 + Math.random() * 130; feather(e.clientX, e.clientY, Math.cos(a) * v, Math.sin(a) * v - 70); } zUp(e.clientX, e.clientY - 16, 1.4);
  if (combo === 10) { combo = 0; pillow(); }
}, { passive: true });
function pillow() { toast('PILLOW FIGHT'); sound('wall'); world.hopAll(190); for (let i = 0; i < 170; i++) feather(Math.random() * innerWidth, -20 - Math.random() * 260, (Math.random() - .5) * 60, 40 + Math.random() * 60); }
function trail(dt) {
  if (calm) return; const any = lit.size || bitsUp.length || feathers.length || rings.length; if (!any && trail.clean) return; trail.clean = !any; tg.setTransform(tq, 0, 0, tq, 0, 0); tg.clearRect(0, 0, innerWidth, innerHeight); const c = st().css; tg.textAlign = 'center'; tg.textBaseline = 'middle';
  tg.font = `800 ${Q + 2}px Recur,Menlo,monospace`; for (const [k, v] of lit) { const n = v - dt * 1.5; if (n <= 0) { lit.delete(k); continue; } lit.set(k, n); const [x, y] = k.split(','); tg.globalAlpha = Math.min(.9, n * 1.2); tg.fillStyle = n > .7 ? c.acc : c.mute; tg.fillText(LIT[Math.min(13, 1 + Math.floor(n * 13))], x * Q, y * Q); }
  tg.fillStyle = c.acc; for (const r of rings) { r.l -= dt * 2; const R = (1 - r.l) * (46 + Math.min(10, r.n) * 7) + 8, m = 14 + Math.min(10, r.n) * 2; tg.globalAlpha = Math.max(0, r.l); tg.font = `900 ${15 + Math.min(10, r.n)}px Recur,monospace`; for (let i = 0; i < m; i++) tg.fillText('z', r.x + Math.cos(i / m * 6.283) * R, r.y + Math.sin(i / m * 6.283) * R); if (r.n > 2) { tg.font = `1000 ${20 + r.n * 3}px Recur,monospace`; tg.globalAlpha = Math.min(1, r.l * 1.6); tg.fillText('x' + r.n, r.x, r.y - R - 14); } } rings = rings.filter(r => r.l > 0);
  tg.fillStyle = c.ink; for (const z of bitsUp) { z.l -= dt; z.y -= 34 * dt; tg.globalAlpha = Math.max(0, Math.min(1, z.l)); tg.font = `900 ${Math.round((13 + (1.5 - z.l) * 11) * z.k)}px Recur,monospace`; tg.fillText('z', z.x + Math.sin(z.l * 4 + z.q) * 7, z.y); } bitsUp = bitsUp.filter(z => z.l > 0);
  for (const f of feathers) { f.l -= dt; f.vx *= 1 - dt * 1.6; f.vy += (62 - f.vy) * dt * 2.4; f.x += (f.vx + Math.sin(f.l * 4 + f.q) * 34) * dt; f.y += f.vy * dt; tg.save(); tg.translate(f.x, f.y); tg.rotate(Math.sin(f.l * 3 + f.q) * .9); tg.globalAlpha = Math.max(0, Math.min(1, f.l * 1.4)); tg.font = `900 ${f.z}px Recur,monospace`; tg.lineWidth = 5; tg.lineJoin = 'round'; tg.strokeStyle = c.ink; tg.strokeText(f.c, 0, 0); tg.fillStyle = '#ffffff'; tg.fillText(f.c, 0, 0); tg.restore(); } feathers = feathers.filter(f => f.l > 0 && f.y < innerHeight + 40); tg.globalAlpha = 1;
}

/* ---------- the snooze button ---------- */
let snoozed = store.get('snoozed', 0); const snUI = () => $('#snn').textContent = snoozed ? `hit ${snoozed} ${snoozed === 1 ? 'time' : 'times'}` : 'go on, hit it';
const MORE = ['Five more minutes...', 'I was having such a good dream.', 'Is it green yet?', 'Who keeps doing that?', 'I am awake. I am awake. I am.', 'What year is it?', 'You again.'];
$('#snooze').onclick = () => { if (busy) return; if (world.stage !== world.live) wakeView(); if (!world.snooze()) return; snoozed++; store.set('snoozed', snoozed); snUI(); bub.style.visibility = 'hidden'; sound('coin'); $('#snooze').classList.add('on'); };

/* ---------- controls ---------- */
const KEY = { ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right', Shift: 'run' };
const inHero = () => hero.getBoundingClientRect().bottom > innerHeight * .45;
addEventListener('keydown', e => { if (/INPUT|TEXTAREA/.test(e.target.tagName) || e.metaKey || e.ctrlKey || !inHero()) return; const k = KEY[e.key]; if (k) { world.keys[k] = true; if (k !== 'run') e.preventDefault(); } else if ((e.key === ' ' && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A') || e.key === 'ArrowUp' || e.key === 'w') { e.preventDefault(); world.jump(); } else if (/^x$/i.test(e.key) && !e.repeat) world.attack(); });
addEventListener('keyup', e => { const k = KEY[e.key]; if (k) world.keys[k] = false; }); addEventListener('blur', () => world.keys = {});
$$('[data-k]').forEach(b => { b.onpointerdown = e => { b.setPointerCapture(e.pointerId); world.keys[b.dataset.k] = true; }; b.onpointerup = b.onpointercancel = () => world.keys[b.dataset.k] = false; b.oncontextmenu = e => e.preventDefault(); }); $('#pj').onclick = () => world.jump(); $('#ph').onclick = () => world.attack();
$('#back').onclick = () => world.stage === world.live ? world.home() : visit(world.live);
$$('[data-copy]').forEach(b => b.onclick = async () => { if (!CONFIG.ca) return toast('The contract address goes live at launch'); try { await navigator.clipboard.writeText(CONFIG.ca); toast('Contract address copied'); } catch { toast(CONFIG.ca); } sound('coin'); });
$$('[data-buy]').forEach(a => { a.hidden = !CONFIG.ca; if (a.hidden) a.style.display = 'none'; a.target = '_blank'; a.rel = 'noopener'; if (CONFIG.ca) a.href = 'https://pump.fun/coin/' + CONFIG.ca; });
$('#brand').textContent = CONFIG.name; if (CONFIG.oldCa && CONFIG.oldCa !== CONFIG.ca) $('#old').textContent = `An earlier coin of ours, WAKE (${CONFIG.oldCa}), was called off on December 28, 2026. It is not this coin.`; $('header .ca').hidden = !CONFIG.ca; $('#copy2').hidden = !CONFIG.ca; $('#check').hidden = !CONFIG.ca; document.title = CONFIG.name; if (CONFIG.x) { $('#xlink').hidden = false; $('#xlink').href = CONFIG.x; } if (CONFIG.ca) { $('#bigca').textContent = CONFIG.ca; $('header .ca').textContent = `CA: ${CONFIG.ca.slice(0, 4)}…${CONFIG.ca.slice(-4)}`; $('#pre').hidden = LIVE && !TEST; $('#dex').hidden = !LIVE; $('#dex').href = 'https://dexscreener.com/solana/' + DATA; }

/* ---------- preview controls ---------- */
const stopAuto = () => { clearInterval(auto); auto = null; $('#auto').textContent = 'Full climb'; };
const seed = () => { let v = Math.min(1800, S.cap * .3); S.hist = []; for (let i = 0; i < 52; i++) { const o = v; v = Math.max(400, v + (S.cap - v) / (56 - i) + (Math.random() - .5) * S.cap * .1); S.hist.push({ o, c: v, h: Math.max(o, v) * (1 + Math.random() * .05), l: Math.min(o, v) * (1 - Math.random() * .05), n: 9 }); } };
const bump = d => { if (busy) return; stopAuto(); if (world.stage !== world.live) wakeView(); setCap(Math.max(300, Math.min(160000, Math.round(S.cap * (1 + d)))), true); S.hitT = Date.now(); react(d); churn(d); check(2100); };
$('#pump').onclick = () => bump(.1 + Math.random() * .25); $('#dump').onclick = () => bump(-.1 - Math.random() * .25);
/* preview button: push the price through the next wall */
$('#brk').onclick = () => { if (busy) return; stopAuto(); if (S.cap >= BURN_AT) { S.burned = world.gate = false; S.high = 0; S.cap = 6240; seed(); hero.scrollIntoView(); takeover(0, '', () => { world.live = 0; S.ref = 6240; setCap(6240, true); world.show(0); world.setHolders(S.holders, true); theme(); rail(); }); return; } const g = world.live === 5 ? BURN_AT : STAGES[world.live].hi; hero.scrollIntoView(); setCap(Math.round(g * 1.03)); };
$('#sim').oninput = e => { stopAuto(); const v = +e.target.value; if (v < BURN_AT) { S.burned = world.gate = false; S.high = v; } setCap(v, true); S.ref = v; check(260); };
$('#auto').onclick = () => { if (auto) return stopAuto(); S.burned = world.gate = false; S.high = 0; S.hist = []; setCap(400); S.ref = 400; $('#auto').textContent = 'Stop'; hero.scrollIntoView(); auto = setInterval(() => { if (busy) return; if (S.cap >= 153000) return stopAuto(); const s = liveSt(), step = ((s.top || s.hi) - s.lo) / 58; setCap(Math.max(0, S.cap + step * (Math.random() * 2.7 - .65))); }, 130); };

/* ---------- live data ---------- */
function take(cap, sol, change) {
  if (sol) S.sol = sol; const first = !S.cap; if (first) { if (S.high >= BURN_AT || cap >= BURN_AT) S.burned = world.gate = true; S.ref = cap; S.refT = Date.now(); world.live = stageAt(cap); setCap(cap, true); world.show(world.live); rail(); theme(); world.str = Math.max(12, Math.min(95, 50 + (change?.h1 || 0) * .6 + (change?.h24 || 0) * .1)); strength(); } else setCap(cap);
}
/* The price, every 2 seconds, read by the visitor's own browser from pump.fun's contract on Solana. */
const RPC = 'https://solana-rpc.publicnode.com', unb64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
async function chain() {
  const R = S.read; if (!R || !S.sol) return false; const r = await fetch(RPC, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'getMultipleAccounts', params: [R.acc, { encoding: 'base64', commitment: 'processed' }] }), signal: AbortSignal.timeout(4000) }), v = (await r.json()).result?.value; if (!v || v.some(a => !a)) return false;
  const c = CONFIG.capOf(R.kind, v.map(a => unb64(a.data[0])), R.supply); if (R.kind === 'curve' && c.done) { S.read = null; fullAt = 0; return true; } /* just graduated: ask the server where it trades now */
  if (!(c.sol > 0)) return false; tick(c.sol * S.sol); return true;
}
/* spare: DexScreener, for coins that are not on pump.fun or when the chain cannot be reached */
let dexAt = 0; async function dex() {
  if (Date.now() - dexAt < 5500) return true; dexAt = Date.now(); const r = await fetch('https://api.dexscreener.com/latest/dex/tokens/' + DATA, { signal: AbortSignal.timeout(4000) }), p = CONFIG.pickPair(r.ok && (await r.json()).pairs, DATA, S.pool); if (!p) return false;
  tick(p.marketCap || p.fdv); return true;
}
function tick(cap) { cap = Math.round(cap); const k = S.hist.at(-1); if (cap === Math.round(S.cap)) return; if (k) { k.c = cap; k.h = Math.max(k.h, cap); k.l = Math.min(k.l, cap); } take(cap); ticker(); if (seen.get('climb')) { drawChart(); drawMap(); } }
/* our own server fills in the rest once a minute: price history, SOL price and where the coin trades */
let fullAt = 0, miss = 0; async function poll() {
  if (!document.hidden || !S.cap) try { let ok = false; if (S.cap) { try { ok = await chain(); } catch {} miss = ok ? 0 : miss + 1; if (!ok && S.read && miss < 5) ok = true; /* a hiccup: keep the last price rather than jump to a slower source */ if (!ok) try { ok = await dex(); } catch {} } if (Date.now() - fullAt > (ok ? 60000 : 5000)) { fullAt = Date.now(); await pull(ok); } } catch {}
  setTimeout(poll, 2000);
}
async function pull(extras) {
  try { const r = await fetch(CONFIG.marketApi + qs), j = r.ok && await r.json(); if (j && j.cap > 0) { if (j.hist?.length) S.hist = j.hist; S.pool = j.pool; S.read = j.read; if (j.sol) S.sol = j.sol; S.high = Math.max(S.high, j.high || 0); if (!extras) take(j.cap, j.sol, j.change); numbers(); drawChart(); drawMap(); return; } if (j && j.waiting && !S.cap && !S.wait) { S.wait = true; numbers(); } } catch {} if (extras) return;
  try {
    const r = await (await fetch('https://api.dexscreener.com/latest/dex/tokens/' + DATA)).json(), p = CONFIG.pickPair(r.pairs, DATA, S.pool); if (!p) return;
    const cap = p.marketCap || p.fdv, first = !S.cap; if (p.quoteToken?.symbol === 'SOL') S.sol = p.priceUsd / p.priceNative;
    if (first) { if (cap >= BURN_AT) S.burned = world.gate = true; S.ref = cap; S.refT = Date.now(); world.live = stageAt(cap); setCap(cap, true); world.show(world.live); rail(); theme(); } else setCap(cap); history(p, cap); if (first) { const c = p.priceChange || {}; world.str = Math.max(12, Math.min(95, 50 + (c.h1 || 0) * .6 + (c.h24 || 0) * .1)); strength(); }
  } catch { if (!S.cap) $('#goal').firstChild.textContent = 'Could not reach the price feed. Trying again in a moment.'; }
}
let histAt = 0; async function history(p, cap) { if (Date.now() - histAt < 9e4) return; histAt = Date.now(); try { const sup = cap / p.priceUsd, r = await (await fetch(`https://api.geckoterminal.com/api/v2/networks/solana/pools/${p.pairAddress}/ohlcv/minute?aggregate=15&limit=120&currency=usd&token=${DATA}`)).json(), l = r.data.attributes.ohlcv_list.reverse(); S.hist = l.map(k => ({ o: k[1] * sup, h: k[2] * sup, l: k[3] * sup, c: k[4] * sup })); S.high = Math.max(S.high, ...S.hist.map(k => Math.max(k.o, k.c))); numbers(); drawChart(); drawMap(); } catch {} }
async function pullHolders() { try { const r = await (await fetch(CONFIG.holdersApi + qs)).json(); if (Array.isArray(r.holders)) setHolders(r.holders.filter(h => typeof h.w === 'string' && h.n > 0), !S.holders.length, r.count); } catch {} }
async function pullFees() { if (CONFIG.feesSol != null) { S.fees = CONFIG.feesSol; return numbers(); } try { const r = await (await fetch(CONFIG.feesApi + qs)).json(); if (r.sol >= 0) { S.fees = r.sol; numbers(); } } catch {} }

/* ---------- start ---------- */
const seen = new Map(), io = new IntersectionObserver(es => es.forEach(e => { seen.set(e.target.id, e.isIntersecting); if (e.target === hero && !e.isIntersecting) wakeView(); if (e.target === hero) world.active(e.isIntersecting && !document.hidden); }), { rootMargin: '60px' }); [hero, $('#ask'), $('#climb'), $('#vault'), $('#coin')].forEach(e => io.observe(e)); document.addEventListener('visibilitychange', () => world.active(!document.hidden && seen.get('hero') !== false));
let lt = performance.now(), slow = 0, mapN = 0; function frame(n) { const dt = Math.min(.05, (n - lt) / 1000); lt = n; if (seen.get('ask')) drawDen(dt); if (seen.get('climb')) { const s = liveSt(); paint(msp, s.k, { t: n / 1000, ph: n / 300, go: auto ? 1 : 0, blink: n % 4000 < 120 }, { rim: s.rim }); Ascii(mini, { act: msp.c }, { cw: 3, ch: 4.5, bg: st().css.bg, t: n / 1000, clear: true }); if (n - slow > 130) { slow = n; if (!calm) portraits(n / 1000); if ((mapN = (mapN + 1) % 4) === 0) { drawMap(); if (auto) drawChart(); } } } if (seen.get('vault')) vaultStep(dt); if (seen.get('coin')) march(dt, n); trail(dt); tickBigs(n); requestAnimationFrame(frame); }
const boot = d => {
  $('#preview').hidden = LIVE && !TEST; if (TEST) { const s = document.createElement('span'); s.innerHTML = '<b>Test page.</b> '; s.append(`Real numbers from another coin (${DATA.slice(0, 4)}…${DATA.slice(-4)}), not SNOOZE.`); [...$('#preview').children].forEach(e => e.style.display = 'none'); s.style.flex = '1 1 auto'; $('#preview').prepend(s); } if (d.cap) S.cap = d.cap; world.live = stageAt(S.cap); world.stage = world.live; fit(); world.size();
  if (!LIVE) { let v = 1800; for (let i = 0; i < 52; i++) { const o = v; v = Math.max(900, v + (S.cap - v) / (56 - i) + (Math.random() - .5) * S.cap * .16); S.hist.push({ o, c: v, h: Math.max(o, v) * (1 + Math.random() * .05), l: Math.min(o, v) * (1 - Math.random() * .05), n: 9 }); } S.high = Math.max(...S.hist.map(k => k.h), S.cap); if (stageAt(S.high) !== world.live) S.high = S.cap; }
  setCap(S.cap, true); world.show(world.live); rail(); theme(); meter(); plates(); fit(); ticker(); setInterval(ticker, 20000);
  if (d.food) $('#food').value = d.food; if (d.msg) $('#msg').value = d.msg;
  setTimeout(() => speak(fill(V().hi[0])), 900); setInterval(() => { if (!busy && bub.style.visibility !== 'visible' && seen.get('hero') && !document.hidden) speak(fill(pick(V().think))); }, 18000);
  if (LIVE) { poll(); const slowly = (f, got) => { const go = async () => { await f(); setTimeout(go, got() ? 60000 : 8000); }; go(); }; slowly(pullFees, () => S.fees != null); slowly(pullHolders, () => S.holders?.length); } else sampleHolders(); setInterval(strength, 900); world.active(true); requestAnimationFrame(frame);
};
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { fit(); world.size(); drawMap(); drawChart(); for (const [el] of bigs) big(el); }, 120); }); (document.fonts?.load('1000 80px Recur', '$0') || Promise.resolve()).then(() => { fontOk = true; for (const [el, b] of bigs) big(el); }).catch(() => {});
if (!LIVE) window.b2b = { S, world, theme, setCap, visit, ask };
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ cap: LIVE ? 0 : S.cap, food: $('#food').value, msg: $('#msg').value })); hot?.ready ? hot.ready(d => boot(d || {})) : boot(hot?.data || {});
}
