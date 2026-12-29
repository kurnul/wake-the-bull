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
const fill = (s, f) => s.replace(/\{cap\}/g, money(S.cap)).replace(/\{goal\}/g, money(goalOf(S.cap))).replace(/\{left\}/g, money(Math.max(0, goalOf(S.cap) - S.cap))).replace(/\{fees\}/g, feeText()).replace(/\{f\}/g, f || '').replace(/^./, c => c.toUpperCase());

/* ---------- headlines made of characters ---------- */
const bigs = new Map(), scr = mk(4, 4, () => {}).getContext('2d', { willReadFrequently: true });
function big(el, txt, col) {
  let b = bigs.get(el); if (!b) { el.textContent = ''; const s = document.createElement('span'), c = document.createElement('canvas'); s.className = 'sr'; c.setAttribute('aria-hidden', 'true'); el.append(s, c); bigs.set(el, b = { s, c, src: mk(4, 4, () => {}), p: null }); el.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); b.p = [(e.clientX - r.left) / b.cw, (e.clientY - r.top) / b.ch]; b.hot = 1; }); }
  if (txt != null) { if (b.txt === txt && b.w === el.clientWidth && b.theme === world?.stage && b.ok === fontOk) return; b.txt = txt; b.s.textContent = txt; } b.col = col || b.col; if (/^[$\d]/.test(b.txt)) digits(el, b); else layout(el, b); paintBig(b, 0);
}
let fontOk = false; const face = '"Big Shoulders Display","Arial Narrow",Impact,sans-serif';
function layout(el, b) {
  b.w = el.clientWidth; b.theme = world?.stage; b.ok = fontOk; const cs = getComputedStyle(el), px = parseFloat(cs.fontSize), small = px < 64; b.cw = small ? 3 : 4; b.ch = small ? 5 : 6; const kx = 2 / b.cw, ky = 3 / b.ch, g = scr; g.font = `900 100px ${face}`; const wd = t => g.measureText(t).width * px / 100 * 1.04, max = Math.max(120, parseFloat(cs.maxWidth) || b.w); const L = [''];
  for (const w of b.txt.split(' ')) { const t = (L.at(-1) + ' ' + w).trim(); if (wd(t) > max && L.at(-1)) L.push(w); else L[L.length - 1] = t; }
  const lh = px * .86, W = Math.ceil(Math.max(...L.map(wd)) * kx / 2 + 1) * 2, H = Math.ceil(L.length * lh * ky / 3 + 1) * 3, c = b.src; c.width = W; c.height = H; const q = c.getContext('2d'); q.scale(kx, ky); q.font = `900 ${px}px ${face}`; q.textBaseline = 'alphabetic'; q.letterSpacing = px * .02 + 'px'; q.fillStyle = b.col === 'acc' ? st().css.acc : st().css.ink; L.forEach((t, i) => q.fillText(t, 1, lh * i + px * .77));
  b.c.style.width = W / 2 * b.cw + 'px'; b.c.style.height = H / 3 * b.ch + 'px';
}
/* numbers use the square 3x5 letters, so a 5 never reads as an S */
function digits(el, b) {
  b.w = el.clientWidth; b.theme = world?.stage; b.ok = fontOk; b.cw = 4; b.ch = 5; const px = parseFloat(getComputedStyle(el).fontSize); if (px < 60) { b.cw = 3; b.ch = 4; } const z = px > 80 ? 3 : 2, n = b.txt.length, c = b.src; c.width = (n * 8 + 2) * z; c.height = 9 * z * 3; const q = c.getContext('2d'); q.fillStyle = st().css.acc; let x = 0;
  for (const ch of b.txt) { const r = FONT[ch], dot = ch === ',' || ch === '.'; if (r) { r.forEach((v, j) => { for (let i = 0; i < 3; i++) if (v >> (2 - i) & 1) q.fillRect((x + i * 2) * z, (j + 2) * z * 3 * 1, 2 * z, z * 3); }); if (ch === '$') { q.fillRect((x + 2) * z, z * 3, 2 * z, z * 3); q.fillRect((x + 2) * z, 7 * z * 3, 2 * z, z * 3); } } x += dot ? 6 : 8; }
  b.c.style.width = c.width / 2 * b.cw + 'px'; b.c.style.height = c.height / 3 * b.ch + 'px';
}
function paintBig(b, t) { Ascii(b.c, { act: b.src }, { cw: b.cw, ch: b.ch, bg: st().css.bg, t, clear: true, txt: true }); if (b.p && b.hot > 0) { const g = b.c.getContext('2d'), kx = b.c.width / (b.src.width / 2), ky = b.c.height / (b.src.height / 3); g.font = `700 ${ky * 1.1}px monospace`; for (let i = 0; i < 26; i++) { const a = Math.random() * 6.28, r = Math.random() * 5 * b.hot, x = Math.floor(b.p[0] + Math.cos(a) * r * 1.6), y = Math.floor(b.p[1] + Math.sin(a) * r); g.clearRect(x * kx, y * ky, kx, ky); if (Math.random() < .6) { g.fillStyle = st().css.acc; g.fillText(GLYPHS[4 + Math.floor(Math.random() * 10)], x * kx, (y + .85) * ky); } } b.hot -= .06; } }
let bigT = 0; function tickBigs(n) { if (n - bigT < 110 || calm) return; bigT = n; for (const [el, b] of bigs) { const r = el.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) paintBig(b, n / 1000); } }

/* ---------- sound ---------- */
let ac = null, bus = null, sndOn = store.get('snd', true);
function audio() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; } bus = ac.createDynamicsCompressor(); bus.threshold.value = -14; bus.ratio.value = 5; bus.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); }
const cry = (k, z = 1, g = 1) => { if (sndOn && ac) try { Cries.play(ac, bus, k, ac.currentTime + .02, z, g); } catch {} };
for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => sndOn && audio(), { capture: true, passive: true });
const tone = (f, f2, d, type = 'square', v = .06, at = 0) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(bus); o.start(t); o.stop(t + d); };
const noise = (d, f, v = .12) => { const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length); const s = ac.createBufferSource(), l = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; l.type = 'lowpass'; l.frequency.value = f; g.gain.value = v; s.connect(l).connect(g).connect(bus); s.start(); };
const FX = { jump: () => tone(180, 420, .16), throw: () => tone(300, 700, .2, 'triangle'), eat: () => { [0, .09, .18].forEach(t => tone(160, 70, .07, 'square', .07, t)); }, pet: () => { tone(520, 780, .1, 'triangle'); tone(780, 1040, .14, 'triangle', .06, .1); }, grow: () => tone(400, 900, .12, 'triangle', .05), pump: () => { [220, 294, 370, 494, 740].forEach((f, i) => tone(f, f * 1.05, .16, 'square', .05, i * .06)); }, dump: () => { noise(.6, 700, .28); tone(320, 40, .6, 'sawtooth', .1); }, coin: () => { tone(1100, 1100, .05, 'square', .02); tone(1500, 1500, .08, 'square', .02, .05); }, smash: n => { noise(.22, 1800); tone(240 + (n || 0) * 70, 60, .18); }, wall: () => { noise(.8, 900, .25); [262, 330, 392, 523, 659].forEach((f, i) => tone(f, f, .22, 'square', .05, .25 + i * .09)); }, roar: k => cry(k, .4, .45), beat: () => { Cries.thud(ac, bus, ac.currentTime, 74, .22, .9); Cries.thud(ac, bus, ac.currentTime + .2, 60, .26, .7); }, creak: () => { Cries.puff(ac, bus, ac.currentTime, .5, [300, 900], .3); tone(90, 140, .5, 'sawtooth', .05); }, snap: () => { Cries.thud(ac, bus, ac.currentTime, 150, .7, 1); Cries.puff(ac, bus, ac.currentTime, .5, [5000, 400], .8); tone(1180, 1120, 1.1, 'triangle', .06); tone(1250, 1190, 1.1, 'triangle', .06); }, rise: () => { Cries.puff(ac, bus, ac.currentTime, 1.9, [200, 4200], .3); tone(60, 420, 1.8, 'sawtooth', .04); } };
const sound = (n, a) => { if (sndOn && ac) try { FX[n]?.(a); } catch {} };
const sndUI = () => { $('#snd').textContent = sndOn ? 'Sound on' : 'Sound off'; $('#snd').setAttribute('aria-pressed', sndOn); }; sndUI();
$('#snd').onclick = () => { sndOn = !sndOn; store.set('snd', sndOn); sndUI(); if (sndOn) { audio(); sound('pet'); } else if (ac) { ac.suspend(); } };
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(t.h); t.h = setTimeout(() => t.classList.remove('on'), 2600); };

/* ---------- speech bubble ---------- */
const bub = $('#bubble'), bt = bub.firstChild; let bh = 0, bw = 0, bhh = 0;
function speak(s, ms) { clearInterval(bub.i); clearTimeout(bh); bub.style.visibility = 'visible'; bt.textContent = s; bub.style.width = bub.style.minHeight = ''; bw = bub.offsetWidth; bhh = bub.offsetHeight; bub.style.width = bw + 1 + 'px'; let n = 0; if (!calm) { bt.textContent = ''; bub.style.minHeight = bhh + 'px'; bub.i = setInterval(() => { n += 2; bt.textContent = s.slice(0, n); if (n >= s.length) { clearInterval(bub.i); } }, 28); } world.say(Math.min(3, s.length * .02)); den.talk = Math.min(4, s.length * .035); bh = setTimeout(() => bub.style.visibility = 'hidden', ms || 2600 + s.length * 45); }
const hero = $('#hero');

/* ---------- world ---------- */
world = World($('#world'), {
  sound,
  bubble(x, y) { if (bub.style.visibility !== 'visible') return; const W = hero.clientWidth, small = W < 720, right = W - 14, top = small ? 196 : 10; if (small) x = 9e3; bub.style.transform = `translate(${Math.round(Math.max(8, Math.min(right - bw, x - bw / 2)))}px,${Math.round(Math.max(top, y - bhh - 6))}px)`; },
  pet() { speak(fill(V().love)); }, smash() { $('#smashed').textContent = world.smashed; }, wall() { if (Math.random() < .5) speak(fill(world.stage === 5 ? 'The gate opens at $150,000. Not before.' : `Not yet. It breaks at ${money(st().hi)}.`)); },
  grew() { store.set('plants', world.plants); }, meter,
  ate(n) {
    const v = V(), line = fill(v.fav.test(n) ? v.favs : v.bad.test(n) ? v.bads : pick(v.eat), n); S.ate++; S.plates.unshift({ n, line, k: st().k }); S.plates.length = Math.min(S.plates.length, 8); store.set('ate', S.ate); store.set('plates', S.plates); plates(); speak(line);
    if (world.frenzy <= 0) { world.full++; if (world.full >= 5) { world.frenzy = 9; world.pop('FRENZY', '#ffffff'); world.shake(8); sound('wall'); } } meter();
  },
  holder(w) { card(w); },
  shh() { speak('Zzz. Zzzzzz.', 1800); toast(`Shh. The ${st().one} is asleep`); }, next() { toast(`The ${STAGES[world.live + 1].one} is asleep. It wakes up at ${money(STAGES[world.live].hi)}`); }
});
world.plants = store.get('plants', {});
function meter() { $('#meter').textContent = '[' + '#'.repeat(Math.min(5, world.full)) + '.'.repeat(Math.max(0, 5 - world.full)) + ']'; $('#mlab').textContent = world.frenzy > 0 ? 'Frenzy. Run through everything' : 'Feed it five to start a frenzy'; }
function plates() { $('#ate').textContent = S.ate; $('#plates').replaceChildren(...(S.plates.length ? S.plates : [{ n: 'Nothing yet', line: 'Throw it something from the mountain.' }]).map(p => { const li = document.createElement('li'), b = document.createElement('b'); b.textContent = p.n; li.append(b, p.line); return li; })); }

/* ---------- theme ---------- */
function theme() {
  const s = st(), r = document.documentElement.style; for (const k in s.css) r.setProperty('--' + k, s.css[k]);
  const v = V(), Lv = liveSt(), here = world.stage === world.live, past = world.stage < world.live, done = S.high >= BURN_AT;
  big($('#h1'), here ? `The ${s.one} is awake` : `The ${s.one} is asleep`); hero.classList.toggle('peek', !here); $$('h2').forEach(h => h.id === 'askh' || big(h, bigs.get(h)?.txt ?? h.textContent, h.id === 'vh' ? 'acc' : ''));
  $('#cond').textContent = cond(s.k); $('#mood').innerHTML = '<span></span>'; $('#mood').firstChild.textContent = here ? v.line : past ? `It already did its part of the climb. The ${Lv.one} is awake further up.` : `Let it sleep. It wakes up when the market cap breaks ${money(s.lo)}.`;
  $('#hitword').textContent = Lv.hit + ' a red candle'; $('#food').placeholder = 'Feed it ' + v.ph; big($('#askh'), `Talk to the ${Lv.one}`); $('#askp').textContent = v.mean;
  $('#back').classList.toggle('here', here); $('#back').textContent = here ? 'Go to the market cap' : `Back to the ${Lv.one}`;
  $('#snacks').innerHTML = v.foods.map(f => `<button type="button" data-f="${f}" title="Throw ${f}" aria-label="Throw ${f}"aria-hidden="false">${f}</button>`).join(''); $$('#snacks button').forEach(b => { b.onclick = () => world.feed(b.dataset.f); });
  $('#chips').innerHTML = ['Who are you?', 'What is the market cap?', 'When do the fees burn?', `What do you think of the ${STAGES[world.live === 5 ? 0 : 5].one}?`, 'Tell me a joke'].map(q => `<button type="button">${q}</button>`).join(''); $$('#chips button').forEach(b => b.onclick = () => ask(b.textContent));
  if (greeted !== Lv.k) { greeted = Lv.k; log.replaceChildren(); say(fill(v.hi[0])); } r.setProperty('--up', s.k === 'swan' ? '#0b7a3a' : '#5dffa0'); r.setProperty('--dn', s.k === 'swan' ? '#c60f2d' : '#ff5a5a'); strength(); herdList(); ticker(); portraits(); den.art = null; numbers(); drawMap(); drawChart();
}
let greeted = '';

/* ---------- block wipe between animals ---------- */
const wc = $('#wipe'), tt = $('#title');
function wipe(i, txt, mid) {
  if (busy) return; busy = world.busy = true; bub.style.visibility = 'hidden'; const c = STAGES[i].css;
  if (calm) { mid(); busy = world.busy = false; return; }
  const g = wc.getContext('2d'), W = wc.width = innerWidth, H = wc.height = innerHeight, q = Math.max(18, Math.round(W / 64)), cells = []; g.font = `700 ${q}px "DejaVu Sans Mono",Menlo,Consolas,monospace`; g.textBaseline = 'top'; wc.style.display = 'block';
  for (let y = 0; y < H; y += q) for (let x = 0; x < W; x += q) cells.push([x, y, (x / W * .5 + (1 - y / H) * .5) * .62 + Math.random() * .38, Math.random() < .14 ? c.acc : Math.random() < .4 ? c.mute : c.bg2, GLYPHS[2 + Math.floor(Math.random() * 12)]]);
  const D = txt ? 520 : 300, hold = txt ? 850 : 40; let t0 = performance.now(), m = false;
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
  if (!calm) { mainEl.style.setProperty('--q', (up ? 5 : 9) + k * (up ? 9 : 17) + 'px'); mainEl.classList.remove('quake'); void mainEl.offsetWidth; mainEl.classList.add('quake'); }
  flash.className = ''; void flash.offsetWidth; flash.className = up ? 'up' : 'down'; clearTimeout(react.t); react.t = setTimeout(() => { if (!busy && world.stage === world.live) speak(pick(up ? V().up : V().down)); }, 1700); if (!up) den.atk = 0; den.hurt = up ? 0 : 1;
}
/* live: 6% within a minute counts as a hard move. Preview: 9%, so the full climb is not one long earthquake */
function feel(v) { const now = Date.now(); if (!S.ref) { S.ref = v; S.refT = now; return; } const d = v / S.ref - 1; if (Math.abs(d) >= (LIVE ? .06 : .09) && now - (S.hitT || 0) > 3200) { S.hitT = now; react(d); } else if (now - S.refT > 60000) { S.ref = v; S.refT = now; } }
const MOOD = n => n < 20 ? 'badly hurt' : n < 40 ? 'hurt' : n < 62 ? 'steady' : n < 82 ? 'strong' : 'unstoppable';
function strength() { const n = Math.round(world.str), k = Math.round(n / 100 * 12); $('#str').innerHTML = `[<b>${'#'.repeat(k)}</b>${'.'.repeat(12 - k)}] <b>${MOOD(n)}</b>`; $('#str').className = n < 40 ? 'low' : ''; }

/* ---------- holders ---------- */
const B58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz', fake = () => Array.from({ length: 44 }, () => B58[Math.floor(Math.random() * 58)]).join('');
S.holders = []; S.count = 0; const SUPPLY = 1e9, kind = w => HERD[liveSt().k][hash(w) % 3], cap1 = t => t.replace(/^./, c => c.toUpperCase());
function setHolders(l, quiet, count) { S.holders = l.filter(h => h.n > 0).sort((a, b) => b.n - a.n); S.count = count || S.holders.length; world.setHolders(S.holders, quiet); herdList(); if (S.card) card(S.card, true); }
function sampleHolders() { const l = []; for (let i = 0; i < 34; i++) l.push({ w: fake(), n: Math.round(36e6 / (i + 1) ** .82 * (.7 + Math.random() * .6)) }); setHolders(l, true); }
/* preview only: a move brings wallets in or scares them off */
function churn(d) { const l = S.holders.map(h => ({ ...h })); if (d > 0) { for (let i = 0; i < 2; i++) l.push({ w: fake(), n: Math.round((2 + Math.random() * 14) * 1e6) }); const h = l[Math.floor(Math.random() * 8)]; if (h) h.n = Math.round(h.n * (1.1 + Math.random() * .3)); } else { for (let i = 0; i < 2 && l.length > 14; i++) l.splice(6 + Math.floor(Math.random() * (l.length - 8)), 1); const h = l[Math.floor(Math.random() * 8)]; if (h) h.n = Math.round(h.n * .7); } setHolders(l); }
function card(w, keep) {
  const c = $('#card'), i = S.holders.findIndex(h => h.w === w); S.card = i < 0 ? null : w; if (i < 0) { c.hidden = true; if (!keep) world.pick(null); return; } const h = S.holders[i]; c.hidden = false; $('#ck').textContent = `${cap1(kind(w))}, holder number ${i + 1}`; $('#cw').textContent = w; $('#cn').textContent = `${Math.round(h.n).toLocaleString('en-US')} WAKE`; $('#cp').textContent = `${(h.n / SUPPLY * 100).toFixed(2)}% of the supply`; const a = $('#cs'); a.hidden = !LIVE; a.href = 'https://solscan.io/account/' + encodeURIComponent(w);
}
$('#cx').onclick = () => card(null);
function herdList() {
  const k = liveSt(), names = HERD[k.k]; $('#herdp').textContent = `Every holder is a small animal in the climber's world. Right now they are ${names[0] === "fish" ? "fish" : names[0] + (names[0] === 'fox' ? 'es' : names[0] === 'calf' ? '' : 's')}, `.replace('calf, ', 'calves, ') + `${names[1] === 'sheep' || names[1] === 'jellyfish' ? names[1] : names[1] === 'snow fox' ? 'snow foxes' : names[1] === 'deer' ? 'deer' : names[1] + 's'} and ${names[2] === 'squid' ? 'squid' : names[2] + 's'}. The bigger the bag, the bigger the animal and the closer it walks.`;
  $('#herdn').textContent = LIVE ? `${S.count.toLocaleString('en-US')} holders` : `${S.count} sample holders. These wallets are made up until the coin is live.`;
  $('#top').replaceChildren(...S.holders.slice(0, 12).map((h, i) => { const li = document.createElement('li'), b = document.createElement('button'), c = document.createElement('canvas'), t = document.createElement('span'), n = document.createElement('b'), p = document.createElement('small'); b.type = 'button'; t.textContent = addr(h.w); n.textContent = tokens(h.n) + ' WAKE'; p.textContent = `${(h.n / SUPPLY * 100).toFixed(2)}%, ${kind(h.w)}`; b.append(c, t, n, p); b.onclick = () => show(h.w); li.append(b); critPic(c, h.w); return li; }));
}
function critPic(cv, w, f = 0) { const q = hash(w), m = mk(CW, CH, g => g.drawImage(critter(HERD[liveSt().k][q % 3], (q >>> 4) % 6, f), 0, 0)); Ascii(cv, { act: m }, { cw: 4, ch: 6, bg: st().css.bg, clear: true }); }
const show = w => { if (world.stage !== world.live) wakeView(); hero.scrollIntoView(); card(w); world.pick(w); };
$('#find').onsubmit = e => { e.preventDefault(); const v = $('#wal').value.trim(), o = $('#found'); o.textContent = ''; if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(v)) { o.textContent = 'That is not a full Solana address. Paste the whole thing, 32 to 44 characters.'; return; } const h = S.holders.find(h => h.w === v); if (h) return show(v); o.textContent = `Not in the herd${LIVE ? '' : ' yet'}. If it held WAKE it would be a ${kind(v)} right now.`; };

/* ---------- market cap ---------- */
const barCells = (n, w = 24) => { const k = Math.floor(n * w); return `[<b>${'#'.repeat(k)}</b>${k < w ? '<i>+</i>' : ''}${'.'.repeat(Math.max(0, w - k - 1))}]`; };
function setCap(v, quiet) {
  S.cap = v; S.high = Math.max(S.high, v); world.setCap(v); if (!LIVE) S.fees = Math.round(S.high * .00042 * 100) / 100;
  const n = Date.now(), last = S.hist.at(-1); if (!LIVE) { if (last && last.n < 6) { last.c = v; last.h = Math.max(last.h, v); last.l = Math.min(last.l, v); last.n++; } else { S.hist.push({ o: last ? last.c : v, c: v, h: v, l: v, n: 1 }); if (S.hist.length > 110) S.hist.shift(); } }
  numbers(); if (!quiet) { feel(v); check(); }
}
/* the price crossed a wall: the climber charges it without being told, one wall at a time */
function check(delay) { clearTimeout(settle); if (!busy && (stageAt(S.cap) !== world.live || S.high >= BURN_AT && !S.burned)) settle = setTimeout(advance, delay || 0); }
function advance() {
  if (busy) return; const to = stageAt(S.cap), up = to > world.live, gate = to === world.live, seenIt = hero.getBoundingClientRect().bottom > 200; if (gate && !(S.high >= BURN_AT && !S.burned)) return;
  if ((up || gate) && seenIt && world.stage !== world.live) return visit(world.live);
  const run = f => { if (!seenIt) return f(); busy = world.busy = true; bub.style.visibility = 'hidden'; world.charge(() => { busy = world.busy = false; f(); }); };
  if (gate) return run(() => { S.burned = world.gate = true; wipe(5, '$150,000. The gate opens', () => theme()); });
  const i = up && seenIt ? world.live + 1 : to, last = i === to, s = STAGES[i], full = up && last;
  const next = () => (full ? takeover : wipe)(i, up ? `The ${s.one} is awake` : `Slipped. The ${s.one} is awake again`, () => { world.live = i; S.ref = S.cap; S.hitT = Date.now(); world.setCap(S.cap); world.show(i); world.setHolders(S.holders, true); theme(); rail(); if (!full) cry(s.k, last ? 1 : .6, .7); if (last) setTimeout(() => speak(fill(pick(VOICE[s.k].hi))), full ? CRY[s.k] * 1000 + 900 : 1700); });
  up ? run(next) : next();
}
function numbers() {
  const g = goalOf(S.cap), s = liveSt(), lo = s.lo, f = Math.max(0, Math.min(1, (S.cap - lo) / (g - lo))), done = S.high >= BURN_AT, nx = STAGES[stageAt(S.cap) + 1];
  big($('#cap'), LIVE && !S.cap ? S.wait ? 'Soon' : 'Loading' : money(S.cap), 'acc'); $('#simv').textContent = money(S.cap); if (document.activeElement !== $('#sim') || auto) $('#sim').value = S.cap;
  $('#capl').textContent = LIVE ? 'Market cap' : 'Preview market cap';
  $('#bar').innerHTML = barCells(f); $('#bar').setAttribute('aria-label', Math.round(f * 100) + ' percent of the way to ' + money(g));
  $('#goal').innerHTML = '<span></span>'; $('#goal').firstChild.textContent = S.wait && !S.cap ? 'Waiting for WAKE on pump.fun. This page picks it up by itself.' : done ? 'The burn gate is open.' : nx ? `Break ${money(g)} to wake the ${nx.one}.` : 'Break $150,000 for the full buyback and burn.';
  $('#next').textContent = done ? 'All six made it. The vault opens.' : `${money(g - S.cap)} to the next wall. ${world.live} of 6 animals have made it through.`;
  big($('#fees'), S.fees == null ? 'Not posted yet' : S.fees.toFixed(2), 'acc'); $('#feel').textContent = S.fees == null ? '' : 'SOL in fees generated so far' + (LIVE ? S.sol ? `, about ${money(S.fees * S.sol)}` : '' : ' (preview)');
  $('#lock').innerHTML = barCells(Math.min(1, S.high / BURN_AT)); $('#lock').setAttribute('aria-label', Math.min(100, Math.round(S.high / BURN_AT * 100)) + ' percent of the way to the burn');
  $('#vp').textContent = done ? (CONFIG.burnTx ? 'The fees bought back WAKE and burned it. The transaction is on Solscan.' : LIVE ? 'The gate is open. The burn transaction will be posted here.' : 'This is what $150,000 looks like. All the fees buy back WAKE and burn it.') : 'Every trade pays a creator fee and it waits in here. The bull takes over at $100,000. At $150,000 all of it buys back WAKE and burns it.';
  $('#stats').innerHTML = [['Market cap', money(S.cap)], ['Highest so far', money(S.high)], ['Animals through', `${world.live} of 6`], ['Left until the burn', money(Math.max(0, BURN_AT - S.high))]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $$('#rail button').forEach((b, i) => { const q = STAGES[i], F = i < 6 ? (S.cap - q.lo) / ((q.top || q.hi) - q.lo) : S.high / BURN_AT; b.style.setProperty('--f', Math.max(0, Math.min(1, F))); b.classList.toggle('live', i === world.live); b.classList.toggle('seen', i === world.stage && i !== world.live); });
  $$('#six li').forEach((b, i) => { b.classList.toggle('live', i === world.live); const a = b.querySelector('.aw'); if (a) a.textContent = i === world.live ? 'Awake and climbing' : i < world.live ? 'Back asleep' : `Asleep until ${short(STAGES[i].lo)}`; });
}
let tickT = 0; function ticker() { const s = liveSt(), g = goalOf(S.cap), a = [['Climbing now', s.name], ['Market cap', money(S.cap)], ['Next wall', money(g)], ['Strength', MOOD(world.str)], ['Holders', S.count.toLocaleString('en-US')], ['Fees waiting', S.fees == null ? 'not posted yet' : S.fees.toFixed(2) + ' SOL'], ['Highest so far', money(S.high)]], h = a.map(([k, v]) => `<span>${k} <b>${v}</b></span>`).join(''); $('#tick div').innerHTML = h + h; }

/* ---------- rail + six meanings ---------- */
const rimOf = k => k === 'swan' && st().k !== 'swan' ? '#c9b8f0' : STAGES.find(s => s.k === k).rim;
const psp = makeSprite(), pm = mk(BW, 147, () => {});
function portrait(cv, k, cw, t = 1) { const up = k === liveSt().k, g = pm.getContext('2d'); paint(psp, k, up ? { t, ph: t * 5, go: k === 'swan' ? 0 : .8, blink: t % 4 < .12 } : { t: t + k.length, sleep: 1 }, { rim: up ? rimOf(k) : blend(rimOf(k), st().css.bg, .45), dim: up ? '' : st().css.bg }); g.clearRect(0, 0, BW, 147); g.drawImage(psp.c, 0, -24); const o = Ascii(cv, { act: pm }, { cw, ch: cw * 1.42, bg: st().css.bg, t, clear: true }); if (!up) for (let i = 0; i < 3; i++) { const q = (t * .45 + i / 3) % 1; text(o, 'Z', cv.width * (.66 + q * .16 + Math.sin(q * 6 + i) * .02), cv.height * (.5 - q * .44), st().css.mute, Math.max(1, Math.round((1 + q * 2.4) * cv.width / 370))); } }
function rail() {
  $('#rail').innerHTML = STAGES.map((s, i) => `<li><button type="button" aria-label="Look at the ${s.one}, ${short(s.lo)} to ${short(s.hi)}"><b>${s.name === 'Black swan' ? 'Swan' : s.name}<i class="zz">zz</i></b><span>${s.lo ? short(s.lo) : '$0'} to ${short(s.hi)}</span></button></li>`).join('') + '<li><button type="button" class="fire"><b>Burn</b><span>$150K</span></button></li>';
  $$('#rail button').forEach((b, i) => { b.onclick = () => i < 6 ? visit(i) : $('#vault').scrollIntoView(); }); numbers();
}
$('#six').innerHTML = STAGES.map(s => `<li><canvas></canvas><h3>${s.name}</h3><p class="r">${s.lo ? short(s.lo) : '$0'} to ${short(s.hi)}</p><p class="aw"></p><p class="cond">${cond(s.k)}</p><p>${VOICE[s.k].mean.slice(cond(s.k).length + 2)}</p></li>`).join('') + '<li class="end"><h3>Burn</h3><p class="r">$150K</p><p class="cond">Full buyback</p><p>All fees buy back WAKE and burn it.</p></li>';
const portraits = t => $$('#six canvas').forEach((c, i) => portrait(c, STAGES[i].k, 3, t));

/* ---------- den: the animal up close ---------- */
const den = { talk: 0, t: 0, look: 0, mouth: 0, atk: 0, art: null, hearts: [] }, dc = $('#den'), DL = [0, 1, 2].map(() => mk(4, 4, () => {}).getContext('2d')), dsp = makeSprite(); let dptr = null;
function drawDen(dt) {
  const b = dc.parentElement.getBoundingClientRect(), q = b.width < 500 ? 1.5 : 3, qy = q, W = Math.ceil(b.width / q / 2) * 2, H = Math.ceil(b.height / qy / 3) * 3, s = liveSt(); let dg = DL[0]; if (dg.canvas.width !== W || dg.canvas.height !== H) { for (const l of DL) { l.canvas.width = W; l.canvas.height = H; } dc.style.width = W * q + 'px'; dc.style.height = H * qy + 'px'; den.art = null; } for (const l of DL) l.clearRect(0, 0, W, H);
  if (!den.art) den.art = { sky: skyArt(s, W, H), far: farArt(s, 91), g: groundArt(s) }; den.t += dt; den.talk = Math.max(0, den.talk - dt); den.atk = Math.max(0, den.atk - dt * 1.4);
  const lk = dptr ? Math.max(-1, Math.min(1, (dptr.y / b.height - .5) * 2.4)) : Math.sin(den.t * .7) * .3; den.look += (lk - den.look) * .1; den.mouth += ((den.talk > 0 ? .2 + .5 * Math.abs(Math.sin(den.t * 12)) : den.atk > .1 ? 1 : 0) - den.mouth) * .35;
  const gy = Math.round(H * .8 / 3) * 3, swim = SWIM[s.k] ? 14 + Math.sin(den.t * 1.7) * 4 : 0, dir = dptr && dptr.x < b.width * .3 ? -1 : 1; dg.drawImage(den.art.sky, 0, 0); dg.drawImage(den.art.far, -120 - den.look * 6 | 0, gy - 170);
  for (let i = 0; i < 26; i++) { const x = (i * 53 + den.t * (4 + i % 5) * 2) % W, y = (i * 37 + den.t * (SWIM[s.k] ? -9 : 9) * (1 + i % 3) + 9e4) % H; dg.fillStyle = i % 3 ? s.css.ink : s.css.acc; dg.globalAlpha = .6; dg.fillRect(x | 0, y | 0, 1 + i % 2, 1 + i % 2); } dg.globalAlpha = 1; dg = DL[1];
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
  const other = STAGES.find(o => o.k !== s.k && l.includes(o.k === 'swan' ? 'swan' : o.k)); if (other && !t(/market|when|wen|become|takes/)) return v.on[other.k];
  if (t(/\b(contract|address|ca)\b/)) return CONFIG.ca ? `It is printed at the bottom of this page. It starts ${CONFIG.ca.slice(0, 4)} and ends ${CONFIG.ca.slice(-4)}. Match every letter.${LIVE ? '' : ' The coin itself is not out yet.'}` : 'It is not out yet. When it is, it will be on this page first.';
  if (t(/should i|good (buy|invest)|financial|worth buying|how much.*(buy|put)|will it (go|pump|moon)|price predict/)) return pick(['I climb. I do not tell anyone to buy. That one is yours.', 'No animal on this mountain gives financial advice. We bite, we do not advise.']);
  if (t(/how.*(buy|get)|where.*buy|\bbuy\b/)) return (LIVE ? '' : 'It is not out yet. When it is: ') + 'On pump.fun. The button on this page goes there. Check that the address matches first.';
  if (t(/holder|herd|wallet|who.*hold|small animals|biggest bag/)) { const h = S.holders[0]; return h ? `${S.count} of them down here with me. The biggest is a ${kind(h.w)}, ${addr(h.w)}, with ${tokens(h.n)} WAKE.` : 'Nobody down here yet. Quiet.'; }
  if (t(/\b(mean|represent|stand for|stands for|purpose|symbol)|market condition|what.*(project|coin|site).*about|why.*animals/)) return `Every animal here is a kind of market. I am this one: ${cond(liveSt().k).toLowerCase()}. The higher the climb, the better the market, all the way to the bull.`;
  if (t(/hurt|strength|strong|health|pain|how (are|do) you (feel|doing)|you ok/)) return `I am ${MOOD(world.str)}. Dumps hurt me and pumps feed me. ${pick(world.str < 45 ? v.down : v.up)}`;
  if (t(/fee|burn|vault|inject/)) return `${feeText()} ${S.fees == null ? 'are' : 'is'} waiting in the vault. At $150,000 all of it buys back WAKE and burns it. ${money(Math.max(0, BURN_AT - S.high))} to go.`;
  if (t(/rug|scam|safe|trust|legit|honeypot/)) return fill(v.rug);
  if (t(/market ?cap|mcap|\bmc\b|price|chart|how (high|far)|where are (we|you)/)) return fill(v.price);
  if (t(/what('s| is)? next|next (animal|stage|level)|takes? over|wall|resistance|milestone|goal/)) return nx ? `${money(nx.lo)} breaks and the ${nx.one} takes over. That is ${money(nx.lo - S.cap)} away.` : fill('No animal after me. Only the burn gate at $150,000.');
  if (t(/\b(wen|when)\b/)) return pick(['When the wall breaks. Not a minute before and nobody knows the minute.', fill('When {left} more gets climbed.')]);
  if (t(/who are you|what are you|your name|about you|explain/)) return fill(v.who); if (t(/how (does|do) (this|it|the)|rules|what do i do/)) return 'The market cap decides which animal climbs. Break a wall and the next one wakes up. Pumps make me stronger, dumps hurt me, and the small animals are holders. Walk me with the arrow keys, and throw me food.';
  if (t(/joke|funny|laugh/)) return v.joke; if (t(/scared|fear|afraid|down bad|sad|lost|panic|rekt/)) return v.scared; if (t(/love|cute|good (boy|girl|bear|wolf)|beautiful|handsome|pet you|best/)) return v.love;
  if (t(/ate|eat|hungry|food|fed/)) return S.plates.length ? `Last thing down was ${S.plates[0].n}. ${S.ate} things so far. I prefer ${v.foods[0]}.` : `Nothing yet. I like ${v.foods[0]}.`;
  if (t(/\b(hi|hey|hello|yo|gm|sup|hola|gn|morning)\b/)) return fill(pick(v.hi)); if (t(/smash|candle/)) return `${world.smashed} red candles down so far. They grow back. So do I.`; if (t(/moon|lambo|pump it|send it|lfg/)) return fill('The moon is not on this mountain. {goal} is.');
  if (t(/thank/)) return 'Pay me in ' + v.foods[0] + '.'; if (t(/are you (real|ai|a bot|human)/)) return 'I am a scripted animal made of pixels. The numbers I read are ' + (LIVE ? 'real.' : 'pretend until the coin is live.');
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
    const mg = ML[on || hot ? 1 : 0]; mg.globalAlpha = 1; mg.fillStyle = on || hot ? mapCol[i][0] : mapCol[i][1]; mg.fillRect(x, y, 5, H); mg.fillStyle = on || hot ? mapCol[i][2] : mapCol[i][1]; mg.fillRect(x, y, 5, 3); mg.fillRect(x + 2, y - 5 - Math.abs(Math.sin(x * 3.1)) * 7, 1, 7 + Math.abs(Math.sin(x * 3.1)) * 7); }
  const mo = Ascii(mc, { back: ML[0].canvas, act: ML[1].canvas }, { cw: q * 2, ch: qy * 3, bg: c.bg, t: performance.now() / 1000, clear: true }), u = mc.width / W / q, X = v => v * mc.width / W, Y = v => v * mc.height / H;
  for (let i = 1; i < 7; i++) { const x = Math.round(i < 6 ? i * w : W * .955), y = Math.round(ridge(x, W, H)), v = i < 6 ? STAGES[i].lo : BURN_AT, on = S.high >= v; mo.fillStyle = on ? c.acc : c.mute; for (let j = 0; j < 8; j++) mo.fillRect(X(x), Y(y - 30 + j * 4), 3 * u, Y(2.4)); text(mo, short(v), Math.min(X(x) + 34 * u, mc.width - 34 * u), Math.max(5 * u, Y(y - 29)), on ? c.acc : c.ink, Math.max(1, Math.round((b.width < 720 ? 2 : 3) * u)), c.bg); }
  const px = Math.round(at) * q, py = ridge(at, W, H) * qy, mw = mini.offsetWidth; mini.style.left = Math.max(-20, Math.min(b.width - mw + 10, px - mw / 2)) + 'px'; mini.style.top = py - mini.offsetHeight * .84 + 'px'; mc.q = q;
}
const mapCol = [['#e0482a', '#5a1a14', '#ffb08a'], ['#8d80ad', '#3a3350', '#d8d0ee'], ['#5f8cf0', '#1c2f66', '#ffffff'], ['#1fa7a2', '#0b4a4c', '#ffd9a0'], ['#5468ff', '#1c257a', '#7dffd6'], ['#f0a01c', '#5c3608', '#4be07a']];
mc.onpointermove = e => { const b = mc.getBoundingClientRect(), x = e.clientX - b.left; hoverX = x / mc.q; const cap = Math.min(BURN_AT, xToCap(hoverX, mc.W)), i = stageAt(cap), t = $('#tip'); t.textContent = `${money(Math.round(cap / 100) * 100)}, ${STAGES[i].ground}`; t.style.visibility = 'visible'; t.style.left = Math.min(b.width - t.offsetWidth - 8, x + 14) + 'px'; t.style.top = Math.max(4, e.clientY - b.top - 44) + 'px'; drawMap(); };
mc.onpointerleave = () => { hoverX = null; $('#tip').style.visibility = 'hidden'; drawMap(); }; mc.onclick = e => { const i = Math.min(5, Math.floor((e.clientX - mc.getBoundingClientRect().left) / mc.q / colW(mc.W))); hero.scrollIntoView(); visit(i); };

/* ---------- history chart ---------- */
const hc = $('#chart');
const CL = [0, 1].map(() => mk(4, 4, () => {}).getContext('2d'));
function drawChart() {
  const w0 = hc.parentElement.clientWidth, cw = 5, ch = 7; if (!w0) return; const W = Math.floor(w0 / cw) * 2, H = 46 * 3, c = st().css, L = S.hist; for (const l of CL) { l.canvas.width = W; l.canvas.height = H; } hc.style.width = W / 2 * cw + 'px'; hc.style.height = 46 * ch + 'px';
  const mx = Math.max(12000, ...L.map(k => k.h)) * 1.12, R = 26, y = v => H - 3 - v / mx * (H - 9), n = Math.max(44, L.length), w = (W - R) / n, lines = [...STAGES.slice(1).map(s => s.lo), BURN_AT].filter(v => v < mx);
  for (const v of lines) { CL[0].fillStyle = c.mute; for (let x = 0; x < W - R; x += 6) CL[0].fillRect(x, Math.round(y(v) / 3) * 3, 3, 3); }
  L.forEach((k, i) => { const x = Math.round(i * w / 2) * 2, up = k.c >= k.o, g = CL[1], z = Math.max(2, Math.floor(w * .8 / 2) * 2); g.fillStyle = up ? '#19b356' : '#e32b35'; g.fillRect(x + z / 2 - 1, y(k.h), 2, Math.max(1, y(k.l) - y(k.h))); g.fillRect(x, y(Math.max(k.o, k.c)), z, Math.max(3, Math.abs(y(k.o) - y(k.c)))); });
  const g = Ascii(hc, { back: CL[0].canvas, act: CL[1].canvas }, { cw, ch, bg: c.bg, clear: true }), u = hc.width / (W / 2 * cw); for (const v of lines) text(g, short(v), hc.width - 24 * u, Math.round(y(v) / 3) * ch * u - 2 * u, c.ink, Math.max(1, Math.round(2 * u)));
  if (L.length < 2) { g.fillStyle = c.mute; g.font = 14 * u + 'px monospace'; g.fillText('The first candles show up here once trading starts.', 0, 30 * u); }
}

/* ---------- vault of coins you can shove around ---------- */
const cc = $('#coins'), VL = [0, 1].map(() => mk(4, 4, () => {}).getContext('2d')), cg = VL[1]; let coins = [], cp = null, cq = 3, cqy = 3, fire = [], ct = 0;
function vaultStep(dt) {
  const b = cc.parentElement.getBoundingClientRect(); cq = b.width < 720 ? 2.5 : 3.5; cqy = b.width < 720 ? 7 / 3 : 10 / 3; const W = Math.ceil(b.width / cq / 2) * 2, H = Math.ceil(b.height / cqy / 3) * 3, s = st(), R = 6; if (cg.canvas.width !== W || cg.canvas.height !== H) { cg.canvas.width = W; cg.canvas.height = H; cc.style.width = W * cq + 'px'; cc.style.height = H * cqy + 'px'; } ct += dt;
  const want = S.burned && !LIVE ? 0 : Math.min(230, Math.round(26 + (S.fees || 0) * 2.6)); if (coins.length < want && Math.random() < .5) { coins.push({ x: W * (.62 + Math.random() * .34), y: -10, vx: (Math.random() - .5) * 30, vy: 20, r: R, s: Math.random() * 6 }); if (Math.random() < .3) sound('coin'); } if (coins.length > want && !S.burned) coins.length = want;
  if (S.burned && !LIVE && coins.length && Math.random() < .7) { const k = coins.shift(); for (let i = 0; i < 9; i++) fire.push({ x: k.x, y: k.y, vx: (Math.random() - .5) * 50, vy: -60 - Math.random() * 90, l: 1 }); }
  if (S.burned && !LIVE) for (let i = 0; i < 4; i++) fire.push({ x: Math.random() * W, y: H, vx: (Math.random() - .5) * 10, vy: -40 - Math.random() * 90, l: .7 + Math.random() * .5 });
  for (const k of coins) { k.vy += 300 * dt; if (cp) { const dx = k.x - cp.x, dy = k.y - cp.y, d = Math.hypot(dx, dy) || 1; if (d < 34) { k.vx += dx / d * (34 - d) * 26 * dt * 3 + cp.vx * .2; k.vy += dy / d * (34 - d) * 26 * dt * 3 + cp.vy * .2; } } k.vx *= .985; k.x += k.vx * dt; k.y += k.vy * dt; }
  for (let z = 0; z < 3; z++) { for (let i = 0; i < coins.length; i++) for (let j = i + 1; j < coins.length; j++) { const a = coins[i], o = coins[j], dx = o.x - a.x; if (dx > 12 || dx < -12) continue; const dy = o.y - a.y, d2 = dx * dx + dy * dy; if (d2 < 144 && d2 > 0) { const d = Math.sqrt(d2), p = (12 - d) / d * .5; a.x -= dx * p; a.y -= dy * p; o.x += dx * p; o.y += dy * p; const rv = (o.vx - a.vx) * dx / d + (o.vy - a.vy) * dy / d; if (rv < 0) { const f = rv * .55; a.vx += f * dx / d; a.vy += f * dy / d; o.vx -= f * dx / d; o.vy -= f * dy / d; } } }
    for (const k of coins) { if (k.y > H - R - 5) { k.y = H - R - 5; k.vy *= -.25; k.vx *= .9; } if (k.x < R) { k.x = R; k.vx *= -.4; } if (k.x > W - R) { k.x = W - R; k.vx *= -.4; } } }
  cg.clearRect(0, 0, W, H); const bx = (c, x, y, w, h) => { cg.fillStyle = c; cg.fillRect(Math.round(x), Math.round(y), w, h); };
  for (let x = 0; x < W; x += 9) bx(s.rock[1], x, H - 5, 8, 5); const [A, B, L] = ['#ffc21a', '#6b3a00', '#fff6c8'];
  for (const k of coins) { const x = Math.round(k.x), y = Math.round(k.y); bx(B, x - 4, y - 6, 8, 12); bx(B, x - 6, y - 4, 12, 8); bx(B, x - 5, y - 5, 10, 10); bx(A, x - 4, y - 5, 8, 10); bx(A, x - 5, y - 4, 10, 8); bx(L, x - 3, y - 4, 4, 1); bx(L, x - 4, y - 3, 1, 4); bx(B, x - 1, y - 2, 2, 5); }
  fire = fire.filter(f => (f.l -= dt * 1.1) > 0); for (const f of fire) { f.x += f.vx * dt; f.y += f.vy * dt; const z = Math.ceil(f.l * 7); bx(f.l > .8 ? '#fff0a0' : f.l > .5 ? '#ffb01a' : f.l > .25 ? '#ff5a2d' : '#8f1c1e', f.x - z / 2, f.y - z / 2, z, z); }
  Ascii(cc, { act: cg.canvas }, { cw: cq * 2, ch: cqy * 3, bg: s.css.bg, t: ct, clear: true });
}
cc.parentElement.onpointermove = e => { const b = cc.getBoundingClientRect(), x = (e.clientX - b.left) / cq, y = (e.clientY - b.top) / cqy; cp = { x, y, vx: cp ? (x - cp.x) * 3 : 0, vy: cp ? (y - cp.y) * 3 : 0 }; }; cc.parentElement.onpointerleave = () => cp = null;
$('#lever').onclick = () => { const done = S.high >= BURN_AT; $('#leverp').textContent = done ? 'It is open.' : `Locked. ${money(BURN_AT - S.high)} to go.`; const v = $('.vt'); v.classList.remove('shk'); void v.offsetWidth; v.classList.add('shk'); coins.forEach(k => { k.vy -= 90 + Math.random() * 160; k.vx += (Math.random() - .5) * 120; }); sound('smash', 0); };

/* ---------- one awake, five asleep, by the contract address ---------- */
const mh = $('#march'), hm = mk(4, 4, () => {}).getContext('2d'), hg = mk(4, 4, () => {}).getContext('2d'), msA = makeSprite(), msB = makeSprite(); let mhx = null, half = 0, wk = { x: 200, d: 1, atk: 0 };
mh.onpointermove = e => { mhx = (e.clientX - mh.getBoundingClientRect().left) / (mh.q || 2); }; mh.onpointerleave = () => mhx = null; mh.onclick = () => { wk.atk = 1; sound('roar', liveSt().k); };
function march(dt, n) {
  half += dt; if (half < .03) return; const d = Math.min(.1, half); half = 0; const b = mh.parentElement.getBoundingClientRect(), small = b.width < 720, q = mh.q = small ? 1.5 : 2, W = Math.ceil(innerWidth / q / 2) * 2, H = Math.floor((small ? 210 : 294) / q / 3) * 3; for (const g of [hg, hm]) { if (g.canvas.width !== W || g.canvas.height !== H) { g.canvas.width = W; g.canvas.height = H; } g.clearRect(0, 0, W, H); g.imageSmoothingEnabled = false; } mh.style.width = W * q + 'px'; mh.style.height = H * q + 'px';
  const span = Math.max(W, 820), t = n / 1000, c = st().css, L = liveSt(), gr = st().rock, z = .62, cx = Math.round(Math.max(0, Math.min(span - W, wk.x - W / 2)) / 2) * 2;
  const want = mhx != null ? mhx + cx : null; if (want != null && Math.abs(want - wk.x) > 14) wk.d = Math.sign(want - wk.x); else if (wk.x > span - 120) wk.d = -1; else if (wk.x < 120) wk.d = 1; const go = want != null && Math.abs(want - wk.x) <= 14 ? 0 : 1; wk.x += wk.d * 46 * d * go; wk.atk = Math.max(0, wk.atk - d);
  hm.fillStyle = gr[0]; hm.fillRect(0, H - 15, W, 3); hm.fillStyle = gr[1]; hm.fillRect(0, H - 12, W, 12); const zs = [];
  STAGES.filter(s => s !== L).forEach((s, i) => { const x = span * (i + .5) / 5 - cx; if (x < -90 || x > W + 90) return; paint(msB, s.k, { t: t + i * 2, sleep: 1 }, { dim: c.bg, rim: blend(rimOf(s.k), c.bg, .45) }); hg.drawImage(msB.c, Math.round(x - OX * z), Math.round(H - 14 - OY * z), BW * z, BH * z); for (let j = 0; j < 3; j++) { const u = (t * .4 + j / 3 + i * .17) % 1; zs.push([x + 30 + u * 22, H - 58 - u * 46, u]); } });
  const sw = SWIM[L.k]; paint(msA, L.k, { t, ph: t * 6, go: L.k === 'swan' ? 0 : go * .9, atk: Math.sin(wk.atk * Math.PI), mouth: wk.atk > .2 ? 1 : 0, blink: t % 4 < .12, flap: L.k === 'swan' && wk.atk > 0 ? .5 + .5 * Math.sin(t * 13) : 0 }, { rim: rimOf(L.k) }); hg.save(); hg.translate(Math.round((wk.x - cx) / 2) * 2, H - 6); hg.scale(wk.d, 1); hg.drawImage(msA.c, -OX, -OY - (sw ? 8 + Math.round(Math.sin(t * 2) * 3) : 0)); hg.restore();
  const o = Ascii(mh, { mid: hm.canvas, act: hg.canvas }, { cw: q * 2, ch: q * 3, bg: c.bg, t, clear: true }), k = mh.width / W; for (const [x, y, u] of zs) text(o, 'Z', x * k, y * k, c.mute, Math.max(1, Math.round((1 + u * 1.8) * k / 1.6)));
}

/* ---------- the wake-up ----------
   The old climber is torn into characters and dragged through a tunnel. Then black, a heartbeat, and one closed eye
   filling the screen. It cracks, shuts, snaps open, looks at you. The view flies out of the eye and the animal roars. */
const SHOUT = { bear: 'RAAAAAWR', swan: 'SKREEEEE', wolf: 'AWOOOOOO', shark: 'GRAAAAAH', whale: 'MMMOOOOO', bull: 'MROOOOAR' };
function takeover(i, _, mid) {
  if (busy) return; busy = world.busy = true; bub.style.visibility = 'hidden'; if (calm) { mid(); busy = world.busy = false; cry(STAGES[i].k); return; }
  const A = liveSt(), B = STAGES[i], small = innerWidth < 720, q = small ? 2 : innerWidth > 2000 ? 4.5 : 3.5, qy = q * (small ? 1 : 20 / 21), W = Math.ceil(innerWidth / q / 2) * 2, H = Math.ceil(innerHeight / qy / 3) * 3, cx = W / 2, cy = Math.round(H * .56), R = Math.hypot(W, H) / 2, k = Math.min(1.35, W * (small ? .84 : .96) / BW, H * .8 / BH), sq = makeSprite(), ink = '#040205';
  const bk = mk(W, H, () => {}).getContext('2d'), ac0 = mk(W, H, () => {}).getContext('2d'); bk.imageSmoothingEnabled = ac0.imageSmoothingEnabled = false;
  const put = (g, kind, pose, z = 1, dx = 0, dy = 0, o = {}) => { paint(sq, kind, pose, { rim: rimOf(kind), ...o }); g.drawImage(sq.c, Math.round(cx - OX * k * z + dx), Math.round(cy + 58 * k - OY * k * z + dy), BW * k * z, BH * k * z); };
  const shot = mk(W, H, () => {}).getContext('2d', { willReadFrequently: true }); shot.imageSmoothingEnabled = false; put(shot, A.k, { t: 1, atk: 1, mouth: 1, flap: 1 }); const px0 = shot.getImageData(0, 0, W, H).data, a = [];
  for (let y = 1; y < H; y += 3) for (let x = 0; x < W; x += 2) { const n = (y * W + x) * 4; if (px0[n + 3] > 99) a.push([x, y, `rgb(${px0[n]},${px0[n + 1]},${px0[n + 2]})`]); }
  const eye = o => drawEye(B.k, W / 2, H / 3, { open: 0, pupil: .5, lx: 0, ly: 0, zoom: 1, glow: 0, lit: .5, ...o }), shut = eye({}).getContext('2d').getImageData(0, 0, W / 2, H / 3).data;
  const P2 = Array.from({ length: Math.max(a.length, 2200) }, (_, j) => { const s = a[j % a.length], ex = Math.floor(Math.random() * W / 2), ey = Math.floor(Math.random() * H / 3), n = (ey * (W / 2) + ex) * 4, dx = s[0] - cx, dy = s[1] - cy; return { s, e: [ex * 2, ey * 3, `rgb(${shut[n]},${shut[n + 1]},${shut[n + 2]})`], r: Math.hypot(dx, dy), a: Math.atan2(dy, dx), R: 24 + Math.random() ** .7 * R * .95, w: 3 + Math.random() * 7, d: Math.random() * .18 }; });
  const E = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }, band = (t, x, y) => Math.max(0, Math.min(1, (t - x) / (y - x))), L = CRY[B.k], T = { boom: .3, spin: 1.65, form: 2.35, crack: 4.05, close: 4.65, snap: 5.05, out: 6.45, roar: 6.85 }; T.open = T.roar + L; T.end = T.open + .9;
  const mAt = mouthAt[B.k], eAt = EYE[B.k].at; wc.style.display = 'block'; wc.style.pointerEvents = 'auto'; world.active(false); if (B.lo) sound('wall'); sound('rise'); let t0 = performance.now(), did = 0; const done = {}, once = (n, f) => { if (!done[n]) { done[n] = 1; f(); } }, skip = () => { const t = (performance.now() - t0) / 1000; if (t < T.out) t0 -= (T.out - t) * 1000; }; wc.onclick = skip;
  (function f(now) {
    const t = (now - t0) / 1000, inEye = t > T.form && t < T.out + .4, bg = t < 1.1 ? A.css.bg : t < T.out + .15 ? blend(A.css.bg, ink, E(band(t, 1.1, 1.9))) : blend(ink, B.css.bg, E(band(t, T.out + .15, T.roar + .15))), acc = blend(A.css.acc, B.css.acc, E(band(t, .8, 1.8)));
    const cryE = t > T.roar && t < T.open + .3 ? Math.sin(Math.min(1, (t - T.roar + .25) / (L * .5)) * Math.PI / 2) * (1 - E(band(t, T.roar + L * .55, T.open + .3))) : 0, amp = t < T.boom ? 12 : t < T.spin ? 3 : t > T.snap && t < T.snap + .5 ? 24 * (1 - band(t, T.snap, T.snap + .5)) : cryE * 34;
    /* the whole picture shakes, not just the drawing */
    wc.style.transform = amp > .4 ? `translate(${(Math.random() - .5) * amp * 1.5}px,${(Math.random() - .5) * amp * 1.5}px) rotate(${(Math.random() - .5) * amp * .06}deg) scale(${1.05 + cryE * .03})` : 'none';
    bk.clearRect(0, 0, W, H); ac0.clearRect(0, 0, W, H); bk.fillStyle = bg; bk.fillRect(0, 0, W, H);
    if (t < T.form + .3 || t > T.out) { const N = 20, past = t > T.out, u0 = past ? 1.8 : 1; tun += u0 * .022; const tw = t * 1.4; for (let j = 0; j < N; j++) { const u = ((j / N + tun) % 1), rr = u * u * R * 1.15 + 3, m = Math.min(130, 16 + rr * .6), sz = 2 + Math.round(u * 3) * 2; bk.fillStyle = blend(bg, j % 3 === 0 ? acc : j % 3 === 1 ? (past ? B : A).css.ink : B.css.acc, past ? .75 : .8 * (1 - band(t, T.spin, T.form + .3))); for (let h = 0; h < m; h++) { const an = h / m * 6.283 + tw * (j % 2 ? 1 : -1) * (1.2 - u); bk.fillRect(Math.round((cx + Math.cos(an) * rr) / 2) * 2, Math.round((cy + Math.sin(an) * rr * .8) / 3) * 3, sz, 3 * Math.ceil(sz / 4)); } } }
    if (t < T.boom) put(ac0, A.k, { t: now / 1000, atk: 1, mouth: 1, flap: 1 }, 1 + t * .5, 0, 0, t < .1 ? { flat: A.css.ink } : {});
    else if (t < T.form + .35) { if (t > T.form - .3) ac0.drawImage(eye({ show: band(t, T.form - .3, T.form + .35), lit: .42 }), 0, 0, W, H); if (t < T.form) { const v = band(t, T.boom, T.spin), w = band(t, T.spin, T.form); for (const p of P2) { const e = 1 - (1 - Math.min(1, v * 1.5)) ** 3, r = p.r + (p.R - p.r) * e, an = p.a + p.w * v * v * 1.6 + w * 1.5, g = E(band(w, p.d, .82 + p.d)), x = cx + Math.cos(an) * r, y = cy + Math.sin(an) * r * .8; ac0.fillStyle = g > .5 ? p.e[2] : p.s[2]; ac0.fillRect(Math.round((x + (p.e[0] - x) * g) / 2) * 2, Math.round((y + (p.e[1] - y) * g - 1) / 3) * 3, 2, 3); } } }
    else if (t < T.out + .32) {
      /* the eye */
      const c1 = t - T.crack, s1 = t - T.snap, beat = Math.max(0, 1 - ((t - T.form - .3) % .85) / .3), tw = t < T.crack && ((t > 3.1 && t < 3.2) || (t > 3.62 && t < 3.76)) ? .035 : 0; let open = tw, glow = 0, pupil = .62, lx = 0, ly = 0, zoom = 1 + band(t, T.form, T.crack) * .12, lit = .42 + beat * .12;
      if (c1 > 0 && s1 < 0) { open = .2 * E(c1 / .38) * (1 - E(band(t, T.close - .06, T.close + .1))); glow = .9; lx = Math.sin(c1 * 7) * .12; ly = .12; }
      if (s1 >= 0) { open = 1.02 + Math.sin(s1 * 9) * .05 * Math.exp(-s1 * 4); const bl = band(s1, .92, .99) * (1 - band(s1, 1, 1.08)); open *= 1 - bl; open = Math.min(1.06, open * Math.min(1, s1 / .07)); glow = 1; lit = .95; pupil = s1 < .1 ? 1.02 : .3 + .72 * Math.exp(-(s1 - .1) * 5); lx = s1 > .32 && s1 < .55 ? -.24 : s1 > .55 && s1 < .82 ? .24 : 0; zoom = 1.12 + .16 * Math.exp(-s1 * 7) + s1 * .05; }
      if (t > T.out) { const v = band(t, T.out, T.out + .32); zoom *= 1 + v * v * 5; pupil = .3; }
      ac0.drawImage(eye({ open, glow, pupil, lx, ly, zoom, lit }), 0, 0, W, H);
    }
    if (t > T.out + .2) {
      /* fly out of the eye, then roar */
      const v = E(band(t, T.out + .2, T.roar)), z = 1 + (1 - v) ** 2 * 11, cr = E(band(t, T.roar, T.roar + .18)), ek = [(eAt[0] * K) * k, (eAt[1] * K) * k], hold = 1 - v; ac0.globalAlpha = 1; if (t > T.out + .32) ac0.clearRect(0, 0, W, H); const zz = z * (1 + cr * (small ? .08 : .22) + cryE * .05 * Math.sin(t * 26)), dx = -ek[0] * z * hold, dy = -58 * k - ek[1] * z * hold + 58 * k * v - (cy - H / 2) * hold;
      if (t > T.out + .32) put(ac0, B.k, { t: now / 1000, atk: t < T.roar ? 0 : Math.max(.15, cryE) * cr, mouth: t < T.roar ? 0 : Math.min(1, .35 + cryE), flap: t > T.roar ? .5 + .5 * Math.sin(t * 15) : 0 }, zz, dx, dy);
      if (t > T.roar) { const mx = cx + mAt[0] * k * 1.22, my = cy + 58 * k - mAt[1] * k * 1.1; for (let j = 0; j < 11; j++) { const age = t - T.roar - j * L / 13; if (age < 0) continue; const rr = age * R * 1.25; if (rr > R * 2.2) continue; bk.fillStyle = blend(bg, j % 2 ? B.css.acc : B.css.ink, Math.max(.15, 1 - rr / R / 1.6)); const m = Math.min(460, 20 + rr * 2.2); for (let h = 0; h < m; h++) { const an = h / m * 6.283, wv = 1 + Math.sin(an * 9 + t * 30) * .03; bk.fillRect(Math.round((mx + Math.cos(an) * rr * wv) / 2) * 2, Math.round((my + Math.sin(an) * rr * wv * .85) / 3) * 3, 4, 6); } } }
    }
    const o = Ascii(wc, { back: bk.canvas, act: ac0.canvas }, { cw: q * 2, ch: qy * 3, bg, t, cam: [Math.floor(t * 20), 0] }), ow = wc.width, oh = wc.height;
    if (inEye) { const h = Math.round(oh * .115 * E(band(t, T.form, T.form + .5)) * (1 - E(band(t, T.out, T.out + .3)))); o.fillStyle = '#000'; o.fillRect(0, 0, ow, h); o.fillRect(0, oh - h, ow, h); }
    const slam = (str, y, at, col, back, wide) => { const v = band(t, at, at + .16); if (v <= 0) return; const sc = Math.round(Math.max(2, Math.floor(ow * wide / (str.length * 4))) * (1 + (1 - v) * 2)); text(o, str, ow / 2, oh * y - sc * 2.5, col, sc, back); };
    if (B.lo && t > .4 && t < T.spin + .15) { slam(money(B.lo), small ? .36 : .4, .4, A.css.on, A.css.acc, small ? .62 : .42); slam('BROKEN', small ? .47 : .58, .65, A.css.bg, A.css.ink, small ? .5 : .3); }
    if (t > T.roar + .1 && t < T.open + .3) { slam(B.name + ' IS AWAKE', .1, T.roar + .1, B.css.on, B.css.acc, small ? .9 : .62); const w = SHOUT[B.k], n = Math.min(w.length, Math.ceil(band(t, T.roar, T.roar + L * .45) * w.length)), sc = Math.max(2, Math.floor(ow * (small ? .86 : .5) / (w.length * 4))); let x = ow / 2 - w.length * sc * 2 + sc * 1.5; if (n) { o.fillStyle = B.css.ink; o.fillRect(x - sc * 3.5, oh * .86 - sc * 5, (n * 4 + 3) * sc, sc * 10); } for (let j = 0; j < n; j++) { const jy = (Math.random() - .5) * cryE * sc * 1.1; text(o, w[j], x, oh * .86 - sc * 2.5 + jy, B.css.bg, sc); x += sc * 4; } }
    if (t < T.out && t > .8) { o.font = `400 ${Math.round(12 * ow / innerWidth)}px "Martian Mono",monospace`; o.textAlign = 'center'; o.textBaseline = 'alphabetic'; o.fillStyle = '#ffffff99'; o.fillText('click to skip', ow / 2, oh - oh * .04); o.textAlign = 'left'; }
    if (t > T.form && t < T.crack) once('b' + Math.floor((t - T.form - .3) / .85), () => sound('beat')); if (t > T.crack && t < T.snap) once('crack', () => sound('creak')); if (t > T.snap) once('snap', () => t < T.out && sound('snap')); if (t > T.roar) once('roar', () => cry(B.k));
    if (t > T.roar + .35 && !did) { did = 1; mid(); world.active(true); }
    if (t > T.open) { const v = E(band(t, T.open, T.end)), px = ow / (W / 2), py = oh / (H / 3); for (let y = 0; y < H / 3; y++) for (let x = 0; x < W / 2; x++) { const d = Math.hypot((x * 2 - cx) / R, (y * 3 - cy) / R) + ((x * 73 ^ y * 151) % 17) / 90; if (d < v * 1.25) o.clearRect(Math.floor(x * px), Math.floor(y * py), Math.ceil(px), Math.ceil(py)); } once('q', () => { mainEl.style.setProperty('--q', '24px'); mainEl.classList.remove('quake'); void mainEl.offsetWidth; mainEl.classList.add('quake'); }); }
    if (t < T.end) requestAnimationFrame(f); else { if (!did) mid(); world.active(!document.hidden); wc.style.display = 'none'; wc.style.pointerEvents = ''; wc.style.transform = ''; wc.onclick = null; busy = world.busy = false; check(); }
  })(t0);
}
let tun = 0;

/* ---------- pointer leaves lit blocks across the page ---------- */
const tr = $('#trail'), tg = tr.getContext('2d'), Q = 14; let lit = new Map(), trOn = false;
const fit = () => { document.documentElement.style.setProperty('--pv', $('#preview').offsetHeight + 'px'); tr.width = innerWidth; tr.height = innerHeight; };
if (!calm) addEventListener('pointermove', e => { const x = Math.floor(e.clientX / Q), y = Math.floor(e.clientY / Q); lit.set(x + ',' + y, 1); for (let i = 0; i < 4; i++) lit.set(x + Math.round(Math.random() * 6 - 3) + ',' + (y + Math.round(Math.random() * 6 - 3)), .4 + Math.random() * .5); trOn = true; }, { passive: true });
function trail(dt) { if (!trOn) return; tg.clearRect(0, 0, tr.width, tr.height); tg.fillStyle = st().css.acc; tg.font = '700 14px "DejaVu Sans Mono",Menlo,Consolas,monospace'; for (const [k, v] of lit) { const n = v - dt * .9; if (n <= 0) { lit.delete(k); continue; } lit.set(k, n); const [x, y] = k.split(','); tg.globalAlpha = Math.min(1, n * 1.3); tg.fillText(GLYPHS[Math.min(13, 1 + Math.floor(n * 13))], x * Q, y * Q + 11); } if (!lit.size) { trOn = false; tg.clearRect(0, 0, tr.width, tr.height); } }

/* ---------- controls ---------- */
const KEY = { ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right', Shift: 'run' };
const inHero = () => hero.getBoundingClientRect().bottom > innerHeight * .45;
addEventListener('keydown', e => { if (/INPUT|TEXTAREA/.test(e.target.tagName) || e.metaKey || e.ctrlKey || !inHero()) return; const k = KEY[e.key]; if (k) { world.keys[k] = true; if (k !== 'run') e.preventDefault(); } else if ((e.key === ' ' && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A') || e.key === 'ArrowUp' || e.key === 'w') { e.preventDefault(); world.jump(); } else if (/^x$/i.test(e.key) && !e.repeat) world.attack(); });
addEventListener('keyup', e => { const k = KEY[e.key]; if (k) world.keys[k] = false; }); addEventListener('blur', () => world.keys = {});
$$('[data-k]').forEach(b => { b.onpointerdown = e => { b.setPointerCapture(e.pointerId); world.keys[b.dataset.k] = true; }; b.onpointerup = b.onpointercancel = () => world.keys[b.dataset.k] = false; b.oncontextmenu = e => e.preventDefault(); }); $('#pj').onclick = () => world.jump(); $('#ph').onclick = () => world.attack();
$('#back').onclick = () => world.stage === world.live ? world.home() : visit(world.live);
$$('[data-copy]').forEach(b => b.onclick = async () => { if (!CONFIG.ca) return toast('The contract address goes live at launch'); try { await navigator.clipboard.writeText(CONFIG.ca); toast('Contract address copied'); } catch { toast(CONFIG.ca); } sound('coin'); });
$$('[data-buy]').forEach(a => { a.hidden = !CONFIG.ca; if (a.hidden) a.style.display = 'none'; a.target = '_blank'; a.rel = 'noopener'; if (CONFIG.ca) a.href = 'https://pump.fun/coin/' + CONFIG.ca; });
$('#brand').textContent = CONFIG.ticker; $('#brand2').textContent = CONFIG.name; document.title = CONFIG.name; if (CONFIG.x) { $('#xlink').hidden = false; $('#xlink').href = CONFIG.x; } if (CONFIG.ca) { $('#bigca').textContent = CONFIG.ca; $('header .ca').textContent = `CA: ${CONFIG.ca.slice(0, 4)}…${CONFIG.ca.slice(-4)}`; $('#pre').hidden = LIVE && !TEST; $('#dex').hidden = !LIVE; $('#dex').href = 'https://dexscreener.com/solana/' + DATA; }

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
  $('#preview').hidden = LIVE && !TEST; if (TEST) { const s = document.createElement('span'); s.innerHTML = '<b>Test page.</b> '; s.append(`Real numbers from another coin (${DATA.slice(0, 4)}…${DATA.slice(-4)}), not WAKE.`); [...$('#preview').children].forEach(e => e.style.display = 'none'); s.style.flex = '1 1 auto'; $('#preview').prepend(s); } if (d.cap) S.cap = d.cap; world.live = stageAt(S.cap); world.stage = world.live; fit(); world.size();
  if (!LIVE) { let v = 1800; for (let i = 0; i < 52; i++) { const o = v; v = Math.max(900, v + (S.cap - v) / (56 - i) + (Math.random() - .5) * S.cap * .16); S.hist.push({ o, c: v, h: Math.max(o, v) * (1 + Math.random() * .05), l: Math.min(o, v) * (1 - Math.random() * .05), n: 9 }); } S.high = Math.max(...S.hist.map(k => k.h), S.cap); if (stageAt(S.high) !== world.live) S.high = S.cap; }
  setCap(S.cap, true); world.show(world.live); rail(); theme(); meter(); plates(); fit(); ticker(); setInterval(ticker, 20000);
  if (d.food) $('#food').value = d.food; if (d.msg) $('#msg').value = d.msg;
  setTimeout(() => speak(fill(V().hi[0])), 900); setInterval(() => { if (!busy && bub.style.visibility !== 'visible' && seen.get('hero') && !document.hidden) speak(fill(pick(V().think))); }, 11000);
  if (LIVE) { poll(); const slowly = (f, got) => { const go = async () => { await f(); setTimeout(go, got() ? 60000 : 8000); }; go(); }; slowly(pullFees, () => S.fees != null); slowly(pullHolders, () => S.holders?.length); } else sampleHolders(); setInterval(strength, 900); world.active(true); requestAnimationFrame(frame);
};
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { fit(); world.size(); drawMap(); drawChart(); for (const [el] of bigs) big(el); }, 120); }); (document.fonts?.load(`900 80px "Big Shoulders Display"`, 'Bear$0') || Promise.resolve()).then(() => { fontOk = true; for (const [el, b] of bigs) big(el); }).catch(() => {});
if (!LIVE) window.b2b = { S, world, theme, setCap, visit, ask };
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ cap: LIVE ? 0 : S.cap, food: $('#food').value, msg: $('#msg').value })); hot?.ready ? hot.ready(d => boot(d || {})) : boot(hot?.data || {});
}
