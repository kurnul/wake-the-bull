/* The playable mountain. One long slope per animal, drawn on a small canvas and scaled up. */
const STAGES = [
  { k: 'bear', name: 'Bear', one: 'bear', lo: 0, hi: 10000, ground: 'snowy woods', hit: 'bop', css: { bg: '#e3f1f8', bg2: '#c1dff0', ink: '#22304a', mute: '#52617c', acc: '#b8371f', on: '#ffffff' }, sky: ['#a9d9f5', '#bfe3f8', '#d5ecf9', '#e9f4f8', '#fdf3e7'], rock: ['#ffffff', '#c3dcec', '#a5c8df', '#e4f1f8'], far: '#c5dfee', far2: '#d5e8f2', rim: '#ffffff' },
  { k: 'swan', name: 'Black swan', one: 'black swan', lo: 10000, hi: 25000, ground: 'still pond', hit: 'peck', css: { bg: '#fdebe4', bg2: '#f6cdc3', ink: '#22304a', mute: '#52617c', acc: '#a81e33', on: '#ffffff' }, sky: ['#f3b9b4', '#f7cbc3', '#fadbd3', '#fce9e2', '#fff5ee'], rock: ['#a9cf9f', '#cfe3b6', '#b3cf9a', '#e2efcf'], far: '#f2cdc4', far2: '#f7dcd4', rim: '#ffffff' },
  { k: 'wolf', name: 'Wolf', one: 'wolf', lo: 25000, hi: 50000, ground: 'pine ridge', hit: 'pounce on', css: { bg: '#e9f4e6', bg2: '#c6e2c8', ink: '#22304a', mute: '#52617c', acc: '#1c6644', on: '#ffffff' }, sky: ['#b8dcc4', '#c8e5cf', '#d8eeda', '#e8f5e6', '#f7fbee'], rock: ['#8fc49a', '#b8d9b0', '#98c499', '#d4eac9'], far: '#c0dec7', far2: '#d0e7d4', rim: '#ffffff' },
  { k: 'shark', name: 'Shark', one: 'shark', lo: 50000, hi: 80000, ground: 'sunny beach', hit: 'chomp', css: { bg: '#ddf5f0', bg2: '#aee4dd', ink: '#22304a', mute: '#52617c', acc: '#c23a22', on: '#ffffff' }, sky: ['#7fd6d3', '#9ce0dc', '#b9eae5', '#d6f3ec', '#f3fbee'], rock: ['#fff0c4', '#ffd996', '#f9c67c', '#fff6dc'], far: '#a9e0db', far2: '#bfe9e4', rim: '#ffffff' },
  { k: 'whale', name: 'Whale', one: 'whale', lo: 80000, hi: 100000, ground: 'sunset bay', hit: 'splash', css: { bg: '#ffeedd', bg2: '#ffd2ad', ink: '#22304a', mute: '#52617c', acc: '#14599c', on: '#ffffff' }, sky: ['#ffb98f', '#ffc9a3', '#ffd9b9', '#ffe8d0', '#fff6e6'], rock: ['#ffffff', '#8cc7ee', '#6fb2e2', '#c4e3f8'], far: '#ffd0ab', far2: '#ffdec3', rim: '#ffffff' },
  { k: 'bull', name: 'Bull', one: 'bull', lo: 100000, hi: 150000, ground: 'morning meadow', hit: 'toss', css: { bg: '#fff5cf', bg2: '#ffdf83', ink: '#22304a', mute: '#52617c', acc: '#8f4a00', on: '#ffffff' }, sky: ['#ffd25e', '#ffdc7d', '#ffe69d', '#fff0bf', '#fffae2'], rock: ['#7fce6a', '#b6e08d', '#94cf72', '#d5f0b5'], far: '#ffe08a', far2: '#ffeaa8', rim: '#ffffff' }
];
const BURN_AT = 150000, LEN = 1500, WALL = LEN - 150;
const stageAt = c => { let i = 0; STAGES.forEach((s, n) => { if (c >= s.lo) i = n; }); return i; };
const short = n => '$' + (n >= 1000 ? (n / 1000).toFixed(n % 1000 ? 1 : 0).replace(/\.0$/, '') + 'K' : Math.round(n));
const money = n => '$' + Math.round(n).toLocaleString('en-US');

/* 3x5 letters for signs, pops and thrown words */
const FONT = (() => {
  const raw = 'A25755 B65656 C34443 D65556 E74647 F74644 G34553 H55755 I72227 J11152 K55655 L44447 M57755 N65555 O25552 P65644 Q25563 R65655 S34216 T72222 U55557 V55552 W55775 X55255 Y55222 Z71247 025552 126227 261247 361216 455711 574616 634652 771222 825252 925316 $34216 .00002 ,00024 !22202 ?61202 +02720 -00700 %51245 \'22000 :02020';
  const m = {}; for (const t of raw.split(' ')) m[t[0]] = [...t.slice(1)].map(Number); return m;
})();
function text(g, str, x, y, col, s = 1, back) {
  str = String(str).toUpperCase(); const w = str.length * 4 * s - s; x = Math.round(x - w / 2); y = Math.round(y);
  if (back) { g.fillStyle = back; g.fillRect(x - 2 * s, y - 2 * s, w + 4 * s, 9 * s); }
  g.fillStyle = col;
  for (const ch of str) { const r = FONT[ch]; if (r) r.forEach((b, j) => { for (let i = 0; i < 3; i++) if (b >> (2 - i) & 1) g.fillRect(x + i * s, y + j * s, s, s); }); if (ch === '$') { g.fillRect(x + s, y - s, s, s); g.fillRect(x + s, y + 5 * s, s, s); } x += 4 * s; }
}

const rnd = seed => () => { seed = seed * 16807 % 2147483647; return (seed & 0xfffffff) / 0x10000000; };
const mk = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; f(g, w, h); return c; };
const box = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const smooth = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const ledge = (x, run, rise, flat) => { const i = Math.floor(x / run), f = x / run - i; return (i + smooth((f - flat) / (1 - flat))) * rise; };
const LAND = {
  bear: x => ledge(x, 260, 44, .56) + 2 * Math.sin(x * .03),
  swan: x => ledge(x, 290, 42, .6) + 3 * Math.sin(x * .022),
  wolf: x => ledge(x, 250, 46, .5) + 4 * Math.sin(x * .024),
  shark: x => ledge(x, 270, 46, .56) + 2 * Math.sin(x * .03),
  whale: x => ledge(x, 310, 48, .56) + 4 * Math.sin(x * .02),
  bull: x => ledge(x, 260, 48, .6) + 2 * Math.sin(x * .03)
};
const SWIM = {};

function skyArt(st, W, H) {
  return mk(W, H, g => {
    const im = g.createImageData(W, H), o = new Uint32Array(im.data.buffer), c = st.sky.map(hex), n = c.length - 1, span = H * .8;
    for (let y = 0; y < H; y++) { const p = Math.min(n - .001, y / span * n), i = Math.floor(p), f = p - i; for (let x = 0; x < W; x++) o[y * W + x] = f > BAYER[(y & 3) * 4 + (x & 3)] ? c[i + 1] : c[i]; }
    g.putImageData(im, 0, 0);
  });
}
/* distant ranges are candlestick charts */
function farArt(st, seed) {
  return mk(640, 220, g => {
    const r = rnd(seed), wrap = t => .5 - .5 * Math.cos(t * 6.283);
    for (const [col, base, amp, w] of [[st.far2, 118, 60, 9], [st.far, 164, 74, 13]]) {
      for (let x = 0; x < 640; x += w) {
        const t = x / 640, h = base - wrap(t * 2 + (w > 10 ? .3 : 0)) * amp * .7 - wrap(t * 5) * amp * .3 - r() * 12, b = 16 + r() * 34;
        box(g, col, x, h, w - 3, 230); g.globalAlpha = 1; box(g, col, x + (w - 3) / 2 - .5, h - 5 - r() * 14, 1, 40);
        g.globalAlpha = .35; box(g, st.css.bg, x, h + b, w - 3, 2); g.globalAlpha = 1;
      }
    }
  });
}
function groundArt(st) {
  const [cap, a, b, hi] = st.rock, k = st.k;
  return mk(512, 260, g => {
    const im = g.createImageData(512, 260), o = new Uint32Array(im.data.buffer), A = hex(a), B = hex(b), C = hex(cap), Z = hex(st.css.bg), Hh = hex(hi), r = rnd(77);
    const capH = Array.from({ length: 512 }, (_, x) => 4 + Math.round(2 * Math.sin(x * .1227) + 1.5 * Math.sin(x * .4295)) + (r() < .2 ? 2 : 0));
    for (let y = 0; y < 260; y++) for (let x = 0; x < 512; x++) {
      const d = BAYER[(y & 3) * 4 + (x & 3)]; let c;
      if (y < capH[x]) c = C; else if (y < capH[x] + 1) c = Hh;
      else if (y / 70 < 1) c = y / 70 > d ? B : A; else c = (y - 70) / 60 > d ? Z : B;
      o[y * 512 + x] = c;
    }
    g.putImageData(im, 0, 0);
    /* old candles fossilised in the rock */
    for (let i = 0; i < 46; i++) { const x = r() * 500, y = 14 + r() * 74, h = 5 + r() * 16; g.globalAlpha = .35; box(g, r() < .5 ? hi : b, x, y, 4, h); box(g, r() < .5 ? hi : b, x + 1.5, y - 3, 1, h + 6); }
    g.globalAlpha = 1;
  });
}
function decorArt(st) {
  const D = [], I = '#22304a', draw = (w, h, f) => D.push(mk(w * 1.35, h * 1.35, g => { g.scale(1.35, 1.35); g.lineJoin = g.lineCap = 'round'; g.lineWidth = 2; g.strokeStyle = '#6b7a92'; f(g, w, h); }));
  const ball = (g, x, y, a, c, b) => { g.beginPath(); g.ellipse(x, y, a, b || a, 0, 0, 6.284); g.fillStyle = c; g.fill(); g.stroke(); }, shape = (g, p, c) => { g.beginPath(); p.forEach((q, i) => q.length > 2 ? g.quadraticCurveTo(...q) : i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.fillStyle = c; g.fill(); g.stroke(); }, line = (g, a, b, c, d, col, w) => { g.save(); g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); g.restore(); };
  const tree = (w, h, c, dots) => draw(w, h, g => { box(g, '#a9795f', w / 2 - 4, h - 34, 8, 34); ball(g, w / 2, h * .4, w * .42, c, h * .36); for (const [x, y] of [[.35, .3], [.6, .22], [.66, .5], [.42, .55]]) { g.fillStyle = dots; g.beginPath(); g.arc(w * x, h * y, 4, 0, 6.284); g.fill(); } });
  const pine = (h, c) => draw(h * .7, h, (g, w) => { box(g, '#a9795f', w / 2 - 4, h - 16, 8, 16); for (const [a, b, z] of [[.42, .88, .46], [.22, .64, .36], [.03, .4, .25]]) { shape(g, [[w / 2, h * a], [w * (.5 + z), h * b], [w * (.5 - z), h * b]], c); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(w / 2, h * a + 2); g.lineTo(w * (.5 + z * .42), h * (a + (b - a) * .45)); g.lineTo(w * (.5 - z * .42), h * (a + (b - a) * .45)); g.fill(); } });
  const flower = (w, h, c, m = '#ffd95e') => draw(w, h, g => { line(g, w / 2, h, w / 2, h * .35, '#5fb277', 3); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.284; ball(g, w / 2 + Math.cos(a) * w * .25, h * .32 + Math.sin(a) * w * .25, w * .17, c); } ball(g, w / 2, h * .32, w * .15, m); });
  const mush = c => draw(34, 34, g => { box(g, '#fff3e2', 13, 16, 9, 18); shape(g, [[2, 20], [4, 2, 17, 2], [31, 2, 32, 20]], c); g.fillStyle = '#fff'; for (const [x, y] of [[11, 12], [20, 8], [25, 15]]) { g.beginPath(); g.arc(x, y, 2.6, 0, 6.284); g.fill(); } });
  if (st.k === 'bear') { pine(84, '#a7d3c4'); pine(116, '#9ac8c9'); draw(40, 52, g => { ball(g, 20, 38, 14, '#fff', 13); ball(g, 20, 17, 10, '#fff'); box(g, I, 16, 14, 2, 3); box(g, I, 23, 14, 2, 3); line(g, 20, 19, 26, 21, '#ff9d3c', 3); }); }
  if (st.k === 'swan') { draw(92, 104, g => { g.save(); g.strokeStyle = '#8a6a55'; g.lineWidth = 9; g.beginPath(); g.moveTo(46, 104); g.quadraticCurveTo(40, 70, 48, 34); g.stroke(); g.restore(); for (let i = 0; i < 9; i++) { const x = 10 + i * 9, h = 50 + 26 * Math.sin(i / 8 * 3.14); line(g, 46, 22, x, 34, '#7fb585', 3); line(g, x, 32, x + Math.sin(i) * 3, 32 + h, i % 2 ? '#93c795' : '#7fb585', 5); } });
    draw(44, 62, g => { for (const [x, h] of [[8, 34], [18, 54], [29, 42], [37, 28]]) { line(g, x, 62, x, 62 - h, '#7fa66a', 3); ball(g, x, 62 - h, 3.6, '#9a6a4c', 9); } }); draw(74, 22, g => { ball(g, 24, 15, 21, '#93c98d', 6); ball(g, 56, 16, 14, '#a9d7a0', 5); ball(g, 24, 9, 6, '#ff9db0', 5); }); }
  if (st.k === 'wolf') { pine(96, '#7fb796'); pine(134, '#6fab8d'); pine(74, '#93c5a2'); draw(56, 40, g => shape(g, [[4, 40], [8, 16], [26, 6], [44, 14], [53, 40]], '#c9d3dc')); mush('#f2705f'); }
  if (st.k === 'shark') { draw(84, 108, g => { g.save(); g.strokeStyle = '#b98a5c'; g.lineWidth = 8; g.beginPath(); g.moveTo(40, 108); g.quadraticCurveTo(34, 60, 46, 26); g.stroke(); g.restore(); for (const a of [-2.7, -2, -1.1, -.4, .3]) { const x = 46 + Math.cos(a) * 36, y = 26 + Math.sin(a) * 22; shape(g, [[46, 24], [46 + Math.cos(a) * 24, 14 + Math.sin(a) * 26, x, y], [46 + Math.cos(a) * 14, 32 + Math.sin(a) * 10, 46, 30]], '#8ed49a'); } });
    draw(76, 80, g => { line(g, 38, 80, 38, 12, '#a9795f', 4); shape(g, [[4, 38], [8, 4, 38, 4], [68, 4, 72, 38]], '#ff9db5'); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(38, 6); g.quadraticCurveTo(54, 10, 54, 37); g.lineTo(22, 37); g.quadraticCurveTo(22, 10, 38, 6); g.fill(); }); draw(60, 40, g => { box(g, '#ffe3a8', 6, 18, 48, 22); box(g, '#ffe3a8', 22, 6, 16, 34); g.strokeRect(6, 18, 48, 22); box(g, I, 27, 28, 6, 12); line(g, 30, 6, 30, 0, I, 2); }); }
  if (st.k === 'whale') { draw(50, 116, g => { shape(g, [[12, 116], [17, 34], [33, 34], [38, 116]], '#ffffff'); box(g, '#ff9db5', 15, 52, 20, 14); box(g, '#ff9db5', 13, 84, 24, 14); box(g, '#ffd95e', 16, 20, 18, 14); g.strokeRect(16, 20, 18, 14); shape(g, [[12, 20], [25, 4], [38, 20]], '#ff9db5'); }); draw(70, 70, g => { line(g, 34, 54, 34, 4, '#a9795f', 3); shape(g, [[38, 6], [64, 46], [38, 46]], '#ffffff'); shape(g, [[30, 14], [12, 46], [30, 46]], '#ffd95e'); shape(g, [[4, 52], [66, 52], [56, 68], [14, 68]], '#ff9db5'); }); draw(44, 26, g => { for (const [x, y, z] of [[12, 16, 9], [28, 14, 11], [38, 20, 5]]) ball(g, x, y, z, '#eaf7ff'); }); }
  if (st.k === 'bull') { flower(46, 84, '#ffcf4a', '#a9795f'); flower(38, 66, '#ffcf4a', '#a9795f'); draw(66, 48, g => { ball(g, 32, 25, 24, '#ffdf86', 21); ball(g, 32, 25, 14, '#ffe9ac', 12); ball(g, 32, 25, 5, '#ffdf86', 4); }); flower(28, 40, '#ff9db5'); }
  return D;
}

/* one icon per food; anything else flies as the word itself */
const FOOD = {
  honey: ['#ffb52e', '#b8741c'], salmon: ['#ff9f8a', '#c9d4dc'], frog: ['#7cc97a', '#4f9c5a'], steak: ['#e0697a', '#fff0e0'], bone: ['#ffffff', '#d5dbe3'], surfboard: ['#ffd25e', '#f2555f'], berries: ['#b26ad6', '#5fb277'], seaweed: ['#5fc28a', '#2f8f5f'], shrimp: ['#ffa196', '#ff7f6b'], chips: ['#ffd95e', '#ff7f8d'], carrot: ['#ff9d3c', '#5fb277'], clover: ['#6cc97f', '#3f9c5a'], tulip: ['#ff8fae', '#5fb277'], grapes: ['#a47be0', '#6cc97f'], egg: ['#ffffff', '#ffd95e'], krill: ['#ffb3a6', '#ff8b80'], plankton: ['#8fe0c0', '#4fb592'], sandwich: ['#e8b56a', '#7cc97a'], hay: ['#ffdf7a', '#d9a83a'], pancakes: ['#e8b56a', '#c98235'], pizza: ['#ffc24a', '#e2624f'], bread: ['#e8b56a', '#a9682f']
};
function foodIcon(g, name, x, y, sp) {
  const c = FOOD[name]; if (!c) { text(g, name.slice(0, 14), x, y - 3, '#22304a', 1, '#ffffff'); return; }
  const [a, b] = c, X = Math.round(x), Y = Math.round(y);
  const f = { honey() { box(g, b, X - 5, Y - 6, 10, 3); box(g, a, X - 6, Y - 3, 12, 10); box(g, '#fff', X - 4, Y - 1, 2, 4); }, bone() { box(g, a, X - 6, Y - 1, 12, 3); for (const q of [-8, 5]) { box(g, a, X + q, Y - 4, 4, 4); box(g, a, X + q, Y + 1, 4, 4); } }, 'green candle'() { box(g, b, X - .5, Y - 11, 1, 22); box(g, a, X - 4, Y - 7, 8, 14); }, leverage() { box(g, a, X - 13, Y - 5, 26, 11); text(g, '100X', X, Y - 2, b); }, tyre() { box(g, a, X - 7, Y - 7, 14, 14); box(g, b, X - 3, Y - 3, 6, 6); }, surfboard() { box(g, a, X - 11, Y - 3, 22, 6); box(g, b, X - 9, Y - 1, 18, 2); }, pizza() { for (let i = 0; i < 12; i++) box(g, i < 2 ? '#b8742a' : a, X - 6 + i / 2, Y - 6 + i, 12 - i, 1); box(g, b, X - 2, Y - 2, 3, 3); }, steak() { box(g, b, X - 8, Y - 5, 16, 11); box(g, a, X - 6, Y - 3, 12, 7); box(g, b, X - 1, Y - 2, 3, 4); } }[name];
  if (f) return f();
  if (/salmon|squid|frog/.test(name)) { box(g, a, X - 7, Y - 4, 12, 8); box(g, b, X + 5, Y - 5, 4, 10); box(g, '#12080c', X - 5, Y - 2, 2, 2); return; }
  if (/grass|hay/.test(name)) { for (let i = 0; i < 7; i++) box(g, i % 2 ? a : b, X - 7 + i * 2, Y - 6 + (i * 5 % 4), 2, 12); return; }
  if (/bread/.test(name)) { box(g, b, X - 8, Y - 5, 16, 11); box(g, a, X - 7, Y - 4, 14, 8); box(g, b, X - 3, Y - 4, 1, 5); box(g, b, X + 2, Y - 4, 1, 5); return; }
  for (let i = 0; i < 7; i++) box(g, i % 3 ? a : b, X - 7 + (i * 5 % 13), Y - 6 + (i * 7 % 11), 4, 4);
}

function World(cv, hooks) {
  const sp2 = makeSprite(), LY = [0, 1, 2].map(() => mk(4, 4, () => {}).getContext('2d')); let c = LY[0], labels = []; const sp = makeSprite(), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let W = 0, H = 0, S = 3, SY = 3, st = STAGES[0], vi = 0, art = {}, t = 0, shake = 0, last = 0, raf = 0, on = true;
  const w = { stage: 0, live: 0, cap: 0, keys: {}, combo: 0, smashed: 0, full: 0, frenzy: 0, plants: {}, busy: false };
  const p = { x: 260, z: 0, vz: 0, dir: 1, go: 0, ph: 0, atk: 0, mouth: 0, eat: 0, look: 0, blink: 0, happy: 0, talk: 0, alt: 0, tilt: 0, goal: null, act: null, vx: 0 };
  let cam = { x: 0, y: 0 }, parts = [], pops = [], tracks = [], candles = [], food = [], ghosts = [], bits = [], idle = 9, comboT = 0, wallHit = 0, wallGone = 0, ptr = null, decor = [], think = 3, dash = null, falls = [], rises = [], hurt = 0, grow = 0, herd = [], picked = null, hoverH = null;
  const alt = x => LAND[st.k](x), base = () => Math.round(H * w.horizon / 3) * 3, view = { x: 0, y: 0 }, sx = x => Math.round(x - view.x), sy = a => Math.round(base() - (a - view.y)), label = (...a) => labels.push(a);
  const capX = v => { const top = st.top || st.hi; return 250 + Math.max(0, Math.min(1, (v - st.lo) / (top - st.lo))) * (WALL - 330); };
  const asleep = () => vi !== w.live, open = () => wallGone > 0 || vi < w.live || (vi === 5 && w.gate);
  w.str = 55; w.herd = () => herd;
  /* the climber's size follows its strength */
  const size = () => (.8 + w.str / 100 * .42 + grow * .1) * (st.k === 'whale' && W * S >= 1250 ? 1.14 : 1);
  w.horizon = .7; w.p = p; w.capX = capX;

  function load() {
    st = STAGES[vi]; art = { sky: skyArt(st, W, H), far: farArt(st, 11 + vi * 7), ground: groundArt(st), decor: decorArt(st) };
    const r = rnd(501 + vi * 99); decor = []; candles = []; parts = []; pops = []; food = []; ghosts = []; falls = []; rises = [];
    for (let x = 60; x < LEN + 400; x += 46 + r() * 74) decor.push({ x, i: Math.floor(r() * art.decor.length), front: r() < .1, f: r() < .5 });
    for (let x = 420; x < WALL - 90; x += 120 + r() * 110) candles.push({ x, h: 26 + Math.round(r() * 30), g: 0, down: 0, wob: 0, n: x });
    bits = Array.from({ length: Math.min(30, Math.round(W / 18)) }, () => ({ x: Math.random() * W, y: Math.random() * H, s: .3 + Math.random(), q: Math.random() * 6 }));
    tracks = []; wallHit = 0; wallGone = 0; woke = 0; dash = null; w.breaking = false;
  }
  w.size = () => {
    const b = cv.parentElement.getBoundingClientRect(), small = b.width < 720; S = small ? 1.5 : b.width > 2000 ? 3 : 2; SY = S;
    const nw = Math.ceil(b.width / S / 2) * 2, nh = Math.ceil(b.height / SY / 3) * 3; if (nw === W && nh === H) return; W = nw; H = nh; for (const l of LY) { l.canvas.width = W; l.canvas.height = H; l.imageSmoothingEnabled = false; } cv.style.width = W * S + 'px'; cv.style.height = H * SY + 'px'; w.horizon = small ? .735 : .74; load(); snap();
  };
  const anchor = () => W * (W * S < 720 ? .5 : W * S < 1250 ? .67 : W * S < 1700 ? (st.k === 'whale' ? .595 : .56) : .6);
  function snap() { p.alt = ground(p.x); cam.x = p.x - anchor(); cam.y = p.alt; }
  const ground = x => (alt(x - 30) + alt(x + 30) + alt(x)) / 3;
  w.show = (i, from) => { vi = i; w.stage = i; load(); p.x = from === 'left' ? 90 : from === 'right' ? WALL - 40 : capX(i === w.live ? w.cap : st.lo + (st.hi - st.lo) * .35); if (asleep()) { let best = 1e9, x0 = p.x; for (let x = x0 - 160; x < x0 + 200; x += 6) { const m = Math.abs(alt(x + 50) - alt(x - 50)) + Math.abs(alt(x + 20) - alt(x - 40)); if (m < best) { best = m; p.x = x; } } } p.dir = from === 'right' ? -1 : 1; p.goal = null; p.z = 0; snap(); };
  w.setCap = v => { w.cap = v; };

  const burst = (x, a, n, cols, sp0 = 90, g = 190, size = 2) => { n = Math.ceil(n * .4); for (let i = 0; i < n && parts.length < 160; i++) { const q = Math.random() * 6.283, v = sp0 * (.3 + Math.random()); parts.push({ x, a, vx: Math.cos(q) * v, va: Math.sin(q) * v + sp0 * .4, g, l: .5 + Math.random() * .9, c: cols[i % cols.length], s: 2 + Math.floor(Math.random() * size) }); } };
  let nap = 0, zT = 0, zN = 0, woke = 0; const NX = WALL + 178, zz = (x, a) => pops.push({ s: 'Z', x: x + Math.random() * 14, a, l: 2.6, c: st.css.ink, k: .7 + Math.random() * .8, z: 1 });
  const pop = (s, x, a, col, k = 1) => pops.push({ s, x, a, l: 1.5, c: col, k });
  w.pop = (s, col) => pop(s, p.x, p.alt + 190, col || '#fff', 2);
  w.shake = () => {}; /* the screen stays still */
  w.asleep = asleep;
  /* back off, paw the ground, run at the wall, take it down */
  w.charge = done => { w.breaking = true; w.keys = {}; p.goal = null; p.act = null; p.dir = 1; const b = Math.min(p.x, WALL - 78 - 330); dash = { a: p.x, x: b, t: 0, wind: calm ? .1 : .6, run: Math.max(.75, Math.min(1.5, (WALL - 78 - b) / 560)), done }; hooks.sound('roar', st.k); };
  w.attack = () => { if (asleep()) return; if (p.atk > .3) return; p.atk = 1; p.hitDone = false; idle = 0; hooks.sound('roar', st.k); if (st.k === 'whale') burst(p.x + p.dir * 20, p.alt + 78, 26, ['#e0fff5', '#7dffd6'], 110, 160); if (st.k === 'swan') p.vz = Math.max(p.vz, 60); };
  w.jump = () => { if (asleep()) return; idle = 0; if (p.z > 1 && st.k !== 'swan' && !SWIM[st.k]) return; if (p.z > 90) return; p.vz = 165; hooks.sound('jump'); burst(p.x, p.alt, 8, [st.rock[0], st.rock[3]], 40); };
  w.feed = name => { if (asleep()) return; idle = 0; const m = mouthAt[st.k], fx = p.x + p.dir * (90 + Math.random() * 40); if (p.go < .1 && !p.goal) p.dir = Math.random() < .5 && p.x > 200 ? p.dir : p.dir; food.push({ n: name, x0: p.x - p.dir * 150, a0: p.alt - 60, q: 0, spin: Math.random() }); hooks.sound('throw'); };
  w.pet = () => { p.happy = 1; p.blink = .5; burst(p.x + p.dir * 40, p.alt + 80, 14, [st.css.acc, '#ffffff'], 50, -30, 3); hooks.sound('pet'); hooks.pet(); };
  w.say = d => { p.talk = d; };
  w.breakWall = done => { wallGone = 1; pops = []; p.vx = 420; p.goal = LEN - 30; w.shake(9); burst(WALL + 30, alt(WALL + 30) + 60, 200, ['#ff8d99', '#ffc2ca', '#ffd0c4', '#6fd3a0', '#ffffff'], 190, 150, 5); hooks.sound('wall'); if (vi < 5) setTimeout(() => { if (wallGone) { woke = 1; burst(NX - 40, alt(NX) + 100, 40, ['#ff8fae', '#ffd95e', '#ffffff'], 70, 20, 4); hooks.sound('pet'); } }, calm ? 0 : 800); setTimeout(done, calm ? 200 : 2100); };
  w.run = x => { p.goal = Math.max(60, Math.min(open() ? LEN : WALL - 78, x)); idle = 0; };
  w.home = () => { w.run(capX(w.cap)); };

  /* a hard price move lands on the climber. d is the change, e.g. -0.2 */
  w.react = d => {
    const k = Math.min(1, Math.abs(d) / .3), up = d > 0; idle = 0; p.goal = null; p.act = null; w.str = Math.max(4, Math.min(100, w.str + (up ? 1 : -1.15) * (5 + k * 20))); w.shake(up ? 5 + k * 7 : 8 + k * 13);
    pop((up ? '+' : '-') + Math.round(Math.abs(d) * 100) + '%', p.x, p.alt + 200, up ? '#1c8a58' : '#d0405a', 2.4);
    if (up) { grow = 1; p.happy = 1; p.atk = 1; p.hitDone = true; burst(p.x, p.alt + 30, 60 + k * 60, ['#6fd3a0', '#c3f3da', st.css.acc, '#ffffff'], 150, -30, 4); for (let i = 0; i < 4 + k * 4; i++) rises.push({ x: p.x + (i % 2 ? 1 : -1) * (50 + i * 17), h: 24 + Math.random() * 50 * (.5 + k), t: -i * .05 }); hooks.sound('pump'); for (const c0 of herd) c0.vz = 90 + Math.random() * 90; }
    else { hurt = 1; p.vx = -p.dir * (70 + k * 60); p.vz = 50; burst(p.x, p.alt + 60, 70 + k * 70, ['#ff8d99', '#ffc2ca', P[st.k][1][1], P[st.k][1][2]], 170, 260, 4); for (let i = 0; i < 2 + k * 3; i++) falls.push({ x: p.x - 230 + Math.random() * 460, a: p.alt + 190 + i * 34 + Math.random() * 30, h: 18 + Math.random() * 26, va: -120 }); hooks.sound('dump'); for (const c0 of herd) { c0.panic = 1.6 + Math.random() * 1.6; c0.dir = c0.x < p.x ? -1 : 1; } }
  };
  /* ---- holders ---- */
  w.setHolders = (list, quiet) => {
    const max = W * S < 720 ? 6 : W * S < 1100 ? 8 : 10, top = list.slice(0, max), by = new Map(herd.map(h => [h.w, h]));
    top.forEach((o, i) => { let h = by.get(o.w); if (h) { if (!quiet && Math.abs(o.n / h.n - 1) > .02 && !asleep()) pop((o.n > h.n ? '+' : '-') + tokens(Math.abs(o.n - h.n)), h.x, alt(h.x) + 60, o.n > h.n ? '#1c8a58' : '#d0405a', 1); h.n = o.n; h.rank = i; h.gone = 0; by.delete(o.w); } else { const q = hash(o.w); h = { w: o.w, n: o.n, rank: i, q, coat: (q >>> 4) % 6, off: 0, x: p.x + (Math.random() < .5 ? -1 : 1) * (quiet ? 60 + Math.random() * 300 : 330), dir: 1, z: 0, vz: 0, ph: Math.random() * 6, lift: 10 + (q >>> 8) % 52, think: Math.random() * 3, panic: 0 }; herd.push(h); if (!quiet && !asleep()) h.hi = 2.4; } h.home = (i % 2 ? 1 : -1) * (W * S < 720 ? 66 + Math.floor(i / 2) * 20 : (st.k === 'whale' ? 150 : 124) + Math.floor(i / 2) * 62 + h.q % 19); });
    for (const h of by.values()) h.gone = 1;
  };
  /* the snooze button: everybody nods off, then jolts awake */
  w.snooze = () => { if (asleep() || w.busy || nap > 0) return false; nap = 2.6; w.keys = {}; p.goal = null; return true; };
  w.hopAll = v => { p.vz = Math.max(p.vz, v); for (const h of herd) h.vz = v * (.5 + Math.random() * .7); };
  w.poke = n => { if (asleep()) for (let i = 0; i < n; i++) zz(p.x + 20 + Math.random() * 60, p.alt + 110 + Math.random() * 40); };
  w.pick = wal => { picked = wal; const h = herd.find(o => o.w === wal); if (h) h.vz = 110; };
  const kindOf = h => HERD[st.k][h.q % 3], hs = h => .8 + Math.min(.4, Math.log10(1 + h.n / 1e6) * .24);
  function herdStep(dt) {
    for (const h of herd) { const far = h.home; if (h.w === picked) h.home = Math.sign(far) * (W * S < 720 ? 58 : 96);
      h.think -= dt; if (h.think < 0) { h.think = 1.5 + Math.random() * 4; h.off = (Math.random() - .5) * 54; }
      let tx = Math.max(24, Math.min((open() ? LEN : WALL) - 20, p.x + h.home + h.off)), v = 0, d = tx - h.x; if (Math.abs(p.x + h.home - tx) > 40) tx = p.x - Math.abs(h.home) - h.off; d = tx - h.x;
      if (h.gone) { h.dir = h.x < p.x ? -1 : 1; v = 130; } else if (h.panic > 0) { h.panic -= dt; v = 105; if (Math.random() < dt * 2) h.dir *= -1; } else if (Math.abs(d) > 7) { h.dir = Math.sign(d); v = Math.abs(d) > 170 ? 135 : Math.abs(d) > 60 ? 62 : 26; }
      h.x += h.dir * v * dt; h.ph += v * dt * .16 + (FLOATS[kindOf(h)] ? dt * 3 : 0); h.go = v; h.vz -= 380 * dt; h.z = Math.max(0, h.z + h.vz * dt); if (h.z === 0) h.vz = 0; if (h.hi > 0) h.hi -= dt; h.home = far;
    }
    herd = herd.filter(h => !(h.gone && Math.abs(h.x - p.x) > 420));
  }
  const critY = h => { const f = FLOATS[kindOf(h)]; return alt(h.x) + h.z + (f ? h.lift + Math.sin(t * 1.6 + h.q) * 5 : 0); };
  w.herdAt = q => herd.filter(h => Math.abs(sx(h.x) - q.x) < 22 && q.y < sy(critY(h)) + 6 && q.y > sy(critY(h)) - 50).sort((a, b) => a.rank - b.rank)[0];
  function drawHerd() {
    for (const h of herd) { const x = sx(h.x); if (x < -50 || x > W + 50) continue; const im = critter(kindOf(h), h.coat, Math.floor(h.ph) & 3), z = hs(h) * (h.w === picked || h.w === hoverH ? 1.18 : 1); c.save(); c.translate(Math.round(x / 2) * 2, sy(critY(h)) + 3); c.scale(h.dir * z, z); c.drawImage(im, -CX, -CY); c.restore(); }
  }
  /* wallet tags. Real addresses are case sensitive, so these use real type and not the pixel letters */
  function tags(o, kx, ky, u) {
    const f = 11 * u, lh = 14 * u, done = [], small = W * S < 720, max = small ? 1 : 3; o.font = `900 ${f * 1.12}px Recur,Menlo,monospace`; o.textBaseline = 'top'; let n = 0;
    const box0 = [(sx(p.x) - 70) * kx, (sy(p.alt) - 176) * ky, 140 * kx, 150 * ky];
    for (const h of [...herd].sort((a, b) => (b.w === picked) - (a.w === picked) || (b.w === hoverH) - (a.w === hoverH) || (b.hi > 0) - (a.hi > 0) || a.rank - b.rank)) {
      const hot = h.w === picked || h.w === hoverH || h.hi > 0; if (n >= max && !hot) break; const x = sx(h.x); if (x < 8 || x > W - 8 || h.gone) continue; const a = addr(h.w), b = tokens(h.n) + ' SNOOZE', w0 = Math.max(o.measureText(a).width, o.measureText(b).width) + 10 * u, hh = lh * 2 + 5 * u, top = (sy(critY(h)) - 66 * hs(h)) * ky; let ok = null;
      for (const k of [0, 1, 2]) { const q = [Math.max(2, Math.min(o.canvas.width - w0 - 2, x * kx - w0 / 2)), top - hh - k * (hh + 3 * u), w0, hh]; if ([...done, ...(hot ? [] : [box0])].every(d => q[0] > d[0] + d[2] || q[0] + q[2] < d[0] || q[1] > d[1] + d[3] || q[1] + q[3] < d[1])) { ok = q; break; } } if (!ok && hot) ok = [x * kx - w0 / 2, top - hh, w0, hh]; if (!ok) continue; done.push(ok); n++;
      o.globalAlpha = hot ? 1 : .86; o.fillStyle = hot ? st.css.ink : '#ffffff'; o.fillRect(...ok); o.fillStyle = hot ? st.css.ink : st.css.mute; o.fillRect(x * kx - u, ok[1] + hh, 2 * u, Math.max(0, top - ok[1] - hh + 4 * u)); o.globalAlpha = 1; o.fillStyle = hot ? st.css.bg : st.css.ink; o.fillText(a, ok[0] + 5 * u, ok[1] + 4 * u); o.fillStyle = hot ? st.css.bg : st.css.acc; o.fillText(b, ok[0] + 5 * u, ok[1] + 3 * u + lh);
    }
  }

  function smash(cd, dx) {
    cd.g = 0; cd.down = 26; cd.wob = 1; w.smashed++; w.combo = comboT > 0 ? w.combo + 1 : 1; comboT = 4;
    burst(cd.x, alt(cd.x) + cd.h * .6, 34, ['#ff8d99', '#ffc2ca', '#ff9a8a', '#ffffff'], 130, 220, 4); w.shake(3 + w.combo * .5); hooks.sound('smash', w.combo);
    pop(w.combo > 1 ? w.combo + 'X' : 'BOP', cd.x, alt(cd.x) + cd.h + 26, st.css.acc, w.combo > 1 ? 2 : 1); hooks.smash();
  }
  function hit() {
    const rx = p.x + p.dir * 74; let n = 0;
    for (const cd of candles) if (cd.down <= 0 && Math.abs(cd.x - rx) < 50) { smash(cd); n++; }
    if (w.breaking) n++; else if (!open() && p.dir > 0 && p.x > WALL - 150) { wallHit = 1; w.shake(5); burst(WALL + 4, alt(WALL) + 50, 22, ['#ff8d99', '#ffe3e7'], 100, 200, 3); hooks.sound('smash', 0); hooks.wall(); pop('NOT YET', WALL - 10, alt(WALL) + 136, st.css.ink, 1); n++; }
    if (!n) burst(rx, p.alt + 24, 8, [st.rock[0], st.css.acc], 60);
  }

  const DT = {
    step(dt) {
      t += dt; if (nap > 0) { nap -= dt; w.keys = {}; idle = 0; p.goal = null; if (Math.random() < dt * 3) zz(p.x + 46, p.alt + 136); for (const h of herd) if (Math.random() < dt * .5) zz(h.x, alt(h.x) + 60); if (nap <= 0) { nap = 0; w.hopAll(170); burst(p.x, p.alt + 90, 60, ['#ffffff', st.css.acc, '#ffd25e'], 130, 120, 4); hooks.jolt(); } } if (asleep()) w.keys = {}; const k = w.keys, sprint = k.run ? 1.9 : 1, fast = w.frenzy > 0 ? 1.45 : 1; let dir = (k.right ? 1 : 0) - (k.left ? 1 : 0);
      idle = dir ? 0 : idle + dt; if (dir) { p.goal = null; p.act = null; }
      if (!dir && p.goal != null) { const d = p.goal - p.x; if (Math.abs(d) < 5) { p.goal = null; if (p.act) { const a = p.act; p.act = null; a(); } } else dir = Math.sign(d); }
      if (asleep()) { zT -= dt; if (zT < 0) { zT = 1.4; zz(p.x + 46, p.alt + 136); } }
      if (vi < 5 && !asleep()) { zN -= dt; if (zN < 0) { zN = 1.5; if (!woke) zz(NX - 6, alt(NX) + 128); } }
      if (idle > 6 && p.goal == null && !w.busy && !dash) { think -= dt; if (think < 0) { think = 5 + Math.random() * 6; if (vi === w.live) { const home = capX(w.cap), near = candles.find(q => q.down <= 0 && Math.abs(q.x - home) < 190); if (near && Math.random() < .5) { const s = near.x > p.x ? -1 : 1; p.goal = near.x + s * 72; p.act = () => { p.dir = -s; w.attack(); }; } else if (Math.random() < .25) w.jump(); else p.goal = home - 60 + Math.random() * 130; idle = 6.1; } } }
      if (dash && dash.t < dash.wind) { dash.t += dt; const u = Math.min(1, dash.t / dash.wind); p.dir = 1; p.x = dash.a + (dash.x - dash.a) * smooth(u); p.go = dash.a - dash.x > 20 ? .8 : .3; p.ph -= dt * 9; p.mouth = 1; if (Math.random() < .6) burst(p.x - 34, p.alt + 4, 3, [st.rock[0], st.rock[3]], 60); w.shake(1 + u * 2); }
      else if (dash) { dash.t += dt; const q = Math.min(1, (dash.t - dash.wind) / dash.run); p.x = dash.x + (WALL - 78 - dash.x) * q ** 1.8; p.go = 1.25; p.ph += dt * 16; p.dir = 1; if (Math.random() < .8) burst(p.x - 40, p.alt + 6, 3, [st.rock[0], st.css.acc], 70); if (q >= 1) { const f = dash.done; dash = null; p.vx = 0; w.attack(); setTimeout(() => w.breakWall(f), 340); } }
      if (!asleep()) { herdStep(dt); w.str += (50 - w.str) * dt * .006; } hurt = Math.max(0, hurt - dt * .85); grow = Math.max(0, grow - dt * .5);
      for (const q of falls) { q.va -= 300 * dt; q.a += q.va * dt; const g = alt(q.x); if (q.a <= g && !q.d) { q.d = 1; burst(q.x, g + 6, 16, ['#ff8d99', '#ffc2ca', '#ff9387'], 100, 240, 3); w.shake(2.5); if (Math.random() < .4) hooks.sound('smash', 0); } } falls = falls.filter(q => !q.d); for (const q of rises) q.t += dt; rises = rises.filter(q => q.t < 2.2);
      if (w.str > 72 && Math.random() < dt * (w.str - 60)) parts.push({ x: p.x + (Math.random() - .5) * 120, a: p.alt + Math.random() * 60, vx: 0, va: 40 + Math.random() * 60, g: -30, l: .9, c: Math.random() < .5 ? st.css.acc : '#ffffff', s: 2 }); if (w.str < 30 && Math.random() < dt * (34 - w.str) * .5) parts.push({ x: p.x + (Math.random() - .5) * 70, a: p.alt + 30 + Math.random() * 40, vx: (Math.random() - .5) * 20, va: 0, g: 160, l: 1.4, c: Math.random() < .5 ? '#ff8d99' : P[st.k][1][1], s: 2 });
      if (hurt > .45) dir = 0;
      const target = dash ? 0 : dir * 74 * (.62 + w.str / 100 * .72) * sprint * fast * (p.goal != null && Math.abs(p.goal - p.x) > 260 ? 2.2 : 1); p.vx += (target - p.vx) * Math.min(1, dt * (hurt > .45 ? 2.6 : 7)); if (dir) p.dir = dir; p.x = Math.max(46, p.x);
      p.x += p.vx * dt; const sp1 = Math.abs(p.vx); if (!dash) p.go = Math.min(1.25, sp1 / 74); p.ph += sp1 * dt * .088;
      if (p.x < 46) { p.x = 46; }
      const stop = open() ? LEN - 20 : WALL - 78; if (p.x > stop) { p.x = stop; }
      const pool = st.k === 'swan', ga = pool ? alt(p.x) : ground(p.x); p.alt += (ga - p.alt) * Math.min(1, dt * (pool ? 6 : 16));
      p.vz -= (SWIM[st.k] || pool && p.vz < 0 ? 170 : 430) * dt; p.z += p.vz * dt; if (p.z <= 0) { if (p.vz < -150) { burst(p.x, p.alt, 10, [st.rock[0], st.rock[3]], 45); if (st.k === 'bear' || st.k === 'bull') w.shake(2); } p.z = 0; p.vz = 0; }
      const slope = pool || p.z > 4 ? 0 : Math.atan2(alt(p.x + 34) - alt(p.x - 34), 68); p.tilt += (Math.max(-.2, Math.min(.2, slope * .5)) - p.tilt) * Math.min(1, dt * 9);
      if (p.atk > 0) { p.atk -= dt * 1.7; if (!p.hitDone && p.atk < .72) { p.hitDone = true; hit(); } if (st.k === 'bull' || st.k === 'shark') p.x += p.dir * 90 * dt * Math.max(0, p.atk); }
      if (w.frenzy > 0) { w.frenzy -= dt; ghosts.push({ x: p.x, a: p.alt + p.z, l: .4, d: p.dir, r: p.tilt }); for (const cd of candles) if (cd.down <= 0 && Math.abs(cd.x - p.x) < 60 && p.go > .4) smash(cd); if (Math.random() < .5) burst(p.x, p.alt + 40 + Math.random() * 30, 1, [st.css.acc, '#ffffff'], 40, -40, 3); if (w.frenzy <= 0) { w.full = 0; hooks.meter(); } }
      p.happy = Math.max(0, p.happy - dt * .4); p.eat = Math.max(0, p.eat - dt * 1.6); p.talk = Math.max(0, p.talk - dt); p.blink = hurt > .3 ? .1 : p.blink - dt; if (p.blink < -3 - Math.random() * 3) p.blink = .13;
      const incoming = food.some(f => f.q > .35); p.mouth += ((incoming ? 1 : p.eat > 0 ? Math.abs(Math.sin(t * 14)) : p.talk > 0 ? .25 + .35 * Math.abs(Math.sin(t * 11)) : p.atk > .2 || hurt > .3 ? 1 : 0) - p.mouth) * Math.min(1, dt * 16);
      let lk = 0; if (ptr) { const hx = sx(p.x) + p.dir * 60, hy = sy(p.alt) - 60; lk = Math.max(-1, Math.min(1, (ptr.y - hy) / 90)); } p.look += (lk - p.look) * Math.min(1, dt * 6);
      /* tracks */
      if (p.z < 3 && sp1 > 20) { p.step = (p.step || 0) + sp1 * dt; if (p.step > (st.k === 'swan' ? 26 : 17)) { p.step = 0; p.foot = !p.foot; tracks.push({ x: p.x + (p.foot ? 24 : -30) * p.dir, d: p.dir, l: 1, z: SWIM[st.k] ? 20 + Math.random() * 34 : 0 }); if (tracks.length > 260) tracks.shift(); if (!SWIM[st.k] && !pool) burst(p.x - p.dir * 30, p.alt + 2, 2, [st.rock[0], st.rock[3]], 26, 120); } }
      for (const q of tracks) q.l -= dt * (SWIM[st.k] || pool ? .35 : .022); tracks = tracks.filter(q => q.l > 0);
      comboT -= dt; if (comboT <= 0) w.combo = 0; wallHit = Math.max(0, wallHit - dt * 2.4);
      for (const cd of candles) { if (cd.down > 0) { cd.down -= dt; cd.g = Math.min(1, cd.g + dt * 1.6); if (cd.down <= 0) cd.g = 0; } cd.wob = Math.max(0, cd.wob - dt * 2); }
      for (const q of parts) { q.x += q.vx * dt; q.a += q.va * dt; q.va -= q.g * dt; q.l -= dt; const g = alt(q.x); if (q.a < g && q.g > 0) { q.a = g; q.va *= -.35; q.vx *= .6; } } parts = parts.filter(q => q.l > 0);
      for (const q of pops) { q.l -= dt; q.a += 16 * dt; } pops = pops.filter(q => q.l > 0); for (const q of ghosts) q.l -= dt; ghosts = ghosts.filter(q => q.l > 0);
      for (const f of food) { f.q += dt * 1.15; if (f.q >= 1 && !f.d) { f.d = 1; p.eat = 1; const m = mouthAt[st.k]; burst(p.x + p.dir * m[0] * size(), p.alt + p.z - m[1] * size(), 24, FOOD[f.n] || ['#ffffff', st.css.acc], 80, 200, 3); hooks.sound('eat'); hooks.ate(f.n); } } food = food.filter(f => !f.d);
      for (const pl of w.plants[st.k] || []) pl.g = Math.min(1, (pl.g || 0) + dt * 1.6);
      const cx = p.x - anchor() + p.dir * 14 + (vi < 5 ? smooth((p.x - WALL + 330) / 230) * 105 : 0), ease = Math.min(1, dt * 4.5); cam.x += (cx - cam.x) * ease; cam.x = Math.max(-60, Math.min(LEN + 330 - W, cam.x)); cam.y += (p.alt + p.z * .25 - cam.y) * Math.min(1, dt * 5); shake = Math.max(0, shake - dt * 16);
    }
  };

  function candle(x, y, h, wid, up, dim) {
    const [a, b, l] = up ? ['#6fd3a0', '#2f9468', '#c3f3da'] : ['#ff8d99', '#cf4f66', '#ffd3d9'];
    x = Math.round(x / 2) * 2; box(c, b, x - 1, y - h - 9, 2, h + 9); box(c, a, x - wid / 2, y - h, wid, h); box(c, l, x - wid / 2, y - h, 2, h); box(c, l, x - wid / 2, y - h, wid, 1); box(c, b, x + wid / 2 - 3, y - h + 1, 3, h - 1);
  }
  function backdrop() {
    const disc = (x, y, r, col, a) => { c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 6.284); c.fill(); }, X = W * .84 - cam.x * .03, Y = H * (.42 - vi * .035);
    disc(X, Y, 46, '#ffffff', .45); disc(X, Y, 30, vi === 1 ? '#fff3e2' : vi === 5 ? '#ff9d3c' : '#ffe07a', 1); c.globalAlpha = 1;
    for (let i = 0; i < 4; i++) { const x = ((i * 233 + t * 1.6 - cam.x * .07) % (W + 140) + W + 140) % (W + 140) - 70, y = H * (.12 + i * 37 % 26 / 100); for (const [a, b, z] of [[-18, 4, 11], [0, 0, 16], [17, 4, 12]]) disc(x + a, y + b, z, '#ffffff', 1); } c.globalAlpha = 1;
    const fx = -((cam.x * .18 % 640) + 640) % 640, fy = base() - 128 + Math.min(26, (cam.y - alt(60)) * .05); c.globalAlpha = .8; for (let x = fx; x < W; x += 640) c.drawImage(art.far, Math.round(x), Math.round(fy)); c.globalAlpha = 1; box(c, st.far, 0, fy + 220, W, H);
  }
  /* a few slow flakes, petals, leaves or bubbles */
  function weather() {
    const k = st.k, up = k === 'whale' || k === 'shark', col = { bear: ['#ffffff'], swan: ['#ffffff', '#4a5168'], wolf: ['#7fb796', '#ffffff'], shark: ['#ffffff'], whale: ['#ffffff'], bull: ['#ff9d3c', '#ffffff'] }[k];
    bits.forEach((b, i) => { b.y += (up ? -.18 : .16) * b.s; if (b.y < 0) b.y += H; const par = ((b.x - cam.x * b.s * .4) % W + W) % W, z = b.s > .9 ? 4 : 3; box(c, col[i % col.length], par + Math.sin(t * .8 + b.q) * 8, b.y % H, z, z); });
  }
  function plant(pl) {
    const x = sx(pl.x), y = sy(alt(pl.x)) + 1, g = smooth(pl.g || 0), h = (12 + pl.s * 14) * g, sw = Math.sin(t * 1.6 + pl.x) * 1.5; if (x < -20 || x > W + 20) return;
    const col = { bear: ['#ffffff', '#f2705f'], swan: ['#ff9db0', '#ffffff'], wolf: ['#ffffff', '#ffd25e'], shark: ['#ff8b70', '#ffd25e'], whale: ['#5aa9e6', '#ffffff'], bull: ['#ff9d3c', '#f2555f'] }[st.k][Math.floor(pl.s * 1.99)];
    box(c, '#5fb277', x, y - h, 2, h); box(c, '#5fb277', x + 2, y - h * .5, 4 * g, 2); const X = x + sw + 1, Y = y - h, q = 4 * g; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) box(c, col, X + a * q - q / 2, Y + b * q - q / 2, q + 1, q + 1); box(c, '#fff3a8', X - q / 2, Y - q / 2, q, q);
  }
  function draw() {
    view.x = Math.round(cam.x / 2) * 2 + (shake ? Math.round((Math.random() - .5) * shake / 2) * 2 : 0); view.y = Math.round(cam.y / 3) * 3 + (shake ? Math.round((Math.random() - .5) * shake / 3) * 3 : 0); labels = []; for (const l of LY) l.clearRect(0, 0, W, H); c = LY[0]; c.drawImage(art.sky, 0, 0);
    backdrop(); weather(); c = LY[1];
    const put = d => { const im = art.decor[d.i], x = sx(d.x), h = im.height; if (x < -90 || x > W + 90) return; if (d.f) { c.save(); c.translate(x, 0); c.scale(-1, 1); c.drawImage(im, -im.width / 2 | 0, sy(alt(d.x)) - h + 3); c.restore(); } else c.drawImage(im, x - im.width / 2 | 0, sy(alt(d.x)) - h + 3); };
    decor.forEach(put);
    /* ground in one-pixel strips */
    for (let x = 0; x < W; x++) { const wx = x + view.x, y = sy(alt(wx)), u = ((Math.floor(wx) % 512) + 512) % 512; c.drawImage(art.ground, u, 0, 1, 260, x, y, 1, 260); }
    c = LY[2];
    /* price posts */
    const top = st.top || st.hi; for (let i = 0; i <= 4; i++) { const v = st.lo + (top - st.lo) * i / 4, x = capX(v); if (i === 4) continue; const X = sx(x), Y = sy(alt(x)); if (X < -40 || X > W + 40) continue; box(c, st.css.ink, X, Y - 17, 2, 18); if (!herd.some(h => Math.abs(sx(h.x) - X) < 34) && Math.abs(sx(p.x) - X) > 70) label(short(v), X + 1, Y - 24, st.css.ink, 2, '#ffffff'); }
    if (0) { const x = capX(Math.min(w.cap, top)), fh = W * S < 720 ? 118 : 158, X = sx(x) - 84, Y = sy(alt(x - 84)); box(c, st.css.ink, X, Y - fh, 2, fh + 1); const lab = short(w.cap >= 1000 ? Math.round(w.cap / 100) * 100 : w.cap), ww = lab.length * 6 + 8; for (let i = 0; i < ww; i++) box(c, st.css.acc, X + 2 + i, Y - fh + Math.sin(i * .16 - t * 5) * 2, 1, 20); label(lab, X + 2 + ww / 2, Y - fh + 10 + Math.sin(ww * .08 - t * 5) * 1.5, st.css.on, 4, st.css.acc); }
    for (const pl of w.plants[st.k] || []) plant(pl);
    for (const cd of candles) { const x = sx(cd.x), y = sy(alt(cd.x)) + 2; if (x < -20 || x > W + 20) continue; if (cd.down > 0) { const e = Math.min(1, cd.g) * Math.min(1, cd.down); if (e > .02) candle(x, y, Math.round((cd.h + 14) * smooth(e)), 14, true); } else candle(x + Math.round(Math.sin(t * 40) * cd.wob * 3), y, cd.h, 14, false); }
    if (vi < 5 && !asleep()) { const n = STAGES[vi + 1], x = sx(NX); if (x < W + 130) { if (woke) woke += .03; paint(sp2, n.k, { t, sleep: woke ? 0 : 1, mouth: woke && woke < 1.4 ? .6 : 0 }, { dim: woke ? '' : st.css.bg }); c.save(); c.translate(Math.round(x / 2) * 2, sy(alt(NX - 40)) + 3 - (woke ? Math.round(Math.abs(Math.sin(woke * 3.2)) * 16 * Math.max(0, 1.4 - woke / 2)) : 0)); c.drawImage(sp2.c, -OX, -OY); c.restore(); } }
    if (!open()) { for (let i = 0; i < 6; i++) { const x = WALL + 2 + i * 17; candle(sx(x) + Math.round(Math.sin(t * 50 + i) * wallHit * 3), sy(alt(x)) + 4, 104 + (i * 37 % 46) - i % 2 * 10, 15, false); } label(short(st.hi), sx(WALL + 40), sy(alt(WALL + 40)) - 76, st.css.ink, 7, '#ffffff'); label(vi === 5 ? 'BURN GATE' : 'WAKES THE ' + STAGES[vi + 1]?.name, sx(WALL + 40), sy(alt(WALL + 40)) - 52, st.css.ink, 3, '#ffffff'); }
    else for (let i = 0; i < 6; i++) { const x = WALL + 2 + i * 17; candle(sx(x), sy(alt(x)) + 4, 7 + i * 5 % 11, 15, true); }
    for (const q of falls) candle(sx(q.x), sy(q.a), q.h, 12, false);
    for (const q of rises) if (q.t > 0) { const e = Math.min(1, q.t * 5) * Math.min(1, (2.2 - q.t) * 2.5); candle(sx(q.x), sy(alt(q.x)) + 2, Math.round(q.h * smooth(e)), 12, true); }
    if (!asleep()) drawHerd();
    for (const q of ghosts) { c.globalAlpha = q.l * .9; c.save(); c.translate(sx(q.x), sy(q.a)); c.rotate(-q.r); c.scale(q.d * size(), size()); c.drawImage(sp.c, -OX, -OY - (SWIM[st.k] || 0)); c.restore(); } c.globalAlpha = 1;
    if (!p.hidden) { const bob = SWIM[st.k] && !asleep() ? Math.sin(t * 1.7) * 4 : 0; paint(sp, st.k === 'bull' && nap > 0 ? 'bull' : st.k, { t, sleep: asleep() || nap > 0 ? 1 : 0, ph: p.ph, go: p.go, air: !SWIM[st.k] && p.z > 6 ? 1 : 0, atk: Math.max(0, Math.sin(Math.min(1, Math.max(0, p.atk)) * Math.PI)), mouth: p.mouth, eat: p.eat, look: p.look, blink: p.blink > 0, happy: p.happy, flap: st.k === 'swan' ? (p.z > 2 || p.atk > 0 ? .5 + .5 * Math.sin(t * 13) : 0) : 0 }, { flat: hurt > .82 ? '#ff4a4a' : '', dim: asleep() ? st.css.bg : hurt > .1 || w.str < 22 ? '#ff8fa0' : '', rim: w.str > 80 ? '#ffffff' : w.frenzy > 0 && Math.sin(t * 9) > 0 ? '#ffffff' : st.rim }); c.save(); c.translate(Math.round(sx(p.x) / 2) * 2, sy(p.alt + p.z) + 3 + Math.round(bob / 3) * 3); c.rotate(-p.tilt + p.dir * hurt * -.28 + (w.str < 26 && p.go > .2 ? Math.sin(p.ph) * .05 : 0)); { const z = asleep() ? 1 : size(); c.scale(p.dir * z, z); } c.drawImage(sp.c, -OX, -OY - (asleep() ? 0 : SWIM[st.k] || 0)); c.restore(); }
    for (const q of tracks) { const x = sx(q.x), y = sy(alt(q.x)); c.globalAlpha = Math.min(1, q.l * 1.6); if (st.k === 'swan') { const r = (1 - q.l) * 26 + 4; box(c, '#ffffff', x - r, y + 2, r * 2, 1); } else if (SWIM[st.k]) { const r = 2 + (q.x % 3 | 0); box(c, st.k === 'whale' ? '#7dffd6' : '#d5fff7', x, y - q.z - (1 - q.l) * 34, r, r); } else { const d = st.rock[2]; box(c, d, x - 3, y + 1, st.k === 'bull' ? 3 : 6, 2); if (st.k === 'bull') box(c, d, x + 1, y + 1, 3, 2); else { box(c, d, x - 3 + q.d * 5, y, 2, 1); box(c, d, x + q.d * 6, y + 2, 2, 1); } } } c.globalAlpha = 1;
    for (const f of food) { const m = mouthAt[st.k], q = f.q, tx = p.x + p.dir * m[0] * size(), ta = p.alt + p.z - m[1] * size(), x = f.x0 + (tx - f.x0) * q, a = f.a0 + (ta - f.a0) * q + Math.sin(q * Math.PI) * 74; for (let i = 1; i < 5; i++) box(c, '#ffffff', sx(x - (tx - f.x0) * .03 * i), sy(a) + i, 1, 1); labels.push(['food', sx(x), sy(a), f.n]); }
    for (const q of parts) box(c, q.c, sx(q.x), sy(q.a), q.s, q.s);
    
    for (const q of pops) if (q.z) label('Z', sx(q.x + Math.sin(q.l * 3) * 8), sy(q.a + (2.6 - q.l) * 6), q.c, q.k * (4 - q.l), null); else if (q.k >= 3) label(q.s, Math.max(W * .5, Math.min(W * (W * S < 1000 ? .62 : .66), sx(q.x))), Math.max(26, sy(q.a)), q.c, q.k * 3 * (W * S < 720 ? .6 : 1), '#ffffff'); else if (q.l > .25) label(q.s, sx(q.x), sy(q.a), q.c, Math.max(2, q.k * 2), '#ffffff');
    const o = Ascii(cv, { back: LY[0].canvas, mid: LY[1].canvas, act: LY[2].canvas }, { cw: S * 2, ch: SY * 3, bg: st.css.bg, cam: [view.x / 2, -view.y / 3], spr: [Math.round(sx(p.x) / 2), Math.round(sy(p.alt + p.z) / 3)], ptr: ptr && [ptr.x / 2, ptr.y / 3], t });
    const kx = cv.width / W, ky = cv.height / H, u = kx / S; for (const l of labels) { if (l[0] === 'food') { o.save(); o.translate(l[1] * kx, l[2] * ky); o.scale(2.6 * u, 2.6 * u); foodIcon(o, l[3], 0, 0); o.restore(); } else { const z = Math.max(1, Math.round(l[4] * u)); text(o, l[0], l[1] * kx, l[2] * ky - 2.5 * z, l[3], z, l[5]); } }
    if (!asleep() && !w.busy) tags(o, kx, ky, u);
    hooks.bubble((sx(p.x) + p.dir * 24 + 34) * S, (sy(p.alt + p.z) - 176 * size()) * SY);
  }
  let heavy = false, odd = false, pace = .016;
  function loop(n) { raf = 0; if (!on) return; raf = requestAnimationFrame(loop); if (heavy && (odd = !odd)) return; const dt = Math.min(.12, (n - last) / 1000 || .016), k = Math.ceil(dt / .05); last = n; for (let i = 0; i < k; i++) DT.step(dt / k); draw(); pace += (dt - pace) * .04; if (pace > .042) heavy = true; }
  w.active = v => { on = v; if (v && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  w.still = n => { for (let i = 0; i < n; i++) DT.step(.033); draw(); };

  const at = e => { const b = cv.getBoundingClientRect(); return { x: (e.clientX - b.left) / S, y: (e.clientY - b.top) / SY }; };
  cv.parentElement.addEventListener('pointermove', e => { ptr = at(e); const near = Math.abs(ptr.x - sx(p.x)) < 66 && Math.abs(ptr.y - (sy(p.alt) - 80)) < 86; const hh = !asleep() && !near && w.herdAt(ptr); hoverH = hh ? hh.w : null; cv.style.cursor = hh ? 'pointer' : near ? 'grab' : 'crosshair'; });
  cv.parentElement.addEventListener('pointerleave', () => ptr = null);
  cv.addEventListener('click', e => {
    if (w.busy) return; if (asleep()) return hooks.shh(); const q = at(e), wx = q.x + view.x, a = view.y + base() - q.y; idle = 0; if (vi < 5 && !open() && Math.abs(wx - NX) < 90) return hooks.next();
    const hh = w.herdAt(q); if (hh) { w.pick(hh.w); hooks.holder(hh.w); return; } picked = null; hooks.holder(null);
    if (Math.abs(q.x - sx(p.x)) < 66 && Math.abs(q.y - (sy(p.alt + p.z) - 80)) < 86) return w.pet();
    const cd = candles.find(o => o.down <= 0 && Math.abs(o.x - wx) < 13 && a < alt(o.x) + o.h + 14);
    if (cd) { const s = cd.x > p.x ? -1 : 1; p.goal = cd.x + s * 72; p.act = () => { p.dir = -s; w.attack(); }; return; }
    if (wx > WALL - 12 && !open()) { p.goal = WALL - 80; p.act = () => { p.dir = 1; w.attack(); }; return; }
    if (a < alt(wx) + 26 && wx > 0) { const L = w.plants[st.k] || (w.plants[st.k] = []); for (let i = 0; i < 3; i++) L.push({ x: Math.round(wx + (i - 1) * 9 + Math.random() * 5), s: Math.random(), g: -i * .25 }); while (L.length > 90) L.shift(); burst(wx, alt(wx), 10, [st.css.acc, st.rock[0]], 50); hooks.sound('grow'); hooks.grew(); p.goal = wx - 50 * Math.sign(wx - p.x); return; }
    p.goal = Math.max(60, Math.min(WALL - 78, wx));
  });
  return w;
}
