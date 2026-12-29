import { TYPES, calendar, fresh, answer } from './agent.js?v=1';
const $ = i => document.getElementById(i), all = s => document.querySelectorAll(s), page = document.documentElement;
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const KEYS = ['big', 'huge', 'hc', 'links', 'still']; try { (JSON.parse(localStorage.getItem('acc')) || []).forEach(k => KEYS.includes(k) && page.classList.add(k)); } catch { }
const calm = page.classList.contains('still') || matchMedia('(prefers-reduced-motion:reduce)').matches; if (calm) page.classList.add('calm');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* the height is measured once: the browser inside Instagram moves its viewport units while its bars slide */
let wide = 0; const measure = () => { if (innerWidth !== wide) { wide = innerWidth; page.style.setProperty('--low', innerHeight + 'px'); } };
measure();

/* ---------- the curved row. One film holds all ten, so a phone decodes one video ---------- */
const CARDS = [['night', 'שתי מרפאות, אותה הודעה'], ['lemon', 'אתר לדוגמה: משקה לימון'], ['half', 'ביקשתי מהבוט שלי חצי מחיר'], ['house', 'אתר לדוגמה: בית ליד הים'], ['w1', 'שירת הים', 'https://shirathayam.shop'], ['film-cut', 'סרטון לעסק, אחרי העריכה'], ['shawarma', 'אתר לדוגמה: שווארמה'], ['bot', 'יש לכם בוט? תבדקו אותו'], ['crane', 'אתר לדוגמה: בנייה'], ['garage', 'מכונאי מעולה, ויתרתי עליו']];
const N = CARDS.length, PITCH = 196, LOOP = N * PITCH, TW = 320, TH = 568, cv = $('row'), g = cv.getContext('2d');
const film = Object.assign(el('video'), { muted: true, loop: true, playsInline: true, preload: 'auto', src: 'img/row.mp4' }); film.setAttribute('playsinline', ''); film.setAttribute('muted', '');
Object.assign(film.style, { position: 'absolute', width: '2px', height: '2px', opacity: '.01', pointerEvents: 'none', left: '50%', top: '40%' }); film.tabIndex = -1; film.setAttribute('aria-hidden', 'true'); $('arc').prepend(film);
const still = new Image(); still.src = 'img/row.jpg'; still.onload = () => paint();
let W = 0, H = 0, S = 1, R = 720, pos = PITCH / 2, speed = 0, seen = true, moving = !calm, held = null, raf = 0, last = 0, spots = [], glide = null;
const fit = () => { const r = $('arc').getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); g.setTransform(d, 0, 0, d, 0, 0); S = H / 384; R = W / 2 / S; paint(); };
/* like the inside of a cylinder: cards grow toward the edges of the screen, and their outer side is the taller one */
const edge = x => 280 + 92 * Math.pow(Math.min(1.15, Math.abs(x) / R), 2.6);
const paint = () => {
  if (!W) return; g.clearRect(0, 0, W, H); spots = []; const src = film.readyState >= 2 && (film.currentTime > 0 || !still.naturalWidth) ? film : still; if (src === still && !still.naturalWidth) return;
  const from = Math.floor((pos - R - 140) / PITCH), to = Math.ceil((pos + R + 140) / PITCH);
  for (let k = from; k <= to; k++) {
    const t = k * PITCH - pos, q = t / R, x = t * (1 + .083 * q * q), w = 170 + 48 * Math.min(1.3, q * q), a = x - w / 2, b = x + w / 2; if (b < -R || a > R) continue;
    const ha = edge(a), hb = edge(b), y = 384 / 2, n = ((k % N) + N) % N, P = [[a, y - ha / 2], [b, y - hb / 2], [b, y + hb / 2], [a, y + ha / 2]].map(([u, v]) => [W / 2 + u * S, v * S]);
    g.save(); g.beginPath(); const m = (u, v) => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2]; g.moveTo(...m(P[3], P[0])); for (let i = 0; i < 4; i++) g.arcTo(...P[i], ...m(P[i], P[(i + 1) % 4]), 15 * S); g.closePath(); g.clip();
    const h = Math.max(ha, hb), z = Math.max(w / TW, h / TH), sw = Math.min(TW, w / z) - 2, sh = Math.min(TH, h / z) - 2; g.drawImage(src, n % 5 * TW + (TW - sw) / 2, Math.floor(n / 5) * TH + (TH - sh) / 2, sw, sh, W / 2 + a * S, (y - h / 2) * S, w * S, h * S); g.restore();
    spots.push([P[0][0], P[1][0], n, t]);
  }
};
const tick = now => {
  raf = 0; const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
  if (glide != null) { const d = glide - pos; pos += d * Math.min(1, dt * 9); if (Math.abs(d) < .5) { pos = glide; glide = null; } }
  else if (!held) { const base = moving ? 42 : 0; speed = base + (speed - base) * Math.pow(.05, dt); if (Math.abs(speed) > .3) pos += speed * dt; }
  if (pos > LOOP * 50 || pos < -LOOP * 50) pos %= LOOP; paint(); wake();
};
const wake = () => { if (!raf && seen && !document.hidden && (moving || held || glide != null || Math.abs(speed) > .3)) raf = requestAnimationFrame(tick); };
const play = () => { if (moving && seen) film.play().catch(() => { }); else film.pause(); last = performance.now(); wake(); };
const setMove = on => { moving = on; $('halt').innerHTML = `<svg viewBox="0 0 20 20" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="${on ? 'M5 3h4v14H5zM11 3h4v14h-4z' : 'M5 2l13 8-13 8z'}"/></svg>`; $('halt').setAttribute('aria-label', on ? 'עצירת התנועה' : 'הפעלת התנועה'); play(); };
$('halt').onclick = () => { speed = 0; setMove(!moving); };
cv.addEventListener('pointerdown', e => { if (e.button) return; held = { x: e.clientX, x0: e.clientX, t: performance.now() }; speed = 0; glide = null; cv.setPointerCapture(e.pointerId); cv.classList.add('held'); last = performance.now(); wake(); });
cv.addEventListener('pointermove', e => { if (!held) return; const now = performance.now(), d = (held.x - e.clientX) / S, dt = Math.max(1, now - held.t) / 1000; pos += d; speed = speed * .6 + clamp(d / dt, -2600, 2600) * .4; held.x = e.clientX; held.t = now; if (Math.abs(held.x0 - e.clientX) > 8) { held.far = true; $('note').classList.add('off'); } });
const drop = e => { if (!held) return; const h = held; held = null; cv.classList.remove('held'); if (performance.now() - h.t > 90) speed = 0; last = performance.now(); if (calm) speed = 0; if (e.type === 'pointerup' && !h.far) { const x = e.clientX - cv.getBoundingClientRect().left, s = spots.find(s => x >= s[0] && x <= s[1]); if (s) show(s[2]); } wake(); };
cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop);
cv.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); if (moving) setMove(false); speed = 0; glide = (Math.round((glide ?? pos) / PITCH) + d) * PITCH; if (calm) { pos = glide; glide = null; paint(); } last = performance.now(); wake(); } if (e.key === 'Enter') { e.preventDefault(); const s = [...spots].sort((a, b) => Math.abs(a[3]) - Math.abs(b[3]))[0]; if (s) show(s[2]); } });
film.addEventListener('loadeddata', paint); film.addEventListener('seeked', paint);
new IntersectionObserver(([e]) => { seen = e.isIntersecting; play(); }).observe(cv); document.addEventListener('visibilitychange', play);
new ResizeObserver(fit).observe($('arc')); fit(); setMove(moving);

/* one film, big */
const show = n => { const [f, t, u] = CARDS[n]; if (u) { Object.assign(el('a'), { href: u, target: '_blank', rel: 'noopener' }).click(); return; } const v = $('fv'); v.poster = `img/v/${f}.jpg`; v.src = `img/v/${f}.mp4`; v.controls = calm; v.setAttribute('aria-label', t); $('ft').textContent = t; $('film').showModal(); if (!calm) v.play().catch(() => { }); };
$('fx').onclick = () => $('film').close(); $('film').addEventListener('close', () => { $('fv').pause(); }); $('film').addEventListener('click', e => { if (e.target === $('film')) $('film').close(); });

/* ---------- sites: a sheet steps back when the next one covers it ---------- */
const sheets = [...all('.sheet')]; sheets.forEach((s, i) => s.style.setProperty('--i', i));
const back = () => { $('head').classList.toggle('on', scrollY > 30); if (calm) return; const b = sheets.map(s => s.getBoundingClientRect()); if (b[0].top > innerHeight || b.at(-1).bottom < 0) return; sheets.forEach((s, i) => { let k = 0; for (let j = i + 1; j < b.length; j++) k += clamp(1 - (b[j].top - b[i].top) / b[i].height); s.firstChild.style.transform = k ? `scale(${1 - k * .022})` : ''; }); };
let due = 0; addEventListener('scroll', () => { due ||= requestAnimationFrame(() => { due = 0; back(); }); }, { passive: true }); addEventListener('resize', () => { measure(); back(); }); back();

/* ---------- before and after ---------- */
const raw = $('raw'), cut = $('cut'), cr = $('cr');
cr.oninput = () => { $('cmp').style.setProperty('--x', cr.value + '%'); cr.setAttribute('aria-valuetext', cr.value + '% מהסרטון הערוך'); };
if (!calm) { raw.addEventListener('timeupdate', () => { if (Math.abs(raw.currentTime - cut.currentTime) > .12 && !cut.seeking) cut.currentTime = raw.currentTime; }); }
new IntersectionObserver(([e]) => { for (const v of [raw, cut]) e.isIntersecting && !calm ? v.play().catch(() => { }) : v.pause(); }, { rootMargin: '120px' }).observe($('cmp'));

/* ---------- every ask copies a ready message and opens the Instagram chat ---------- */
all('[data-ask]').forEach(a => a.addEventListener('click', () => {
  const box = $('toast'), tell = ok => { box.textContent = ok ? 'ההודעה הועתקה. הדביקו אותה בשיחה ושלחו.' : 'ההעתקה לא הצליחה. אפשר לכתוב לי ישר בשיחה.'; box.classList.add('on'); clearTimeout(tell.t); tell.t = setTimeout(() => box.classList.remove('on'), 9000); };
  try { navigator.clipboard.writeText('היי לירון, הגעתי מהאתר.' + (a.dataset.ask ? ` אשמח לשמוע על ${a.dataset.ask}.` : ' אשמח שתסתכל על העמוד שלי: ')).then(() => tell(true), () => tell(false)); } catch { tell(false); }
}));

/* ---------- the sample chat: ready answers, nothing is sent anywhere ---------- */
const type = 'cafe', cal = calendar(), log = $('log'); let st = fresh(), busy = false;
const down = () => { log.scrollTop = 1e6; }, bubble = (t, me, isNew) => { log.append(el('div', 'm' + (me ? ' me' : '') + (isNew ? ' new' : ''), t)); down(); };
const send = t => { t = t.trim(); if (!t || busy) return; busy = true; bubble(t, true, true); const d = el('div', 'm dots'); d.append(el('i'), el('i'), el('i')); log.append(d); down(); setTimeout(() => { d.remove(); busy = false; bubble(answer(t, st, type, cal).reply, false, true); }, 750); };
bubble(TYPES[type].ask, true); bubble(answer(TYPES[type].ask, st, type, cal).reply);
$('quick').append(...TYPES[type].quick.map(q => { const b = el('button', '', q); b.type = 'button'; b.onclick = () => send(q); return b; }));
$('say').onsubmit = e => { e.preventDefault(); if (busy) return; send($('msg').value); $('msg').value = ''; };

const menu = $('accm');
const marks = () => menu.querySelectorAll('[data-a]').forEach(b => b.setAttribute('aria-pressed', page.classList.contains(b.dataset.a))), openMenu = on => { menu.hidden = !on; $('acc').setAttribute('aria-expanded', on); if (on) menu.querySelector('button').focus(); };
const keep = () => { try { localStorage.setItem('acc', JSON.stringify(KEYS.filter(k => page.classList.contains(k)))); } catch { } marks(); };
menu.querySelectorAll('[data-a]').forEach(b => { b.onclick = () => { const k = b.dataset.a, on = page.classList.toggle(k); if (on && k === 'big') page.classList.remove('huge'); if (on && k === 'huge') page.classList.remove('big'); keep(); if (k === 'still') location.reload(); }; });
$('accr').onclick = () => { const moved = page.classList.contains('still'); page.classList.remove(...KEYS); keep(); if (moved) location.reload(); };
const bub = off => { $('bub').hidden = off; try { off ? localStorage.setItem('acc-off', 1) : localStorage.removeItem('acc-off'); } catch { } }; try { $('bub').hidden = !!localStorage.getItem('acc-off'); } catch { }
$('acch').onclick = () => { openMenu(false); bub(true); }; $('accb').onclick = () => { bub(false); openMenu(true); };
$('acc').onclick = () => openMenu(menu.hidden); menu.addEventListener('keydown', e => { if (e.key === 'Escape') { openMenu(false); $('acc').focus(); } });
document.addEventListener('pointerdown', e => { if (!menu.hidden && !menu.contains(e.target) && !$('bub').contains(e.target) && e.target !== $('accb')) openMenu(false); });
all('[data-stmt]').forEach(b => { b.onclick = () => { openMenu(false); $('stmt').showModal(); }; }); $('stmtx').onclick = () => $('stmt').close(); marks();
