/* Full-screen eye for each animal. One colour per character cell. */
const EYE = {
  bear: { iris: ['#6b2e06', '#ffa21f', '#fff0a0'], ball: '#2a0f0a', hide: ['#2e120b', '#7a3d22', '#d98a54'], tex: 'fur', tilt: .06, h: [.46, .36], r: .4, pupil: 'round', at: [64, -63] },
  swan: { iris: ['#6e0016', '#ff2448', '#ffb8c6'], ball: '#3a0010', hide: ['#07050c', '#211b30', '#5f5480'], tex: 'feather', tilt: -.03, h: [.5, .46], r: .47, pupil: 'round', at: [43, -87] },
  wolf: { iris: ['#8a4a00', '#ffc42e', '#fffbd0'], ball: '#1c1420', hide: ['#2a3560', '#8c9ccb', '#f4f8ff'], tex: 'fur', tilt: -.2, h: [.4, .33], r: .38, pupil: 'round', at: [58, -66] },
  shark: { iris: ['#5c0c08', '#ff4a3c', '#ffd8cc'], ball: '#050a0e', hide: ['#1a3a48', '#4f7f92', '#a9d6dc'], tex: 'smooth', tilt: .02, h: [.44, .42], r: .43, pupil: 'slit', at: [59, -39] },
  whale: { iris: ['#05584c', '#5cf5c8', '#f0fffa'], ball: '#0a1040', hide: ['#121c70', '#3a55d0', '#8fb0ff'], tex: 'fold', tilt: .05, h: [.38, .36], r: .36, pupil: 'bar', at: [38.6, -45] },
  bull: { iris: ['#07521f', '#22e866', '#a6ffbf'], ball: '#200806', hide: ['#360e08', '#8e2c18', '#e0683a'], tex: 'fur', tilt: .1, h: [.44, .38], r: .42, pupil: 'bar', at: [68, -61] }
};
const drawEye = (() => {
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, C = {}, H2 = (a, b) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  let cv, g, im;
  /* o: open 0..1, pupil size, look x/y, zoom, glow, t */
  return (k, W, H, o) => {
    if (!cv) { cv = document.createElement('canvas'); g = cv.getContext('2d'); } if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; im = null; } if (!im) im = g.createImageData(W, H);
    const e = EYE[k], c = C[k] || (C[k] = { i: e.iris.map(rgb), h: e.hide.map(rgb), b: rgb(e.ball) }), A = 1.43, S = Math.min(W * .41, H * A * .74) * o.zoom, ct = Math.cos(e.tilt), sn = Math.sin(e.tilt), D = im.data, op = o.open, h1 = e.h[0] * .84, h2 = e.h[1], R = e.r * 1.14, pr = R * o.pupil; let n = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++, n += 4) {
      const X = (x + .5 - W / 2) / S, Y = (y + .5 - H * .5) * A / S, u = X * ct + Y * sn, v = Y * ct - X * sn, q = 1 - u * u, arch = q > 0 ? Math.pow(q, .72) : 0, shut = .15 * arch, yt = shut + (-h1 * arch - shut) * op, yb = shut + (h2 * arch - shut) * op; let r, gg, b;
      if (q > 0 && v > yt && v < yb) {
        const dx = u - o.lx, dy = v - o.ly, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), top = Math.min(1, (v - yt) / (.2 * op + .02)); let p;
        if (e.pupil === 'slit') p = Math.hypot(dx / (pr * .42), dy / (R * .9)); else if (e.pupil === 'bar') p = Math.max(Math.abs(dx) / (pr * 1.45), 0) ** 2.6 + Math.max(Math.abs(dy) / (pr * .62), 0) ** 2.6; else p = d / pr;
        if (p < 1) { r = 4; gg = 3; b = 6; const cx = (dx + pr * .5) / (pr * 1), gy = -dy / pr, bar = Math.floor(cx * 7); if (bar >= 0 && bar < 7 && cx * 7 % 1 < .66) { const hh = -.35 + bar * .13 + H2(bar, 3) * .1; if (gy > hh - .32 && gy < hh + .06) { r = 25 * o.glow + 8; gg = 150 * o.glow + 12; b = 80 * o.glow + 10; } } }
        else if (d < R) { const f = d / R, st = H2(Math.floor((a + 3.15) * 17), 5) * .5 + H2(Math.floor((a + 3.15) * 41), Math.floor(f * 5)) * .5, m = f > .9 ? 0 : (1 - Math.abs(f - .55) * 1.1) * .55 + st * .6, I = c.i; if (m < .5) { const w = m * 2; r = I[0][0] + (I[1][0] - I[0][0]) * w; gg = I[0][1] + (I[1][1] - I[0][1]) * w; b = I[0][2] + (I[1][2] - I[0][2]) * w; } else { const w = Math.min(1, (m - .5) * 1.7); r = I[1][0] + (I[2][0] - I[1][0]) * w; gg = I[1][1] + (I[2][1] - I[1][1]) * w; b = I[1][2] + (I[2][2] - I[1][2]) * w; } const l = .55 + .6 * o.glow; r *= l; gg *= l; b *= l; }
        else { const w = .8 + .5 * H2(x, y); r = c.b[0] * w; gg = c.b[1] * w; b = c.b[2] * w; }
        const s = .25 + .75 * top; r *= s; gg *= s; b *= s; if (Math.hypot(dx + R * .36, (dy + R * .4)) < R * .17 || Math.hypot(dx - R * .4, dy - R * .36) < R * .07) { r = gg = b = 255; }
      } else {
        const el = q > 0 ? (v <= yt ? yt - v : v - yb) : Math.hypot(Math.abs(u) - 1, v - .02), rr = Math.hypot(u, v), a = Math.atan2(v, u); let m;
        if (e.tex === 'fur') { const flow = a + Math.sin(rr * 5 + a * 2) * .06, s1 = Math.floor(flow * 34), len = Math.floor(rr * 6.5 + H2(s1, 1) * 4); m = H2(s1, len) * .62 + H2(Math.floor(flow * 90), Math.floor(rr * 13)) * .38; }
        else if (e.tex === 'feather') { const sl = (v < yt ? -1 : 1) * (v - shut * .5) * 7.5 + Math.abs(u) * 1.7 + 20, row = Math.floor(sl), z = u * 5.4 + (row & 1) * .5 + 40, f = z - Math.floor(z), w = sl - row; m = w > .78 - Math.abs(f - .5) * .9 ? .92 : Math.abs(f - .5) < .06 ? .66 : .2 + H2(x, y) * .2; }
        else if (e.tex === 'fold') { m = .34 + .36 * Math.sin(el * 27 + Math.sin(u * 3) * 1.3) + H2(x, y) * .24; }
        else { m = .4 + H2(x, y) * .26 + (H2(x >> 2, y >> 2) > .93 ? .3 : 0) - (Math.abs(u) > 1.1 && u < 0 && Math.sin(u * 17 + v * 2) > .86 ? .5 : 0); }
        const brow = v < yt ? Math.exp(-((el - .3 - u * u * .1) ** 2) / .012) : 0; m = m * (1 - brow * .75) + (v < yt && el < .16 && el > .055 ? .22 : 0); if (el < .055) m = 0; m = Math.max(0, Math.min(1, m));
        const Q = c.h, w = m < .5 ? m * 2 : (m - .5) * 2, P0 = m < .5 ? Q[0] : Q[1], P1 = m < .5 ? Q[1] : Q[2], sh = Math.max(.1, 1 - Math.max(0, rr - .55) * .62) * (el < .055 ? .25 : 1) * (.5 + .5 * o.lit), gl = o.glow * op * Math.exp(-el * 5) * .75, I = c.i[1]; r = (P0[0] + (P1[0] - P0[0]) * w) * sh + I[0] * gl; gg = (P0[1] + (P1[1] - P0[1]) * w) * sh + I[1] * gl; b = (P0[2] + (P1[2] - P0[2]) * w) * sh + I[2] * gl;
      }
      D[n] = r; D[n + 1] = gg; D[n + 2] = b; D[n + 3] = o.show == null || H2(x + 9, y + 5) < o.show ? 255 : 0;
    }
    g.putImageData(im, 0, 0); return cv;
  };
})();
