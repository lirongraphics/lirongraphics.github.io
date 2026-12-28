import { TYPES, calendar, fresh, answer } from './agent.js';
const $ = i => document.getElementById(i), all = s => document.querySelectorAll(s);
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const pic = (src, alt, w, h) => { const i = el('img'); i.src = src; i.alt = alt; i.loading = 'lazy'; i.width = w; i.height = h; return i; };
/* accessibility choices are kept on the device; stopping motion reloads the page so that nothing keeps moving */
const page = document.documentElement, KEYS = ['big', 'huge', 'hc', 'links', 'still'], kept = (() => { try { return JSON.parse(localStorage.getItem('acc')) || []; } catch { return []; } })(); kept.forEach(k => KEYS.includes(k) && page.classList.add(k));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches || page.classList.contains('still'), HOLD = 'העסק שלכם', LEAD = 'שיראו אתכם', type = 'cafe';
const store = { get: k => { try { return sessionStorage.getItem(k) || ''; } catch { return ''; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch { } } };
let name = store.get('name'), scene = null, dirty = true;
const shown = () => name.trim() || HOLD, onSign = () => name.trim() || LEAD;

/* ---------- services: a rail of cards that turn over ---------- */
const rail = $('rail');
const CARDS = [
  { w: 'ניהול תוכן', img: 'g/c-feed.webp', s: 'תוכנית לחודש, תזמון והעלאה.', alt: 'עמוד מלא בפוסטים', t: 'העמוד ממשיך לעבוד גם בשבוע עמוס.', l: ['תוכנית לחודש ורשימה של מה לצלם', 'סרטונים ופוסטים על העסק שלכם', 'אני מתזמן ומעלה אחרי שאישרתם'] },
  { w: 'עריכת וידאו', img: 'v/night.jpg', alt: 'פתיחה של סרטון: 21:47, שתי מרפאות, אותה הודעה', s: 'אתם מצלמים. אני מוציא מזה סרטון.', t: 'אתם מצלמים בטלפון. אני מוציא מזה סרטון.', l: ['בוחר את הרגעים הטובים וחותך', 'מוסיף כתוביות, צבע ומוזיקה', 'מתאים לרילס, לטיקטוק ולאתר'] },
  { w: 'פוסטים', img: 'g/c-post.webp', s: 'רעיון, טקסט ועיצוב.', alt: 'פוסט בצורת קבלה', t: 'פוסט שמבינים תוך כדי גלילה.', l: ['רעיון, טקסט ועיצוב', 'פוסט אחד או קרוסלה', 'גם פליירים וסטוריז'] },
  { w: 'סוכן שעובד בשבילכם', long: 1, img: 'g/c-agent.webp', s: 'עונה ללקוחות גם כשסגרתם.', alt: 'חנות סגורה בלילה והודעה שנכנסת ב-21:47', chat: 1, a: 'סוכן שעונה ללקוחות' },
  { w: 'אתרים', img: 'g/c-site.webp', s: 'עמוד אחד, אתר שלם או חנות.', alt: 'אתר לדוגמה על מחשב נייד', t: 'אתר שעונה על מה שהלקוח רוצה לדעת.', l: ['עמוד אחד, אתר שלם או חנות', 'טקסט, עיצוב ובנייה', 'נוח קודם כול בטלפון'] },
  { w: 'תלת מימד לנדל"ן', img: 'g/c-realty.webp', s: 'הבית לפני שיש בית.', alt: 'דגם תלת מימד של בית', t: 'מראים את הבית לפני שיש בית.', l: ['הדמיה של פרויקט או דירה', 'קליפ קצר לרשתות', 'תמונות לאתר ולשלט'] },
];
/* every ask copies a ready message and opens the Instagram chat */
const DM = 'https://ig.me/m/lirongraphics';
const asks = (a, topic) => { a.href = DM; a.target = '_blank'; a.rel = 'noopener'; a.addEventListener('click', () => {
  const n = name.trim(), t = 'היי לירון, הגעתי מהאתר.' + (n ? ` העסק שלי: ${n}.` : '') + (topic ? ` אשמח לשמוע על ${topic}.` : ' אשמח שתסתכל על העמוד שלי: '), box = $('toast');
  const tell = ok => { box.textContent = ok ? 'ההודעה הועתקה. הדביקו אותה בשיחה ושלחו.' : 'ההעתקה לא הצליחה. אפשר לכתוב לי ישר בשיחה.'; box.classList.add('on'); clearTimeout(tell.t); tell.t = setTimeout(() => box.classList.remove('on'), 9000); };
  try { navigator.clipboard.writeText(t).then(() => tell(true), () => tell(false)); } catch { tell(false); }
}); return a; };
all('[data-ask]').forEach(a => asks(a));
const flip = (c, on, focus = true) => { if (on) all('.flip.is').forEach(o => o !== c && flip(o, false, false)); c.classList.toggle('is', on); const [f, b] = c.firstChild.children; f.inert = on; b.inert = !on; if (on) { const r = c.getBoundingClientRect(), R = rail.getBoundingClientRect(), pad = parseFloat(getComputedStyle(rail).paddingRight); if (r.left < R.left + 12 || r.right > R.right - 12) rail.scrollBy({ left: r.right - (R.right - pad), behavior: calm ? 'auto' : 'smooth' }); } if (focus) (on ? b.querySelector('.back') : f).focus({ preventScroll: true }); };
for (const c of CARDS) {
  const box = el('article', 'flip'), turn = el('div', 'turn'), f = el('button', 'face front'), b = el('div', 'face rear' + (c.chat ? ' talk' : '')), top = el('div', 'bar'), x = el('button', 'back');
  f.type = 'button'; f.append(el('b', '', c.w), el('span', '', c.s), pic('img/' + c.img, c.alt, 720, 800)); f.onclick = () => flip(box, true);
  x.type = 'button'; x.setAttribute('aria-label', 'סגירה'); x.innerHTML = '<svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M4 4l12 12M16 4L4 16"/></svg>'; x.onclick = () => flip(box, false);
  if (c.chat) { const n = el('div'); n.append(el('b', 'biz'), Object.assign(el('small', '', 'הדגמה: בית קפה'), { id: 'stat' })); top.append(n, x); b.append(top); b.insertAdjacentHTML('beforeend', '<div id="log" role="log" aria-live="polite" tabindex="0" aria-label="השיחה"></div><div class="quick" id="quick"></div><form id="say"><input id="msg" maxlength="200" autocomplete="off" enterkeyhint="send" placeholder="כתבו כאילו אתם הלקוח" aria-label="הודעה לסוכן"><button aria-label="שליחה"><svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M17 10H3M9 4l-6 6 6 6"/></svg></button></form>'); }
  else { top.append(el('b', '', c.w), x); const u = el('ul'); u.append(...c.l.map(t => el('li', '', t))); b.append(top, el('p', '', c.t), u); }
  b.append(asks(el('a', 'add', 'לדבר על זה'), c.a || c.w)); b.inert = true; b.addEventListener('keydown', e => { if (e.key === 'Escape') flip(box, false); }); turn.append(f, b); box.append(turn); $('rail').append(box);
}
const step = d => rail.scrollBy({ left: d * (rail.firstElementChild.offsetWidth + 20), behavior: calm ? 'auto' : 'smooth' });
$('next').onclick = () => step(-1); $('prev').onclick = () => step(1);
const ends = () => { const m = rail.scrollWidth - rail.clientWidth, x = Math.abs(rail.scrollLeft); $('prev').disabled = x < 8; $('next').disabled = x > m - 8; }; rail.addEventListener('scroll', ends, { passive: true }); addEventListener('resize', ends); ends();
rail.addEventListener('keydown', e => { if (e.target !== rail) return; if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); } if (e.key === 'ArrowRight') { e.preventDefault(); step(1); } });

/* ---------- the business name, everywhere at once ---------- */
const setName = v => { name = v; store.set('name', v); all('.biz').forEach(e => e.textContent = shown()); all('.biz3').forEach(e => e.textContent = name.trim() ? 'את ' + name.trim() : 'אתכם'); $('av2').textContent = [...shown()][0]; dirty = true; };
$('name').value = name; $('name').addEventListener('input', e => setName(e.target.value)); $('name').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });

/* ---------- agent ---------- */
const cal = calendar(); let st = fresh(), busy = false; $('pingt').textContent = TYPES[type].ask;
const bubble = (t, me, isNew) => { $('log').append(el('div', 'm' + (me ? ' me' : '') + (isNew ? ' new' : ''), t)); $('log').scrollTop = 1e6; };
const send = t => { t = t.trim(); if (!t || busy) return; busy = true; bubble(t, true, true); const d = el('div', 'm dots'); d.append(el('i'), el('i'), el('i')); $('log').append(d); $('log').scrollTop = 1e6; setTimeout(() => { d.remove(); busy = false; bubble(answer(t, st, type, cal).reply, false, true); }, 750); };
bubble(TYPES[type].ask, true); bubble(answer(TYPES[type].ask, st, type, cal).reply);
$('quick').append(...TYPES[type].quick.map(q => { const b = el('button', '', q); b.type = 'button'; b.onclick = () => send(q); return b; }));
$('say').onsubmit = e => { e.preventDefault(); if (busy) return; send($('msg').value); $('msg').value = ''; };

/* ---------- works, like a page of a feed ---------- */
const FILMS = [['half', 'ביקשתי מהבוט שלי חצי מחיר'], ['house', 'אתר לדוגמה: בית ליד הים'], ['garage', 'מכונאי מעולה, ויתרתי עליו'], ['lemon', 'אתר לדוגמה: משקה לימון'], ['night', 'שתי מרפאות, אותה הודעה'], ['shawarma', 'אתר לדוגמה: שווארמה'], ['bot', 'יש לכם בוט? תבדקו אותו'], ['crane', 'אתר לדוגמה: בנייה']];
const SITES = [['w1', 'שירת הים', 'חנות e-commerce לאופנה צנועה', 'https://shirathayam.shop'], ['w2', 'AfterDay', 'קהילת עבודה לחיילים משוחררים', 'https://afterdayil.com'], ['w3', 'תיק עבודות של עיצוב גרפי'], ['w4', 'אתר לביטים'], ['w5', 'תיק עבודות אישי']];
const clip = (f, still) => { const v = el('video'); v.muted = v.loop = v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'none'; v.poster = `img/v/${f}.jpg`; v.src = `img/v/${f}.mp4`; if (still) v.tabIndex = -1; return v; };
const row = (k, t) => { const g = el('div', 'row ' + k + 's'); $('feed').append(el('h3', '', t), g); return g; }, tile = (g, k, n, tag = 'figure') => { const t = el(tag, 'tile ' + k); t.dataset.n = n; g.append(t); return t; };
const gs = row('site', 'אתרים'); SITES.forEach(([f, t, d, u], n) => { const a = tile(gs, 'site', n, u ? 'a' : 'div'); if (u) { a.href = u; a.target = '_blank'; a.rel = 'noopener'; } a.append(pic(`img/${f}.jpg`, `מסך הבית: ${t}`, 1200, 750), el('b', '', t)); if (d) a.append(el('p', '', d)); });
const gf = row('film', 'סרטונים'); gf.tabIndex = 0; gf.setAttribute('role', 'region'); gf.setAttribute('aria-label', 'סרטונים, גלילה לצדדים');
FILMS.forEach(([f, t], n) => { const b = tile(gf, 'film', n, 'button'), v = clip(f, 1); b.type = 'button'; b.setAttribute('aria-label', 'הפעלה: ' + t); b.append(v); b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 20 20" fill="currentColor"><path d="M5 2l13 8-13 8z"/></svg>'); b.onclick = () => { if (v.paused) { all('#feed video').forEach(o => o !== v && o.pause()); v.play().catch(() => { }); } else v.pause(); }; v.onplay = () => b.classList.add('is'); v.onpause = () => b.classList.remove('is'); });
/* arrows for a mouse; a finger just swipes */
{ const h = gf.previousElementSibling, box = el('div', 'rowhead'), nav = $('prev').parentElement.cloneNode(true), [back, on] = nav.children; back.removeAttribute('id'); on.removeAttribute('id'); back.setAttribute('aria-label', 'הסרטונים הקודמים'); on.setAttribute('aria-label', 'עוד סרטונים'); h.replaceWith(box); box.append(h, nav);
  const go = d => gf.scrollBy({ left: d * gf.firstElementChild.offsetWidth * 2, behavior: calm ? 'auto' : 'smooth' }), edge = () => { const x = Math.abs(gf.scrollLeft); back.disabled = x < 8; on.disabled = x > gf.scrollWidth - gf.clientWidth - 8; };
  back.onclick = () => go(1); on.onclick = () => go(-1); gf.addEventListener('scroll', edge, { passive: true }); new ResizeObserver(edge).observe(gf); }
$('fserv').append(...CARDS.map((c, i) => { const a = el('a', '', c.a || c.w); a.href = '#services'; a.onclick = () => setTimeout(() => flip(rail.children[i], true, false), calm ? 0 : 700); return a; }));

/* ---------- the wall of phones ---------- */
const phone = m => { const p = el('div', 'phone'); p.append(m); return p; };
$('colA').append(...[clip('lemon', 1), pic('img/shop.jpg', '', 720, 1280), clip('half', 1), clip('house', 1)].map(phone)); $('colB').append(...[clip('night', 1), clip('garage', 1), clip('shawarma', 1), clip('bot', 1)].map(phone));
const vio = new IntersectionObserver(es => { for (const e of es) e.isIntersecting && !calm ? e.target.play().catch(() => { }) : e.target.pause(); }, { threshold: .35 }); all('.col video').forEach(v => vio.observe(v));

setName(name);

/* ---------- accessibility menu ---------- */
const menu = $('accm'), marks = () => menu.querySelectorAll('[data-a]').forEach(b => b.setAttribute('aria-pressed', page.classList.contains(b.dataset.a))), openMenu = on => { menu.hidden = !on; $('acc').setAttribute('aria-expanded', on); if (on) menu.querySelector('button').focus(); };
const keep = () => { try { localStorage.setItem('acc', JSON.stringify(KEYS.filter(k => page.classList.contains(k)))); } catch { } marks(); dispatchEvent(new Event('resize')); };
menu.querySelectorAll('[data-a]').forEach(b => { b.onclick = () => { const k = b.dataset.a, on = page.classList.toggle(k); if (on && k === 'big') page.classList.remove('huge'); if (on && k === 'huge') page.classList.remove('big'); keep(); if (k === 'still') location.reload(); }; });
$('accr').onclick = () => { const moved = page.classList.contains('still'); page.classList.remove(...KEYS); keep(); if (moved) location.reload(); };
const bub = off => { $('bub').hidden = off; try { off ? localStorage.setItem('acc-off', 1) : localStorage.removeItem('acc-off'); } catch { } }; try { $('bub').hidden = !!localStorage.getItem('acc-off'); } catch { }
$('acch').onclick = () => { openMenu(false); bub(true); }; $('accb').onclick = e => { bub(false); openMenu(true); };
$('acc').onclick = () => openMenu(menu.hidden); menu.addEventListener('keydown', e => { if (e.key === 'Escape') { openMenu(false); $('acc').focus(); } }); document.addEventListener('pointerdown', e => { if (!menu.hidden && !menu.contains(e.target) && !$('acc').contains(e.target) && e.target !== $('accb')) openMenu(false); });
all('[data-stmt]').forEach(b => { b.onclick = () => { openMenu(false); $('stmt').showModal(); }; }); $('stmtx').onclick = () => $('stmt').close(); marks();

/* on a phone the bubble steps up while the opening card is on screen */
const lift = () => { const c = document.querySelector('.stage .card'), r = c.getBoundingClientRect(); $('bub').style.translate = innerWidth <= 1000 && r.bottom > innerHeight * .75 && r.top < innerHeight ? `0 ${-(innerHeight - r.top)}px` : ''; }; new ResizeObserver(() => { document.querySelector('.stage').style.setProperty('--card', document.querySelector('.stage .card').offsetHeight + 'px'); lift(); }).observe(document.querySelector('.stage .card')); addEventListener('scroll', lift, { passive: true }); addEventListener('resize', lift); lift();

/* ---------- pictures ---------- */
const views = { street: $('street'), film: $('film'), dawn: $('dawn') }, seen = {}, ctx = {}; let q = 1;
const io = new IntersectionObserver(es => { for (const e of es) seen[e.target.id] = e.isIntersecting; dirty = true; }, { rootMargin: '60px' });
for (const k in views) { ctx[k] = views[k].getContext('2d'); io.observe(views[k]); }
const fit = c => { const w0 = c.clientWidth, h0 = c.clientHeight, d = Math.min(devicePixelRatio || 1, innerWidth < 800 ? 1.75 : 1.5) * q, w = Math.max(2, Math.round(w0 * d)), h = Math.max(2, Math.round(h0 * d)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return [w, h, c.getBoundingClientRect()]; };
new ResizeObserver(() => { dirty = true; }).observe(document.body); addEventListener('scroll', () => { dirty = true; }, { passive: true });
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const through = e => { const r = e.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };

let wipe1 = 0, T0 = 0, playing = !calm, filmDirty = true;
const setPlay = p => { playing = p; $('playp').setAttribute('d', p ? 'M5 3h4v14H5zM11 3h4v14h-4z' : 'M5 2l13 8-13 8z'); $('play').setAttribute('aria-label', p ? 'עצירה' : 'הפעלה'); }; setPlay(playing); $('play').onclick = () => setPlay(!playing);

/* one phone, four steps: the scroll edits the video, then moves the screen on like a thumb would */
const steps = [...$('steps').children], how = () => {
  const p = through($('how')) * 4, cut = smooth(.8, 1.45, p); if (cut !== wipe1) { wipe1 = cut; filmDirty = true; } $('cut1').style.left = cut * 100 + '%'; $('cut1').style.opacity = cut > 0 && cut < 1 ? 1 : 0; $('tagv').textContent = cut > .5 ? 'אחרי העריכה' : 'לפני העריכה';
  const y = smooth(1.86, 2.14, p) + smooth(2.86, 3.14, p); $('roll').style.transform = `translateY(${-y * 100 / 3}%)`; $('play').style.visibility = y > .1 ? 'hidden' : 'visible';
  steps.forEach((s, i) => { const o = (i ? smooth(i - .06, i + .03, p) : 1) * (i < 3 ? 1 - smooth(i + .87, i + .94, p) : 1); s.style.opacity = o; s.style.visibility = o > .02 ? 'visible' : 'hidden'; s.style.transform = calm ? '' : `translateY(${(p < i + .5 ? 1 : -1) * (1 - o) * 22}px)`; });
};
const wall = () => { const r = $('wall').getBoundingClientRect(), p = clamp((innerHeight - r.top) / (innerHeight + r.height)); if (calm) return; $('colA').style.transform = `translateY(${-p * 34}%)`; $('colB').style.transform = `translateY(${-34 + p * 34}%)`; };
const layout = () => { how(); wall(); }; addEventListener('scroll', layout, { passive: true }); addEventListener('resize', layout); layout();

const start = async () => {
  await document.fonts?.load?.('800 40px Heebo', 'א').catch(() => { });
  const S = await import('./scene.js'), { mix } = S, upright = () => innerWidth <= 1000 || innerWidth < innerHeight; scene = await S.build({ name: onSign(), type, small: upright() }); window.__scene = scene;
  scene.onload = () => { dirty = true; }; scene.canvas.addEventListener('webglcontextlost', () => document.documentElement.classList.add('no3d'));
  const shop = S.product(() => { filmDirty = true; });
  const stage = document.querySelector('.stage'), say = $('b0'), b1 = $('b1'), b2 = $('b2'), card = say.parentElement, ping = $('ping'), show = (e, o, y = 0) => { e.style.opacity = o; e.style.visibility = o > .02 ? 'visible' : 'hidden'; e.style.transform = `translateY(${y}px)`; };
  const PLACE = 'white-', evening = p => p < .5 ? mix('day', 'close', smooth(.06, .5, p)) : mix('close', 'night', smooth(.5, .74, p));
  const view = () => { const v = upright() ? 'tall' : 'wide'; return v; };
  /* the crop of the shop that fits the picture: from the pavement up, with the sign always in it */
  const D = () => views.street.width / Math.max(1, views.street.clientWidth), shopView = (h, w, v, near) => { const V = PLACE + v, tall = v === 'tall', part = (tall ? .95 : .92) - near * .08, ch = Math.min(1, part * h / w * (tall ? 1080 / 2340 : 16 / 9)), top = scene.signTop(V) + ch * (tall ? .12 : 118 / h * D()), y = Math.min(1 - ch / 2, Math.max(ch / 2 + (tall ? .06 : 0), top - ch / 2)); return { view: V, x: tall ? .5 : .46 - near * .02, y, w: part }; };
  const hero = () => {
    scene.setSign(onSign());
    const [w, h, r] = fit(views.street), v = view(), track = $('top').getBoundingClientRect(), p = clamp(-track.top / (track.height - stage.offsetHeight)), look = evening(p), z = calm ? 0 : smooth(.0, 1, p); look.shut = smooth(.16, .6, p);
    if (scene.street(ctx.street, w, h, look, { ...shopView(h, w, v, z), exp: 1.05 - .23 * smooth(.1, .6, p) })) views.street.classList.add('in');
    show(say, 1 - smooth(.1, .2, p), -16 * smooth(.08, .22, p)); { const o = 1 - smooth(.03, .1, p), d = $('down'); d.style.opacity = o; d.style.visibility = o > .02 ? 'visible' : 'hidden'; } show(b1, smooth(.17, .23, p) * (1 - smooth(.55, .58, p)), 14 * (1 - smooth(.17, .23, p))); show(b2, smooth(.565, .6, p), 14 * (1 - smooth(.565, .6, p)));
    /* the white card shrinks to what it says, so that it is never an empty box */
    const full = card.offsetHeight, a = smooth(.1, .22, p), c = smooth(.54, .59, p), tall = full + (b1.offsetHeight - full) * a + (b2.offsetHeight - b1.offsetHeight) * c; card.style.clipPath = a ? `inset(${Math.max(0, full - tall)}px 0 0 0 round 16px)` : '';
    const k = smooth(.76, .82, p), [bx, by] = scene.project(PLACE + v, v === 'tall' ? 1.6 : -.3, -.1, v === 'tall' ? 2.1 : 1.75, r.width, r.height), W = ping.offsetWidth; ping.style.opacity = k; ping.style.transform = `translate(${Math.min(r.width - W - 14, Math.max(14, bx - W * .5))}px,${by - ping.offsetHeight / 2}px)`;
  };
  const dawn = () => { scene.setSign(onSign()); const [w, h, r] = fit(views.dawn), v = view(), p = clamp(1 - r.top / innerHeight), look = mix('dawn', 'dawn', 0); look.shut = 1 - smooth(.25, .85, p); views.dawn.style.visibility = scene.street(ctx.dawn, w, h, look, { ...shopView(h, w, v, 0), exp: 1 }) ? '' : 'hidden'; };

  /* film: one shaky take of the street, and the same evening cut into four shots */
  const L = (a, b, t) => a + (b - a) * t, CUT = [0, 2, 3.6, 4.8, 8], inside = []; let asked = false;
  const caption = (g, w, h, words, t, size, y) => { g.textAlign = 'center'; g.direction = 'rtl'; g.textBaseline = 'middle'; let s = size * w; g.font = `800 ${s}px Heebo`; const tw = g.measureText(words).width; if (tw > w * .86) { s *= w * .86 / tw; g.font = `800 ${s}px Heebo`; } const k = calm ? 1 : 1 - Math.pow(1 - clamp(t / .28), 4); g.globalAlpha = clamp(t / .1); g.shadowColor = '#000b'; g.shadowBlur = s * .35; g.shadowOffsetY = s * .04; g.fillStyle = '#fff'; g.fillText(words, w / 2, h * y + (1 - k) * s * .5); g.shadowColor = 'transparent'; g.shadowBlur = g.shadowOffsetY = 0; g.globalAlpha = 1; };
  const cover = (g, im, w, h, z) => { const k = Math.max(w / 540, h / 960) * z; g.drawImage(im.m, im.x, im.y, 540, 960, (w - 540 * k) / 2, (h - 960 * k) / 2, 540 * k, 960 * k); };
  const film = () => {
    scene.setSign(shown());
    shop.need(type);
    if (!asked) { asked = true; for (let s = 0; s < 4; s++) { const m = new Image(); m.onload = () => { for (let i = 0; i < 10; i++) inside[s * 10 + i] = { m, x: i % 5 * 540, y: (i / 5 | 0) * 960 }; filmDirty = true; }; m.src = `img/f/inside-${s}.webp`; } }
    const [w, h] = fit(views.film), g = ctx.film, wide = view() === 'wide', v = PLACE + view(), t = T0 % 8, x = Math.round(w * wipe1), i = CUT.findIndex((c, n) => t < CUT[n + 1]), u = (t - CUT[i]) / (CUT[i + 1] - CUT[i]), e = u * u * (3 - 2 * u);
    const rise = i === 3 ? smooth(.05, .55, u) : 0, shut = i === 3 ? 1 - rise : 0;
    if (x < w) { const look = mix('flat', 'flat', 0), n = f => Math.sin(t * f) + .5 * Math.sin(t * f * 2.3 + 1); look.shut = shut; scene.street(g, w, h, look, { view: v, x: (wide ? .36 : .5) + n(1.3) * .008, y: (wide ? .5 : .44) + n(1.9) * .008, w: wide ? .31 : .9, roll: .035 + n(1.1) * .012, flat: 1, exp: .8, t }); }
    if (x > 0) {
      g.save(); g.beginPath(); g.rect(0, 0, x, h); g.clip(); const s = t - CUT[i];
      if (i === 0) { const look = mix('close', 'night', .45); look.sign = .35 + .75 * smooth(.12, .3, u); scene.street(g, w, h, look, wide ? { view: v, x: L(.42, .34, e), y: .62, w: .23, t } : { view: v, x: L(.56, .46, e), y: .44, w: .62, t }); caption(g, w, h, 'השלט נדלק', s - .15, .13, .74); }
      if (i === 1) { g.fillStyle = '#1a0d05'; g.fillRect(0, 0, w, h); const m = inside[Math.round(u * 39)] || inside.find(Boolean); if (m) cover(g, m, w, h, 1.02); caption(g, w, h, 'הכול במקום', s - .1, .13, .8); }
      if (i === 2) { const b = g.createRadialGradient(w * .5, h * .42, 0, w * .5, h * .5, h * .7); b.addColorStop(0, '#d98b52'); b.addColorStop(.55, '#8a4a22'); b.addColorStop(1, '#2a1409'); g.fillStyle = b; g.fillRect(0, 0, w, h); const z = w * L(1.42, 1.58, u); shop.draw(g, type, z, (w - z) / 2, h * .5 - z * .55, L(-.75, .35, e), shown(), 'full', 0 - (w - z) / 2 - w, z * 2); }
      if (i === 3) { const look = mix('night', 'dawn', smooth(0, .6, u)); look.shut = shut; scene.street(g, w, h, look, wide ? { view: v, x: .36, y: L(.46, .5, e), w: L(.25, .31, e), t } : { view: v, x: .5, y: L(.36, .42, e), w: L(.74, 1, e), t }); caption(g, w, h, 'בוקר טוב, פותחים', s - .9, .12, .8); }
      g.restore();
    }
  };
  let was = 0, slow = 0, frames = 0;
  const frame = now => {
    requestAnimationFrame(frame); if (document.hidden) return; const dt = Math.min(.1, (now - was) / 1000); was = now; if (dirty) filmDirty = true;
    let heavy = 0;
    if (seen.street && dirty) { hero(); heavy++; } if (seen.dawn && dirty) { dawn(); heavy++; }
    if (seen.film) { if (playing) { T0 = (T0 + dt) % 8; filmDirty = true; } if (filmDirty) { film(); filmDirty = false; heavy++; } }
    dirty = false;
    if (heavy) { frames++; slow = slow * .9 + (dt * 1000) * .1; if (frames > 40 && slow > 38 && q > .55) { q *= .82; frames = 0; slow = 16; dirty = true; } } else slow = 16;
  };
  window.__draw = { hero, dawn, film, at: v => { T0 = v; }, wipe: v => { wipe1 = v; } }; requestAnimationFrame(frame);
};
requestAnimationFrame(() => setTimeout(() => start().catch(e => { console.warn('3D is off:', e.message); document.documentElement.classList.add('no3d'); for (const b of ['b0']) $(b).style.opacity = 1; }), 30));
