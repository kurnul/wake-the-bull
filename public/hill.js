/* The hill: six steps, one animal on each, the bull in bed at the top. */
const STAGES = [
  { k: 'bear', name: 'Bear', the: 'the bear', market: 'Bear market', now: 'It’s a bear market.', lo: 0, hi: 1e4, c: '#cbbaf0', text: 'Prices are down and nobody wants to get out of bed.', say: ['I’m up, I’m up. Don’t expect a smile.', 'It’s cold down here. Let’s go wake the crab.'] },
  { k: 'crab', name: 'Crab', the: 'the crab', market: 'Sideways market', now: 'It’s a sideways market.', lo: 1e4, hi: 25e3, c: '#ffb9af', text: 'A bit up, a bit down, mostly sideways.', say: ['Left a bit. Right a bit. Done.', 'I only walk sideways. So does the price.'] },
  { k: 'bunny', name: 'Bunny', the: 'the bunny', market: 'Recovery', now: 'The market is recovering.', lo: 25e3, hi: 5e4, c: '#b9edca', text: 'The first real hops upward.', say: ['Hop! Did you see that one?', 'Small hops still count.'] },
  { k: 'fox', name: 'Fox', the: 'the fox', market: 'Uptrend', now: 'It’s an uptrend.', lo: 5e4, hi: 8e4, c: '#ffcf97', text: 'The clever ones have noticed, and prices keep climbing.', say: ['I got here early. Obviously.', 'Shh. Whales sleep lightly.'] },
  { k: 'whale', name: 'Whale', the: 'the whale', market: 'Big money', now: 'The big money is here.', lo: 8e4, hi: 1e5, c: '#b0dcfb', text: 'Big buyers are in, and they make a splash.', say: ['Careful, I splash.', 'One more step and he’s up.'] },
  { k: 'bull', name: 'Bull', the: 'the bull', market: 'Bull market', now: 'It’s a bull market!', lo: 1e5, hi: 15e4, c: '#ffe27d', text: 'Prices are flying, and he is finally awake.', say: ['GOOD MORNING!', 'Who set the alarm? I love it.'] }
];
const stageAt = cap => { let i = 0; STAGES.forEach((s, n) => { if (cap >= s.lo) i = n; }); return i; };
const Hill = (() => {
  const L = {
    wide: { w: 1440, h: 770, ys: [622, 562, 498, 428, 352, 268], size: [.8, .8, .8, .86, 1.02, 1.04], line: 15, sun: [1010, 640, 150, 74] },
    slim: { w: 400, h: 352, ys: [270, 242, 210, 176, 136, 92], size: [.31, .3, .31, .31, .31, .31], line: 7, sun: [215, 280, 40, 34] }
  };
  const k = n => '$' + n / 1000 + 'K', mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
  /* the path the market cap walks along */
  const path = (o, upto = 6) => { const s = o.w / 6; let d = `M0 ${o.ys[0]}`; for (let i = 0; i < upto; i++) { d += ` H${(i + 1) * s}`; if (i + 1 < upto) d += ` V${o.ys[i + 1]}`; } return d; };
  const spot = (o, cap) => { const i = stageAt(cap), s = o.w / 6, S = STAGES[i], f = Math.max(.02, Math.min(1, (cap - S.lo) / (S.hi - S.lo))); let len = 0; for (let n = 0; n < i; n++) len += s + o.ys[n] - o.ys[n + 1]; return { len: len + f * s, x: (i + f) * s, y: o.ys[i] }; };
  const animal = (o, i, awake) => { const s = o.w / 6, z = o.size[i], kind = i === 5 && !awake ? 'bed' : STAGES[i].k; return `<g class="spot" data-i="${i}" transform="translate(${(i + .5) * s} ${o.ys[i] - o.line * .35}) scale(${z})"><g class="mover"><g transform="translate(-100 -190)">${Critters.art(kind, awake)}${awake ? '' : `<g class="zz"><text x="${i === 5 ? 118 : 138}" y="${i === 5 ? 52 : i === 1 ? 62 : 30}">z</text><text x="${i === 5 ? 144 : 164}" y="${i === 5 ? 26 : i === 1 ? 36 : 4}">z</text></g>`}</g></g><rect class="hit" x="-110" y="-205" width="220" height="205" fill="transparent"/></g>`; };
  const cloud = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-60 20 C-86 20 -88 -14 -58 -14 C-54 -42 -12 -46 -2 -22 C14 -40 46 -28 44 -8 C74 -12 78 20 52 20 Z" fill="#fff"/>`;
  function svg(form, shown, cap) {
    const o = L[form], s = o.w / 6, big = form === 'wide', p = spot(o, cap), up = Math.min(1, (stageAt(cap) + (cap - STAGES[stageAt(cap)].lo) / (STAGES[stageAt(cap)].hi - STAGES[stageAt(cap)].lo)) / 6);
    return `<svg viewBox="0 0 ${o.w} ${o.h}" role="img" aria-label="A hill with six steps. ${STAGES[shown].name} is awake on step ${shown + 1}.">
    <g class="sun" style="transform:translateY(${(o.sun[2] - o.sun[1]) * up}px)"><circle cx="${o.sun[0]}" cy="${o.sun[1]}" r="${o.sun[3] * 1.5}" fill="#fff3c2" opacity=".7"/><circle cx="${o.sun[0]}" cy="${o.sun[1]}" r="${o.sun[3]}" fill="#ffe07a"/></g>
    <g class="clouds">${big ? cloud(800, 120, .9) + cloud(1060, 40, .65) + cloud(620, 330, .55) : cloud(60, 60, .5) + cloud(190, 30, .4)}</g>
    ${STAGES.map((S, i) => `<g class="step${i <= shown ? ' lit' : ''}${i === shown ? ' now' : ''}" data-step="${i}"><rect class="col" x="${i * s - .5}" y="${o.ys[i]}" width="${s + 1}" height="${o.h - o.ys[i] + 2}" fill="${S.c}"/><rect class="veil" x="${i * s - .5}" y="${o.ys[i]}" width="${s + 1}" height="${o.h - o.ys[i] + 2}" fill="#fff"/>
      ${big ? `<text class="nm" x="${(i + .5) * s}" y="${o.ys[i] + 58}">${S.name}</text><text class="mk" x="${(i + .5) * s}" y="${o.ys[i] + 88}">${S.market}</text><text class="mk pr" x="${(i + .5) * s}" y="${o.ys[i] + 116}">${S.lo ? 'at ' + k(S.lo) : 'at the start'}</text>` : `<text class="nm" x="${(i + .5) * s}" y="${o.ys[i] + 26}">${S.name}</text><text class="mk" x="${(i + .5) * s}" y="${o.ys[i] + 42}">${S.lo ? k(S.lo) : '$0'}</text>`}</g>`).join('')}
    <path class="way" d="${path(o)}" stroke-width="${o.line}"/><path class="done" d="${path(o)}" stroke-width="${o.line}" stroke-dasharray="${p.len} 9999"/>
    ${STAGES.map((S, i) => animal(o, i, i <= shown)).join('')}
    <circle class="pin" cx="${p.x}" cy="${p.y}" r="${o.line * .95}"/>
    <g class="fx"></g></svg>`;
  }
  return { L, svg, spot, animal, mix };
})();
