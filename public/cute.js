/* The six climbers and the small holder animals. The drawings are SVG (critters.js, and Small below).
   They are redrawn here on a small canvas in any pose, and ascii.js turns that into characters. */
const K = 1, BW = 330, BH = 240, OX = 164, OY = 210;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const hex = h => { const n = parseInt(h.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; };
const blend = (a, b, t) => { const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16); return '#' + [16, 8, 0].map(s => Math.round((p >> s & 255) * (1 - t) + (q >> s & 255) * t).toString(16).padStart(2, '0')).join(''); };
const Z = .9, MOUTH = { bear: [100, 104], swan: [120, 68], wolf: [97, 113], shark: [100, 114], whale: [84, 128], bull: [100, 127] };
/* where thrown food lands */
const mouthAt = Object.fromEntries(Object.entries(MOUTH).map(([k, [x, y]]) => [k, [(x - 100) * Z, (y - 190) * Z]]));
/* three shades each, for the bits that fly around */
const P = Object.fromEntries(Object.entries({ bear: ['#b97b45', '#d79a5f', '#ffe6c4'], swan: ['#22304a', '#4a5168', '#69728d'], wolf: ['#5c6d88', '#93a3ba', '#eef3f8'], shark: ['#5a86a3', '#7fa9c4', '#f4fbff'], whale: ['#4b9fe0', '#74bdf5', '#eaf6ff'], bull: ['#c8431f', '#e4572e', '#ffdccb'] }).map(([k, v]) => [k, { 1: v, 2: v, 3: v }]));

const Ops = (() => {
  const cache = new Map(), num = s => +s || 0;
  const tr = s => [...(s || '').matchAll(/(translate|scale|rotate)\(([^)]*)\)/g)].map(m => [m[1], ...m[2].trim().split(/[\s,]+/).map(Number)]);
  const walk = n => [...n.children].map(c => {
    const a = k => c.getAttribute(k), t = tr(a('transform')); if (c.tagName === 'g') return { g: 1, cls: a('class') || '', t, k: walk(c) };
    const p = new Path2D(); if (c.tagName === 'path') p.addPath(new Path2D(a('d'))); else if (c.tagName === 'circle') p.arc(num(a('cx')), num(a('cy')), num(a('r')), 0, 6.284); else if (c.tagName === 'ellipse') p.ellipse(num(a('cx')), num(a('cy')), num(a('rx')), num(a('ry')), 0, 0, 6.284); else if (c.tagName === 'rect') p.rect(num(a('x')), num(a('y')), num(a('width')), num(a('height')));
    return { p, t, f: a('fill') === 'none' ? '' : a('fill'), s: a('stroke') || '', w: num(a('stroke-width')) };
  });
  return (key, make) => cache.get(key) || (cache.set(key, walk(new DOMParser().parseFromString(`<svg>${make()}</svg>`, 'text/html').querySelector('svg'))), cache.get(key));
})();
const LINE = '#47536f';
const PIVOT = { swan: [[44, 150]], wolf: [[140, 176]], shark: [[146, 172]], whale: [[152, 156]], bull: [[150, 152]] };
function run(g, list, o) {
  for (const n of list) {
    if (n.cls && (n.cls.includes('eo') && o.shut || n.cls.includes('es') && !o.shut || n.cls.includes('spout') && o.sleep)) continue;
    const t = n.t.length || n.g; if (t) g.save(); for (const [k, a, b, c] of n.t) k === 'translate' ? g.translate(a, b || 0) : k === 'scale' ? g.scale(a, b ?? a) : (g.translate(b || 0, c || 0), g.rotate(a * Math.PI / 180), g.translate(-(b || 0), -(c || 0)));
    if (n.g) { if (n.cls.startsWith('wag') && !o.sleep) { const p = PIVOT[o.kind]?.[o.i++]; if (p) { g.translate(...p); g.rotate(Math.sin(o.time * 2.6 + o.i * 2) * .07 * (o.i === 2 ? -1 : 1) + o.atk * (o.i === 2 ? .3 : -.3)); g.translate(-p[0], -p[1]); } } run(g, n.k, o); }
    else { if (n.f) { g.fillStyle = n.f; g.fill(n.p); } if (n.s) { g.strokeStyle = n.s === INK ? LINE : n.s; g.lineWidth = n.w * (o.lw || 1); g.stroke(n.p); } }
    if (t) g.restore();
  }
}
function makeSprite() { const c = document.createElement('canvas'); c.width = BW; c.height = BH; const g = c.getContext('2d'); g.lineJoin = g.lineCap = 'round'; return { c, g }; }
/* pose: ph and go walk, atk a little lunge, mouth 0..1, sleep, blink, happy, air */
function paint(sp, kind, s, opt = {}) {
  s = { sleep: 0, t: 0, ph: 0, go: 0, air: 0, atk: 0, mouth: 0, eat: 0, look: 0, blink: 0, happy: 0, ...s }; if (s.sleep) s.go = s.atk = s.air = s.mouth = 0;
  const g = sp.g, go = Math.min(1, s.go), art = s.sleep && kind === 'bull' ? 'bed' : kind, br = Math.sin(s.t * (s.sleep ? 1.3 : 2.4)) * (s.sleep ? .022 : .012);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, BW, BH); g.lineJoin = g.lineCap = 'round';
  g.translate(OX + s.atk * 13, OY - Math.abs(Math.sin(s.ph)) * 7 * go - s.atk * 6); g.rotate(Math.sin(s.ph) * .075 * go + s.atk * .2); g.scale(1 - br + s.eat * .03 - s.air * .04, 1 + br - s.eat * .04 * Math.abs(Math.sin(s.t * 14)) + s.air * .05); g.scale(Z, Z); g.translate(-100, -190);
  run(g, Ops(art, () => Critters.art(art, true)), { kind, shut: !!s.sleep || !!s.blink || s.happy > .25, sleep: s.sleep, time: s.t, atk: s.atk, i: 0, lw: .86 });
  const m = MOUTH[kind]; if (s.mouth > .22 && !s.sleep && kind !== 'shark') { g.beginPath(); g.ellipse(m[0], m[1] + 3, 9 + s.mouth * 3, 3 + s.mouth * 10, 0, 0, 6.284); g.fillStyle = '#a03a5c'; g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); }
  if (opt.dim || opt.flat) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = opt.flat ? .45 : s.sleep ? .3 : .16; g.fillStyle = opt.flat ? '#ff8fa0' : opt.dim; g.fillRect(0, 0, BW, BH); g.globalAlpha = 1; }
  return sp.c;
}

/* ---- holders: three small animals for each climber ---- */
const HERD = { bear: ['mouse', 'hedgehog', 'owl'], swan: ['duck', 'frog', 'chick'], wolf: ['sheep', 'squirrel', 'cat'], shark: ['turtle', 'starfish', 'octopus'], whale: ['penguin', 'seal', 'dog'], bull: ['pig', 'calf', 'hen'] };
const MANY = { mouse: 'mice', octopus: 'octopuses', sheep: 'sheep', calf: 'calves', starfish: 'starfish' }, many = k => MANY[k] || k + 's', FLOATS = {};
const Small = (() => {
  const S = `stroke="${INK}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"`, e = (x, y, a, b, f, o = S) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${o}/>`, p = (d, f = 'none', o = S) => `<path d="${d}" fill="${f}" ${o}/>`;
  const face = (y = 116, x = 27) => [100 - x, 100 + x].map(q => `<ellipse cx="${q}" cy="${y}" rx="8.500" ry="10.500" fill="${INK}"/><circle cx="${q + 3}" cy="${y - 4}" r="3.500" fill="#fff"/>`).join('') + e(100 - x - 14, y + 19, 10, 6, '#ff9db5', '') + e(100 + x + 14, y + 19, 10, 6, '#ff9db5', '');
  const feet = c => e(74, 184, 17, 9, c) + e(126, 184, 17, 9, c), blob = (c, top = 60) => p(`M100 ${top} C150 ${top} 168 100 168 135 C168 172 140 186 100 186 C60 186 32 172 32 135 C32 100 50 ${top} 100 ${top} Z`, c), belly = c => e(100, 156, 38, 26, c, '');
  const tri = (x, c, t = 0) => p(`M${x - 24} 82 L${x + t} 30 L${x + 24} 74 Z`, c), beak = c => p('M84 130 L116 130 L100 146 Z', c), nose = (y = 130) => `<ellipse cx="100" cy="${y}" rx="8" ry="6" fill="${INK}"/>`, snout = (c, y = 138) => e(100, y, 24, 16, c) + `<ellipse cx="92" cy="${y}" rx="4" ry="5.500" fill="${INK}"/><ellipse cx="108" cy="${y}" rx="4" ry="5.500" fill="${INK}"/>`;
  return {
    mouse: c => p('M160 160 C196 160 196 126 182 112') + feet('#ffc3d6') + e(52, 62, 29, 29, c) + e(148, 62, 29, 29, c) + e(52, 63, 15, 15, '#ffc3d6', '') + e(148, 63, 15, 15, '#ffc3d6', '') + blob(c) + belly('#ffffff') + face() + `<circle cx="100" cy="132" r="7" fill="#ff86a6"/>`,
    hedgehog: c => feet('#e0b48c') + p('M20 130 L12 104 L32 96 L30 70 L54 68 L62 44 L84 52 L100 32 L116 52 L138 44 L146 68 L170 70 L168 96 L188 104 L180 130 L186 156 L160 178 H40 L14 156 Z', c) + p('M100 88 C140 88 154 112 154 138 C154 170 132 184 100 184 C68 184 46 170 46 138 C46 112 60 88 100 88 Z', '#ffe9d2') + face(130, 23) + nose(144),
    owl: c => feet('#ffb84d') + p('M46 84 L42 36 L84 60 Z', c) + p('M154 84 L158 36 L116 60 Z', c) + blob(c) + belly('#fff0da') + e(72, 112, 25, 25, '#fff') + e(128, 112, 25, 25, '#fff') + `<circle cx="74" cy="113" r="11" fill="${INK}"/><circle cx="126" cy="113" r="11" fill="${INK}"/>` + p('M90 126 L110 126 L100 142 Z', '#ffb84d'),
    turtle: c => feet('#a9dd95') + p('M20 160 C20 96 60 66 108 66 C156 66 186 104 186 160 Z', c) + p('M70 78 L84 116 L64 156 M138 74 L128 116 L148 156 M84 116 H128', 'none') + e(66, 134, 42, 38, '#c9efb4') + `<g transform="translate(-34 16)">${face(112, 19)}</g>`,
    duck: c => feet('#ff9d3c') + p('M150 150 C190 150 196 128 188 112 C176 120 164 120 154 118 Z', c) + blob(c) + face(108) + e(100, 132, 26, 12, '#ff9d3c') + p('M94 60 C88 40 106 32 112 42', 'none'),
    starfish: c => p('M100 30 C112 30 118 70 128 80 C142 84 184 78 188 92 C190 106 154 122 150 132 C150 148 170 180 156 188 C142 192 116 164 100 164 C84 164 58 192 44 188 C30 180 50 148 50 132 C46 122 10 106 12 92 C16 78 58 84 72 80 C82 70 88 30 100 30 Z', c) + face(112, 22) + p('M92 128 q8 8 16 0', 'none'),
    chick: c => feet('#ff9d3c') + e(30, 136, 14, 24, c, S + ' transform="rotate(20 30 136)"') + e(170, 136, 14, 24, c, S + ' transform="rotate(-20 170 136)"') + blob(c) + face() + beak('#ff9d3c') + p('M100 60 C96 40 108 34 114 44 M100 60 C92 46 82 44 80 52', 'none'),
    sheep: c => feet('#6d5776') + p('M44 160 C14 158 10 126 32 116 C18 92 40 70 62 78 C68 52 108 48 116 66 C136 50 166 66 162 92 C190 100 190 132 168 140 C172 170 136 182 118 168 C100 186 58 184 44 160 Z', c) + e(100, 126, 42, 38, '#ffe3d6') + e(50, 116, 16, 10, '#ffe3d6') + e(150, 116, 16, 10, '#ffe3d6') + face(120, 18) + p('M94 142 q6 6 12 0', 'none'),
    frog: c => feet(c) + e(62, 66, 25, 25, c) + e(138, 66, 25, 25, c) + blob(c, 70) + belly('#efffd6') + `<circle cx="63" cy="66" r="12" fill="${INK}"/><circle cx="137" cy="66" r="12" fill="${INK}"/><circle cx="67" cy="61" r="4" fill="#fff"/><circle cx="141" cy="61" r="4" fill="#fff"/>` + p('M70 116 Q100 140 130 116', 'none') + e(54, 118, 10, 6, '#ff9db5', '') + e(146, 118, 10, 6, '#ff9db5', ''),
    squirrel: c => p('M140 180 C200 184 206 116 178 92 C196 64 158 34 140 62 C126 90 150 120 134 150 Z', blend(c, '#ffffff', .25)) + feet('#8a5640') + tri(58, c, -10) + tri(142, c, 10) + blob(c) + belly('#fff0da') + face() + nose(),
    cat: c => p('M158 170 C196 170 198 130 184 112', 'none', S.replace('"9"', '"16"')) + feet('#ffffff') + tri(56, c, -8) + tri(144, c, 8) + blob(c) + belly('#ffffff') + p('M88 64 v16 M100 62 v18 M112 64 v16', 'none') + face() + `<path d="M93 128 h14 l-7 8 z" fill="#ff86a6"/>` + p('M34 128 h-16 M166 128 h16', 'none'),
    dog: c => feet('#ffffff') + blob(c) + p('M58 66 C22 60 14 112 34 132 C56 128 62 92 72 74 Z', '#a9795f') + p('M142 66 C178 60 186 112 166 132 C144 128 138 92 128 74 Z', '#a9795f') + face() + nose(134) + p('M100 142 v8 M88 152 q12 10 24 0', 'none'),
    penguin: c => feet('#ff9d3c') + e(28, 136, 12, 28, c, S + ' transform="rotate(16 28 136)"') + e(172, 136, 12, 28, c, S + ' transform="rotate(-16 172 136)"') + blob(c) + p('M100 92 C116 74 152 86 148 128 C146 164 126 178 100 178 C74 178 54 164 52 128 C48 86 84 74 100 92 Z', '#fff', '') + face() + beak('#ff9d3c'),
    octopus: c => p('M44 134 C30 170 20 176 14 166 M66 150 C62 184 48 192 40 184 M134 150 C138 184 152 192 160 184 M156 134 C170 170 180 176 186 166 M100 152 V186', 'none', S.replace('"9"', '"30"')) + p('M44 134 C30 170 20 176 14 166 M66 150 C62 184 48 192 40 184 M134 150 C138 184 152 192 160 184 M156 134 C170 170 180 176 186 166 M100 152 V186', 'none', `stroke="${c}" stroke-width="15" stroke-linecap="round"`) + p('M100 34 C150 34 164 74 160 108 C158 146 134 158 100 158 C66 158 42 146 40 108 C36 74 50 34 100 34 Z', c) + face(104) + p('M91 124 q9 9 18 0', 'none'),
    seal: c => p('M150 176 C176 184 192 172 196 156 C182 154 166 156 156 162 Z', c) + e(42, 176, 26, 11, c, S + ' transform="rotate(12 42 176)"') + blob(c, 54) + belly('#f3f8ff') + face(110) + e(100, 132, 20, 13, '#ffffff') + nose(126) + p('M66 130 H48 M134 130 H152', 'none'),
    pig: c => p('M166 140 C184 138 188 122 176 120', 'none') + feet('#ff9db5') + p('M44 84 L40 44 L82 62 Z', c) + p('M156 84 L160 44 L118 62 Z', c) + blob(c) + face(110) + snout('#ff9db5'),
    calf: c => feet('#6d4436') + p('M56 74 L46 44 L74 56 Z', '#fff3d1') + p('M144 74 L154 44 L126 56 Z', '#fff3d1') + e(24, 98, 20, 11, c) + e(176, 98, 20, 11, c) + blob(c) + p('M118 62 C152 62 162 92 158 112 C138 116 118 100 118 62 Z', '#b97a59', '') + face(108) + snout('#ffc9d4'),
    hen: c => feet('#ff9d3c') + p('M160 150 C196 140 196 104 184 92 C176 108 164 112 154 112 Z', c) + p('M80 62 C72 36 92 30 98 44 C102 26 124 30 118 48 C134 44 136 60 122 66 Z', '#ff6f7f') + blob(c) + face() + beak('#ffb84d') + e(100, 154, 8, 10, '#ff6f7f')
  };
})();
const SKIN = { mouse: ['#d9d8ea', '#f3e2d0', '#c6cbe6'], hedgehog: ['#b98a6c', '#a58fae', '#c79a63'], owl: ['#d2ab86', '#c3b1e0', '#e3c08f'], turtle: ['#7cc28a', '#7fbfc9', '#d9b36a'], duck: ['#ffffff', '#ffe27a', '#d6ecff'], starfish: ['#ffb28a', '#ff9db5', '#ffd76b'], chick: ['#ffe27a', '#ffd0a0', '#fff3c4'], sheep: ['#ffffff', '#ffe3ee', '#e9e2ff'], frog: ['#a9dd7e', '#8fd9b6', '#d3e47a'], squirrel: ['#e59a5e', '#c98a6a', '#f0b37e'], cat: ['#ffc98f', '#d9d8ea', '#fff0da'], dog: ['#f7e3c8', '#ffffff', '#e8c39a'], penguin: ['#7687bd', '#6fa9cf', '#8d7cc0'], octopus: ['#e3a8f0', '#ffa8b8', '#a8c8ff'], seal: ['#c3d2e4', '#d8d0ee', '#b4d8e6'], pig: ['#ffbdd0', '#ffd0c0', '#f7b0d8'], calf: ['#ffffff', '#ffe9d2', '#f0dfd0'], hen: ['#ffffff', '#ffe3b8', '#f0cfb8'] };
const hash = w => { let h = 7; for (const c of w) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const critCache = new Map(), CW = 96, CH = 84, CX = 48, CY = 76;
function critter(kind, coat, frame) {
  const c0 = SKIN[kind][coat % 3], key = kind + coat % 3 + '|' + frame; let c = critCache.get(key); if (c) return c; c = document.createElement('canvas'); c.width = CW; c.height = CH; const g = c.getContext('2d'), a = frame * Math.PI / 2; g.lineJoin = g.lineCap = 'round';
  g.translate(CX, CY - Math.abs(Math.sin(a)) * 4); g.rotate(Math.sin(a) * .1); g.scale(.42, .42); g.translate(-100, -190); run(g, Ops('s' + kind + c0, () => Small[kind](c0)), { i: 0, lw: .62 }); critCache.set(key, c); return c;
}
const tokens = n => n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 1 : 2).replace(/\.0+$/, '') + 'M' : n >= 1e3 ? (n / 1e3).toFixed(n >= 1e5 ? 0 : 1).replace(/\.0$/, '') + 'K' : Math.round(n) + '';
const addr = w => w.slice(0, 4) + '…' + w.slice(-4);

/* ---- small, soft sounds. Off until the visitor turns them on ---- */
const CRY = { bear: .7, swan: .6, wolf: 1, shark: .6, whale: 1.2, bull: .9 };
const Cries = (() => {
  const note = (c, out, t, f, f2, d, g, type = 'sine') => { const o = c.createOscillator(), e = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); e.gain.setValueAtTime(.0001, t); e.gain.exponentialRampToValueAtTime(g, t + .03); e.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(e).connect(out); o.start(t); o.stop(t + d + .05); };
  const SING = { bear: [[180, 140, .3, 0], [170, 210, .35, .3]], swan: [[520, 640, .12, 0, 'triangle'], [600, 480, .22, .16, 'triangle']], wolf: [[330, 560, .3, 0], [560, 420, .5, .28]], shark: [[260, 180, .1, 0, 'triangle'], [260, 180, .1, .14, 'triangle'], [180, 120, .2, .28, 'triangle']], whale: [[190, 330, .6, 0], [330, 240, .55, .55]], bull: [[150, 200, .3, 0, 'triangle'], [200, 160, .5, .28, 'triangle']] };
  return { play(c, out, k, t, z = 1, g = 1) { for (const [a, b, d, at, ty] of SING[k]) note(c, out, t + at, a, b, d, .16 * g, ty); }, thud: (c, out, t, f, d, g) => note(c, out, t, f, f * .5, d, g * .15), puff: () => {} };
})();
