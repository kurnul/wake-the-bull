/* Six climbers, drawn as shapes and rasterised straight to pixels.
   Every shape is filled with a palette id, then one lighting pass shades the lot. */
const K = 1.24, BW = 248, BH = 186, OX = 122, OY = 159;
const ids = new Uint8Array(BW * BH);
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
let warp = null;

function poly(p, id) {
  p = p.map(q => { const [x, y] = warp ? warp(q[0], q[1]) : q; return [x * K, y * K]; });
  let y0 = 1e9, y1 = -1e9;
  for (const q of p) { if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }
  y0 = Math.max(0, Math.floor(y0 + OY)); y1 = Math.min(BH - 1, Math.ceil(y1 + OY));
  for (let y = y0; y <= y1; y++) {
    const yy = y + .5 - OY, xs = [];
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > yy) !== (b[1] > yy)) xs.push(a[0] + (yy - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const a = Math.max(0, Math.round(xs[k] + OX)), b = Math.min(BW, Math.round(xs[k + 1] + OX));
      for (let x = a; x < b; x++) ids[y * BW + x] = id;
    }
  }
}
function curve(p, id, n = 5) {
  const o = [], L = p.length;
  for (let i = 0; i < L; i++) {
    const a = p[(i + L - 1) % L], b = p[i], c = p[(i + 1) % L], d = p[(i + 2) % L];
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      o.push([0, 1].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3)));
    }
  }
  poly(o, id);
}
function disc(x, y, rx, ry, id, rot = 0) {
  const p = [], c = Math.cos(rot), s = Math.sin(rot);
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, u = Math.cos(a) * rx, v = Math.sin(a) * ry; p.push([x + u * c - v * s, y + u * s + v * c]); }
  poly(p, id);
}
function limb(x1, y1, r1, x2, y2, r2, id) {
  const a = Math.atan2(y2 - y1, x2 - x1), p = [];
  for (let i = 0; i <= 6; i++) { const t = a + Math.PI / 2 + i / 6 * Math.PI; p.push([x1 + Math.cos(t) * r1, y1 + Math.sin(t) * r1]); }
  for (let i = 0; i <= 6; i++) { const t = a - Math.PI / 2 + i / 6 * Math.PI; p.push([x2 + Math.cos(t) * r2, y2 + Math.sin(t) * r2]); }
  poly(p, id);
}
/* rotate a group of points about a pivot */
const rot = (px, py, a) => { const c = Math.cos(a), s = Math.sin(a); return (x, y) => [px + (x - px) * c - (y - py) * s, py + (x - px) * s + (y - py) * c]; };
function withWarp(f, fn) { const o = warp; warp = o ? (x, y) => o(...f(x, y)) : f; fn(); warp = o; }

/* two-part leg. ph = gait phase, bend<0 bends back like a hock */
function leg(hx, hy, len, r, ph, o, id, foot) {
  const sw = Math.sin(ph) * o.stride, lift = Math.max(0, Math.cos(ph)) * o.lift;
  const fx = hx + sw + (o.air ? (hx > 0 ? 12 : -12) : 0), fy = -lift - (o.air ? 7 : 0) - 3;
  const kx = (hx + fx) / 2 + o.knee * (1 + lift * .1), ky = (hy + fy) / 2;
  limb(hx, hy, r, kx, ky, r * .74, id);
  limb(kx, ky, r * .74, fx, fy, r * .6, id);
  foot(fx, fy);
}

const P = {
  bear: { 1: ['#5c2a1a', '#9c5433', '#eb9a62'], 2: ['#3a1710', '#612c1c', '#7d3d27'], 3: ['#b57a50', '#efb989', '#ffe2bd'], 4: ['#0c0507', '#160a0c', '#2c1518'], 5: ['#ffcf4a', '#ffcf4a', '#fff2b0'], 6: ['#d9cbb8', '#fff4e2', '#ffffff'], 7: ['#7a1220', '#c42338', '#ff5e63'] },
  swan: { 1: ['#07050c', '#1a1624', '#4d4466'], 2: ['#040308', '#100c18', '#241d33'], 3: ['#8f0d2c', '#e3193f', '#ff6b7d'], 4: ['#2a2338', '#3d3452', '#8d80ad'], 5: ['#ff2b4f', '#ff2b4f', '#ffffff'], 6: ['#ffffff', '#ffffff', '#ffffff'] },
  wolf: { 1: ['#5a6a9c', '#a3b2dd', '#f0f5ff'], 2: ['#36426c', '#62739f', '#7a8cc0'], 3: ['#a9b8df', '#e9f0ff', '#ffffff'], 4: ['#0b1024', '#161d3a', '#2b3560'], 5: ['#ffc83d', '#ffc83d', '#fff3bd'], 6: ['#e6ecff', '#ffffff', '#ffffff'], 7: ['#8c2740', '#d1475f', '#ff8597'] },
  shark: { 1: ['#2f5a6c', '#6b9db2', '#cdf3f5'], 2: ['#214857', '#447687', '#5b93a5'], 3: ['#8fb7bb', '#e6f7f2', '#ffffff'], 4: ['#06141c', '#0a1d27', '#12303e'], 5: ['#ff5a4d', '#ff5a4d', '#ffd0c4'], 6: ['#ffffff', '#ffffff', '#ffffff'], 7: ['#7a1220', '#c4313d', '#ff6b62'] },
  whale: { 1: ['#2636a6', '#5474ec', '#a8c2ff'], 2: ['#1b277f', '#3a51c4', '#4c66dc'], 3: ['#8fa9f2', '#d8e6ff', '#ffffff'], 4: ['#070b38', '#0d1450', '#1b277f'], 5: ['#7dffd6', '#7dffd6', '#ffffff'], 6: ['#7dffd6', '#7dffd6', '#e0fff5'], 7: ['#2b1a66', '#4a2d9c', '#7a55d6'] },
  bull: { 1: ['#5e1a10', '#a83420', '#ff9a5a'], 2: ['#47130a', '#742410', '#8f3015'], 3: ['#a07a55', '#e8cba0', '#fff3d6'], 4: ['#2a0c08', '#43140c', '#6b2616'], 5: ['#3dff7c', '#3dff7c', '#ffffff'], 6: ['#d8c39a', '#fff6e0', '#ffffff'], 7: ['#b06a00', '#ffc21a', '#fff0a0'] }
};

const DRAW = {
  bear(s) {
    const o = { stride: 11 * s.go, lift: 7 * s.go, knee: 3, air: s.air }, z = s.sleep, b = z ? 17 + Math.sin(s.t * 1.2) * 1.6 : Math.sin(s.t * 2.2) * .9 + Math.sin(s.ph * 2) * s.go, up = s.atk;
    const paw = id => (x, y) => { disc(x + 4, y, 9, 4.6, id); if (id === 1) for (const k of [8, 11, 14]) disc(x + k - 1, y + 2, 1.3, 1.4, 6); };
    if (!z) leg(-24, -28, 0, 12, s.ph + 2.6, o, 2, paw(2));
    withWarp(rot(-34, -12, -up * .55), () => {
      if (!z) leg(34, -28, 0, 11, s.ph + 5.6, o, 2, paw(2));
      disc(-51, -44 + b, 5, 5, 1);
      curve([[-50, -40], [-42, -56], [-20, -61], [2, -61], [20, -71], [38, -65], [48, -48], [42, -28], [20, -17], [-14, -17], [-42, -20]].map(([x, y]) => [x, y + b]), 1);
      curve([[-24, -19], [0, -23], [26, -21], [14, -15], [-12, -14]].map(([x, y]) => [x, y + b]), 2);
      if (z) { limb(30, -9, 11, 70, -5, 6, 2); paw(2)(66, -4); }
      withWarp(z ? (q => (x, y) => { const v = q(x, y); return [v[0] + 2, v[1] + 9]; })(rot(38, -35, .34)) : rot(38, -52, s.look * .35 - up * .25), () => {
        const y = b - 1;
        disc(43, -73 + y, 6, 6, 1); disc(43, -72 + y, 3, 3, 3);
        curve([[34, -70 + y], [48, -76 + y], [62, -69 + y], [68, -56 + y], [58, -42 + y], [40, -36 + y], [30, -50 + y]], 1);
        const m = s.mouth * 9;
        if (m > .6) { curve([[54, -50 + y], [80, -50 + y], [77, -45 + y + m * .7], [58, -42 + y + m * .5]], 7); }
        limb(56, -46 + y + m * .5, 5, 73, -46 + y + m, 3.4, 3);
        limb(58, -55 + y, 8, 75, -53 + y, 5.4, 3);
        if (m > 2) for (const x of [66, 71, 76]) poly([[x, -49 + y], [x + 3.5, -49 + y], [x + 1.7, -44.5 + y]], 6);
        disc(79, -57 + y, 4, 3.2, 4);
        disc(56, -73 + y, 6, 5.6, 1); disc(56.5, -72 + y, 3, 2.8, 3);
        if (s.blink) disc(63, -61 + y, 3, .9, 4); else { disc(63, -62 + y, 4.6, 4, 4); disc(64, -62 + y, 2.4, 2.4, 5); }
        limb(58, -67 + y, 1.6, 66, -65 + y, 1.3, 2);
      });
      if (z) { limb(20, -11, 12, 52, -5, 7, 1); paw(1)(52, -4); } else leg(24, -30, 0, 13, s.ph + 3.1, o, 1, paw(1));
    });
    if (z) { limb(-34, -13, 15, -8, -6, 8, 1); paw(1)(-6, -4); } else leg(-34, -30, 0, 14, s.ph, o, 1, paw(1));
  },
  swan(s) {
    const z = s.sleep, b = Math.sin(s.t * (z ? 1.1 : 1.8)) * 1.2, f = s.flap, k = s.atk;
    const wing = (id, id2, dx) => {
      const a = f * 1.75 + Math.sin(s.t * 1.8) * .03;
      withWarp(rot(12 + dx, -24, a), () => {
        curve([[16 + dx, -27 + b], [0 + dx, -37 + b], [-24 + dx, -36 + b], [-50 + dx - f * 12, -30 + b], [-60 + dx - f * 18, -22 + b], [-40 + dx, -17 + b], [-12 + dx, -12 + b], [8 + dx, -15 + b]], id);
        for (let i = 0; i < 4; i++) limb(-6 + dx - i * 5, -31 + b + i * 1.5 + 2, 1, -42 + dx - f * 12 + i * 5, -25 + b + i * 3.6, 1, id2);
      });
    };
    if (f > .06) wing(2, 1, 6);
    curve([[-58, -35 + b], [-42, -30 + b], [-18, -32 + b], [14, -29 + b], [31, -21 + b], [28, -8 + b], [8, 0], [-22, 0], [-42, -8 + b]], 1);
    curve([[26, -20 + b], [30, -14 + b], [18, -3], [2, 0], [14, -8 + b]], 2);
    const st = k * 26 + s.eat * 14, N = 15, q = z ? [[20, -18], [40, -28], [24, -52], [0, -38]] : [[20, -18], [48 + st * .4, -28], [14 + st * .7, -66 + st * .5], [38 + st, -84 + st * .9 + s.look * 5]];
    if (z) disc(20, -33, 15, 9, 2);
    let px, py;
    for (let i = 0; i <= N; i++) {
      const t = i / N, u = 1 - t, x = u * u * u * q[0][0] + 3 * u * u * t * q[1][0] + 3 * u * t * t * q[2][0] + t * t * t * q[3][0], y = b + u * u * u * q[0][1] + 3 * u * u * t * q[1][1] + 3 * u * t * t * q[2][1] + t * t * t * q[3][1];
      if (i) limb(px, py, 9 - i * .3, x, y, 8.6 - i * .3, 1); px = x; py = y;
    }
    withWarp(z ? (x, y) => [2 * px - x, y + (px - x) * -.32] : rot(px, py, s.look * .3), () => {
      disc(px + 3, py - 1, 9, 7, 1);
      const m = s.mouth * 6;
      poly([[px + 9, py + 1], [px + 24, py + 3 + m], [px + 9, py + 5]], 3);
      poly([[px + 7, py - 5], [px + 14, py - 4], [px + 28, py + 1 - m * .3], [px + 25, py + 3 - m * .2], [px + 9, py + 3]], 3);
      disc(px + 20, py - .5, 1.6, 1, 6);
      disc(px + 9, py - 3, 2.6, 3, 4);
      if (s.blink) limb(px + 3, py - 2, .9, px + 7, py - 2, .9, 4); else disc(px + 5, py - 3, 2, 2, 5);
    });
    wing(1, 4, 0);
  },
  wolf(s) {
    const o = { stride: 14 * s.go, lift: 9 * s.go, knee: 1, air: s.air }, z = s.sleep, b = z ? 24 + Math.sin(s.t * 1.2) * 1.4 : Math.sin(s.t * 2.6) * .7 + Math.sin(s.ph * 2) * 1.4 * s.go, h = s.atk;
    const paw = id => (x, y) => disc(x + 3, y + .5, 6, 3, id);
    const hind = (hx, ph, id) => { const w = Math.sin(ph) * o.stride, l = Math.max(0, Math.cos(ph)) * o.lift, fx = hx + w - 2 + (s.air ? -14 : 0), fy = -3 - l - (s.air ? 8 : 0); limb(hx, -36, 10, hx + 6 + w * .3, -22 - l * .4, 6, id); limb(hx + 6 + w * .3, -22 - l * .4, 5, hx - 4 + w * .8, -13 - l, 3.6, id); limb(hx - 4 + w * .8, -13 - l, 3.6, fx, fy, 3.2, id); paw(id)(fx, fy); };
    if (z) { limb(26, -8, 7, 70, -4, 4, 2); paw(2)(70, -3); } else { hind(-24, s.ph + 2.8, 2); leg(28, -34, 0, 6.5, s.ph + 5.6, o, 2, paw(2)); }
    const wag = Math.sin(s.t * (3 + s.happy * 12)) * (3 + s.happy * 6);
    if (z) { curve([[-32, -24], [-54, -24], [-74, -14], [-78, -4], [-60, -1], [-34, -4]], 1); curve([[-70, -16], [-80, -8], [-76, -1], [-64, -2]], 3); } else { curve([[-34, -48 + b], [-50, -48 + b + wag * .4], [-68, -36 + wag], [-80, -20 + wag], [-66, -20 + wag], [-50, -28 + wag * .5], [-36, -36 + b]], 1);
    curve([[-78, -24 + wag], [-81, -18 + wag], [-68, -20 + wag], [-70, -27 + wag]], 3); }
    curve([[-42, -44], [-32, -54], [-8, -53], [14, -58], [32, -54], [38, -40], [28, -26], [8, -29], [-14, -33], [-32, -28]].map(([x, y]) => [x, y + b]), 1);
    curve([[6, -30], [22, -26], [34, -32], [36, -42], [22, -36]].map(([x, y]) => [x, y + b]), 3);
    withWarp(rot(28, -50 + b, z ? .5 : -h * .95 + s.look * .3), () => {
      const y = b;
      curve([[2, -58 + y], [16, -73 + y], [36, -78 + y], [50, -70 + y], [50, -56 + y], [40, -40 + y], [28, -31 + y], [18, -42 + y]], 1);
      poly([[16, -66 + y], [7, -67 + y], [15, -58 + y]], 1); poly([[21, -40 + y], [14, -32 + y], [26, -34 + y]], 3);
      curve([[34, -58 + y], [46, -56 + y], [42, -42 + y], [32, -33 + y], [28, -44 + y]], 3);
      poly([[33, -72 + y], [32, -85 + y], [43, -75 + y]], 2);
      curve([[36, -73 + y], [48, -78 + y], [60, -71 + y], [60, -58 + y], [46, -53 + y], [36, -60 + y]], 1);
      const m = s.mouth * 8;
      if (m > .6) poly([[54, -58 + y], [76, -60 + y], [72, -55 + y + m], [55, -53 + y]], 7);
      limb(52, -55 + y + m * .3, 4.6, 71, -54.5 + y + m, 3.4, 3);
      curve([[54, -71 + y], [64, -69 + y], [79, -67 + y], [82, -62 + y], [79, -57 + y], [64, -56 + y], [54, -55 + y]], 1);
      curve([[56, -62 + y], [68, -62 + y], [79, -61 + y], [68, -57.5 + y], [56, -56 + y]], 3);
      if (m > 2) for (const x of [70, 74, 66]) poly([[x, -58 + y], [x + 3, -58 + y], [x + 1.5, -53.5 + y]], 6);
      disc(81, -66 + y, 3.4, 3, 4);
      poly([[41, -73 + y], [44, -88 + y], [54, -74 + y]], 1); poly([[45, -75 + y], [46.5, -83 + y], [51, -75 + y]], 2);
      if (s.blink || h > .5) limb(56, -67 + y, 1, 61, -66 + y, 1, 4); else { poly([[54, -69 + y], [62, -67 + y], [60, -64 + y], [55, -65 + y]], 4); disc(58.5, -66.6 + y, 1.8, 1.4, 5); }
    });
    if (z) { limb(-28, -11, 12, -4, -5, 5, 1); paw(1)(0, -3); limb(20, -9, 8, 58, -4, 4.4, 1); paw(1)(58, -3); } else { hind(-32, s.ph, 1); leg(22, -36, 0, 8.6, s.ph + 3.1, o, 1, paw(1)); }
  },
  shark(s) {
    const z = s.sleep, am = z ? 1.2 : 3 + s.go * 4, w = s.t * (z ? 1.1 : 5) + s.ph * .6, c = z ? -17 : -34;
    withWarp((x, y) => [x + s.atk * 6, y + c + Math.sin(w - x * .035) * am * Math.max(0, (48 - x) / 90) + (x > 30 && !z ? s.look * (x - 30) * .12 : 0) + (z ? -x * .05 : 0)], () => {
      if (!z) poly([[16, 10], [-6, 32], [-14, 34], [-4, 12]], 2);
      curve([[-66, -4], [-80, -22], [-94, -38], [-88, -16], [-80, -1], [-86, 14], [-92, 24], [-78, 14], [-64, 4]], 1, 4);
      poly([[-52, 5], [-60, 16], [-46, 9]], 1); poly([[-46, -7], [-54, -14], [-38, -9]], 1);
      curve([[84, -4], [66, -15], [38, -23], [6, -24], [-30, -14], [-66, -4], [-70, 0], [-64, 5], [-30, 12], [6, 19], [38, 18], [62, 11], [78, 5]], 1);
      curve([[78, 3], [60, 5], [30, 5], [-6, 7], [-36, 6], [-62, 3], [-30, 12], [6, 19], [38, 18], [62, 11]], 3);
      curve([[20, -20], [8, -40], [-6, -54], [-9, -52], [-8, -36], [-14, -19]], 1, 4);
      poly([[2, -30], [-6, -46], [-7, -34], [-10, -22]], 2);
      const m = s.mouth * 13 + 1.5;
      curve([[74, 5], [60, 5.5], [46, 6], [52, 10 + m * .55], [66, 8 + m * .75]], 7);
      for (let i = 0; i < 6; i++) { const x = 51 + i * 4; poly([[x, 5], [x + 3.6, 5], [x + 1.8, 9 + s.mouth * 2]], 6); if (s.mouth > .3) poly([[x, 9 + m * .62], [x + 3.4, 9 + m * .66], [x + 1.7, 5 + m * .55]], 6); }
      for (let i = 0; i < 4; i++) limb(30 - i * 5, -9 + i * .4, .9, 28 - i * 5, 4, .9, 4);
      disc(58, -5, 3.4, 3.2, 4); if (s.blink) disc(58, -5, 3.4, 1, 2); else disc(59, -5.4, 1.6, 1.6, 5);
      limb(74, -5, .8, 76, -4, .8, 4);
      if (z) curve([[22, 9], [2, 14], [-24, 19], [-26, 16], [-8, 9]], 1, 4); else curve([[22, 9], [6, 26], [-12, 40], [-16, 39], [-10, 24], [0, 9]], 1, 4);
    });
  },
  whale(s) {
    const z = s.sleep, am = z ? 1.4 : 3 + s.go * 3, w = s.t * (z ? .9 : 2.2) + s.ph * .35, c = z ? -27 : -42;
    withWarp((x, y) => [x, y + c + Math.sin(w - x * .022) * am * Math.max(.12, (70 - x) / 110) - s.atk * Math.max(0, x) * .14], () => {
      if (!z) curve([[34, 12], [28, 34], [14, 44], [12, 40], [18, 24], [22, 12]], 2, 4);
      const fl = Math.sin(w + 2.4) * 8;
      curve([[-66, -2], [-80, -16 + fl], [-96, -24 + fl], [-94, -14 + fl], [-84, -2 + fl * .5], [-93, 6 + fl], [-92, 14 + fl], [-78, 9 + fl], [-64, 4]], 1, 4);
      curve([[82, 0], [76, -15], [56, -26], [22, -31], [-14, -25], [-46, -10], [-70, -3], [-70, 4], [-44, 9], [-10, 21], [26, 28], [58, 24], [78, 13]], 1);
      const m = s.mouth * 9;
      curve([[83, 5], [62, 4], [40, 3], [22, 9], [-8, 13], [-34, 11], [-8, 22], [26, 29 + m * .5], [58, 25 + m], [79, 14 + m]], 3);
      if (m > .8) curve([[81, 3], [58, 3], [40, 5], [58, 5 + m * .9], [78, 6 + m]], 7);
      for (let i = 0; i < 5; i++) limb(68 - i * 2, 12 + i * 3 + m * .8, .8, 14 - i * 8, 13 + i * 2.6 + m * .2, .8, 2);
      limb(80, 2, 1, 42, 2.4, 1, 4);
      poly([[-26, -20], [-38, -30], [-40, -17]], 1);
      if (s.blink) limb(35, -2, 1, 42, -2, 1, 4); else disc(38, -3, 3.2, 2.8, 4); if (!s.blink) disc(38.6, -3.4, 1.4, 1.4, 5);
      for (const [x, y] of [[20, -20], [8, -14], [-8, -16], [-22, -8], [50, -17], [30, -24], [-38, -5], [62, -12], [-2, -22]]) if (Math.sin(s.t * 3 + x) > -.4) disc(x, y, 1.3, 1.2, 6);
      const a = z ? .75 : Math.sin(s.t * 1.8) * .22;
      withWarp(rot(18, 10, a), () => curve([[24, 8], [16, 24], [-2, 42], [-14, 48], [-14, 42], [-4, 26], [6, 9]], 1, 4));
    });
  },
  bull(s) {
    const o = { stride: 12 * s.go, lift: 9 * s.go, knee: 1, air: s.air }, z = s.sleep, b = z ? 20 + Math.sin(s.t * 1.2) * 1.6 : Math.sin(s.t * 2.4) * .9 + Math.sin(s.ph * 2) * 1.5 * s.go, k = s.atk;
    const hoof = id => (x, y) => poly([[x - 5, y - 4], [x + 5, y - 4], [x + 7, y + 3.4], [x - 5, y + 3.4]], id === 1 ? 4 : 4);
    const L = (x, p, r, id) => leg(x, -30, 0, r, s.ph + p, o, id, hoof(id));
    if (z) limb(34, -8, 8, 62, -5, 5, 2); else { L(-26, 2.8, 9, 2); L(32, 5.6, 8.5, 2); }
    const tw = Math.sin(s.t * (z ? 1 : 3)) * (z ? 2 : 6);
    limb(-49, -52 + b, 2.4, -60, -42 + b, 2, 1); limb(-60, -42 + b, 2, -62 + tw * .6, -24 + b, 1.6, 1); disc(-62 + tw * .7, -19 + b, 4, 6.5, 4);
    curve([[-52, -48], [-42, -61], [-18, -62], [4, -68], [22, -83], [42, -78], [54, -58], [48, -34], [28, -19], [0, -23], [-26, -26], [-48, -26]].map(([x, y]) => [x, y + b]), 1);
    curve([[20, -20], [36, -18], [52, -34], [52, -50], [38, -34]].map(([x, y]) => [x, y + b]), 2);
    withWarp(rot(44, -60 + b, z ? .3 : k * .55 + s.look * .25), () => {
      const y = b;
      curve([[52, -78 + y], [66, -86 + y], [84, -92 + y], [92, -104 + y], [95, -92 + y], [84, -80 + y], [66, -74 + y]], 3, 4);
      curve([[40, -76 + y], [56, -80 + y], [70, -72 + y], [76, -56 + y], [80, -44 + y], [72, -34 + y], [60, -38 + y], [48, -50 + y]], 1);
      poly([[44, -72 + y], [30, -77 + y], [32, -68 + y], [44, -64 + y]], 2);
      const m = s.mouth * 6;
      limb(64, -39 + y + m * .6, 5, 73, -36 + y + m, 4, 1);
      curve([[64, -48 + y], [76, -52 + y], [84, -44 + y], [81, -35 + y], [70, -34 + y]], 3);
      disc(79, -44 + y, 2, 1.6, 4);
      const g = 84 + 0; for (let i = 0; i <= 8; i++) { const a = -.6 + i / 8 * 3.6; disc(80 + Math.cos(a) * 5.4, -37 + y + Math.sin(a) * 5.4, 1.4, 1.4, 7); }
      curve([[46, -76 + y], [56, -88 + y], [72, -98 + y], [77, -112 + y], [82, -98 + y], [74, -86 + y], [60, -74 + y]], 6, 4);
      curve([[40, -78 + y], [52, -84 + y], [62, -76 + y], [56, -68 + y], [44, -66 + y]], 4);
      if (s.blink) limb(64, -61 + y, 1, 70, -60 + y, 1, 4); else { disc(67, -61 + y, 4.6, 3.8, 4); disc(68, -61 + y, 2.4, 2.4, 5); }
      limb(62, -66 + y, 1.6, 71, -63 + y, 1.3, 4);
    });
    if (z) { limb(-34, -13, 13, -8, -6, 7, 1); hoof(1)(-2, -4); limb(20, -10, 10, 46, -6, 6, 1); hoof(1)(52, -4); } else { L(-34, 0, 11, 1); L(24, 3.1, 11, 1); }
  }
};

const mouthAt = Object.fromEntries(Object.entries({ bear: [78, -50], swan: [66, -84], wolf: [78, -58], shark: [68, -28], whale: [76, -34], bull: [78, -38] }).map(([k, v]) => [k, v.map(n => n * K)]));
const rampCache = {};
const hex = h => { const n = parseInt(h.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; };
const blend = (a, b, t) => { const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16); return '#' + [16, 8, 0].map(s => Math.round((p >> s & 255) * (1 - t) + (q >> s & 255) * t).toString(16).padStart(2, '0')).join(''); };
function ramp(k, dim) { const key = k + (dim || ''); return rampCache[key] || (rampCache[key] = Object.fromEntries(Object.entries(P[k]).map(([i, r]) => [i, r.map(c => hex(dim ? blend(c, dim, .5) : c))]))); }

/* returns a canvas holding the lit sprite; feet at (OX, OY). opt.rim = edge light colour, opt.flat = silhouette colour */
function makeSprite() { const c = document.createElement('canvas'); c.width = BW; c.height = BH; const g = c.getContext('2d'); return { c, g, im: g.createImageData(BW, BH) }; }
function paint(sp, kind, s, opt = {}) {
  if (s.sleep) s = { ...s, blink: 1, go: 0, atk: 0, air: 0, flap: 0, mouth: .12 + .12 * Math.sin((s.t || 0) * 1.2) };
  s = { sleep: 0, t: 0, ph: 0, go: 0, air: 0, atk: 0, mouth: 0, eat: 0, look: 0, blink: 0, happy: 0, flap: 0, ...s };
  ids.fill(0); warp = null; DRAW[kind](s);
  const o = new Uint32Array(sp.im.data.buffer), R = ramp(kind, opt.dim), rim = opt.rim && hex(opt.rim), flat = opt.flat && hex(opt.flat);
  o.fill(0);
  for (let x = 0; x < BW; x++) {
    let top = 0;
    for (let y = 0; y < BH; y++) {
      const i = y * BW + x, id = ids[i];
      if (!id) { top = 0; continue; }
      top++;
      if (flat) { o[i] = flat; continue; }
      const r = R[id] || R[1], d = BAYER[(y & 3) * 4 + (x & 3)];
      let below = 1; while (below < 11 && y + below < BH && ids[i + below * BW]) below++;
      let c = r[1];
      if (id < 4) {
        if (top < 2 + d * 7) c = r[2];
        else if (below < 9 && below < 1 + d * 13) c = r[0];
      } else if (top < 2) c = r[2];
      const up = i - BW, l = ids[i - 1], rr = ids[i + 1];
      if (y && ids[up] && ids[up] !== id && id < 3 && ids[up] < 3) c = r[0];
      if (rim && (!ids[up] || (!l && y < OY - 38))) c = rim;
      o[i] = c;
    }
  }
  sp.g.putImageData(sp.im, 0, 0);
  return sp.c;
}
