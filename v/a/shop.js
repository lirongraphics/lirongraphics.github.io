/* The shop is a stack of finished pictures. While the page scrolls only opacity and transform change,
   so a phone (and the browser inside Instagram) can keep the scroll smooth. Pictures: render/bake/ */
const VIEW = {
  tall: { w: 1080, h: 2340, open: [44, 1370, 982, 427], sign: [-119.5, 1086, 1312.1, 328], skew: -.23, top: .5 },
  wide: { w: 1920, h: 1080, open: [205, 458, 949, 415], sign: [34.3, 178, 1280.3, 321.5], skew: -.24, top: .757 }
};
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const el = (t, c) => { const e = document.createElement(t); e.className = c; return e; };

export const shop = (box, kind) => {
  const world = el('div', 'world'), full = [], S = {}; let view = '', size = null;
  const img = (c, parent) => { const i = el('img', c); i.alt = ''; i.decoding = 'async'; i.draggable = false; parent.append(i); return i; };
  const NAMES = kind === 'dawn' ? { full: ['dawn'], o: ['o2'], s: ['s3'] } : { full: ['day', 'close', 'night'], o: ['o0', 'o1'], s: ['s0', 's1', 's2'] };
  for (const n of NAMES.full) full.push(img('lay', world));
  const room = el('div', 'open'), roll = el('div', 'shut'), hold = el('div', 'shutin'); S.o = NAMES.o.map(() => img('lay', room)); S.s = NAMES.s.map(() => img('lay', hold)); roll.append(hold); room.append(roll); world.append(room);
  const sign = el('div', 'board'), day = el('canvas', 'lay'), night = kind === 'dawn' ? null : el('canvas', 'lay'); sign.append(day); if (night) sign.append(night); world.append(sign); box.prepend(world);

  /* letters: painted metal by day, lit from inside in the evening */
  const letters = (words, small, caret) => {
    const W = 1536, H = 384, fit = (g, t, px, max) => { g.font = `800 ${px}px Heebo`; const w = g.measureText(t).width; if (w > max) px *= max / w; g.font = `800 ${px}px Heebo`; return px; };
    for (const c of [day, night]) {
      if (!c) continue; c.width = W; c.height = H; const g = c.getContext('2d'), lit = c === night, lines = small ? [[words, .28, .42], [small, .115, .655]] : [[words, .31, .51]];
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      const put = (dx, dy) => { for (const [t, k, y] of lines) { fit(g, t, H * k, W * .75); g.direction = /[֐-׿]/.test(t) ? 'rtl' : 'ltr'; g.fillText(t, W / 2 + dx, H * y + dy); } if (caret) { g.font = `800 ${H * .31}px Heebo`; const w = Math.min(W * .75, g.measureText(words).width); g.fillRect(W / 2 + (words && !/[֐-׿]/.test(words) ? w / 2 + 12 : words ? -w / 2 - 22 : -5) + dx, H * .35 + dy, 9, H * .31); } };
      if (lit) {
        g.fillStyle = '#ffb45c'; g.shadowColor = '#ff9a3ce0'; for (const b of [46, 24, 10]) { g.shadowBlur = b; put(0, 0); }
        g.shadowBlur = 0; g.shadowColor = 'transparent'; g.fillStyle = '#5c3a1e'; put(-1.5, 2); g.fillStyle = '#f6efe4'; put(0, 0);
      } else {
        g.fillStyle = '#2a1408'; g.shadowColor = '#1c0c04c8'; g.shadowBlur = 7; g.shadowOffsetX = -11; g.shadowOffsetY = 6; put(0, 0);
        g.shadowBlur = g.shadowOffsetX = g.shadowOffsetY = 0; g.shadowColor = 'transparent'; g.fillStyle = '#7d766e'; for (let i = 5; i; i--) put(-i * .7, i * .55);
        g.fillStyle = '#efedea'; put(0, 0);
      }
    }
  };
  const layout = () => {
    const w = box.clientWidth, h = box.clientHeight, up = innerWidth <= 1000 || innerWidth < innerHeight, name = up ? 'tall' : 'wide', V = VIEW[name]; if (!w || !h) return;
    if (view !== name) { view = name; const put = (list, names) => list.forEach((i, n) => { i.src = `img/shop/${name}-${names[n]}.webp`; }); put(full, NAMES.full); put(S.o, NAMES.o); put(S.s, NAMES.s); const pos = (e, [x, y, a, b]) => Object.assign(e.style, { left: x / V.w * 100 + '%', top: y / V.h * 100 + '%', width: a / V.w * 100 + '%', height: b / V.h * 100 + '%' }); pos(room, V.open); pos(sign, V.sign); sign.style.transform = `skewY(${V.skew}deg)`; }
    /* the part of the picture that is seen: from the pavement up, with the sign always in it */
    let W = w / (up ? .95 : .92), H = W * V.h / V.w; if (H < h) { H = h; W = H * V.w / V.h; }
    const over = up ? Math.max(82, h * .12) : 118, x = clamp(w / 2 - W * (up ? .5 : .46), w - W, 0), y = clamp(over - (1 - V.top) * H, h - H, 0);
    size = { w, h, W, H, x, y, V }; Object.assign(world.style, { width: W + 'px', height: H + 'px', left: x + 'px', top: y + 'px', transformOrigin: `${w / 2 - x}px ${over - y}px` });
  };
  const show = (e, o) => { if (e.o !== o) { e.o = o; e.style.opacity = o; e.style.visibility = o > .004 ? 'visible' : 'hidden'; } };
  /* dusk 0..1: day to dusk, night 0..1: dusk to night, shut 0..1, near 0..1 */
  const paint = ({ dusk = 0, night: n = 0, shut = 0, near = 0, sign: lit = 0 }) => {
    if (kind !== 'dawn') { show(full[1], dusk); show(full[2], n); show(S.o[1], dusk); show(S.s[1], dusk); show(S.s[2], n); show(night, lit); show(day, 1 - lit * lit * lit); }
    roll.style.transform = `translate3d(0,${(shut - 1) * 100}%,0)`; hold.style.transform = `translate3d(0,${(1 - shut) * 100}%,0)`; roll.style.visibility = shut > .001 ? 'visible' : 'hidden';
    world.style.transform = near ? `scale(${1 + near * .09})` : '';
  };
  /* where the shop front is on the screen, for the messages laid over it */
  const front = () => { if (!size) return null; const { x, y, W, H, V, w } = size, [a, b, c, d] = V.open; return { x: Math.max(0, x + a / V.w * W), y: y + b / V.h * H, w: Math.min(w, c / V.w * W), h: d / V.h * H }; };
  const board = () => { if (!size) return null; const { x, y, W, H, V, w } = size, [a, b, c, d] = V.sign, l = Math.max(8, x + a / V.w * W); return { x: l, y: y + b / V.h * H, w: Math.min(w - 8, x + (a + c) / V.w * W) - l, h: d / V.h * H }; };
  const ready = () => Promise.all([full[0], S.o[0]].map(i => i.decode().catch(() => { })));
  return { layout, paint, letters, front, board, ready };
};
