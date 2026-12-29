import { TYPES, calendar, fresh, answer } from './agent.js?v=15';
import { shop } from './shop.js?v=15';
const $ = i => document.getElementById(i), all = s => document.querySelectorAll(s);
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const pic = (src, alt, w, h) => { const i = el('img'); i.src = src; i.alt = alt; i.loading = 'lazy'; i.width = w; i.height = h; return i; };
/* accessibility choices are kept on the device; stopping motion reloads the page so that nothing keeps moving */
const page = document.documentElement, KEYS = ['big', 'huge', 'hc', 'links', 'still'], kept = (() => { try { return JSON.parse(localStorage.getItem('acc')) || []; } catch { return []; } })(); kept.forEach(k => KEYS.includes(k) && page.classList.add(k));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches || page.classList.contains('still'), HOLD = 'העסק שלכם', LEAD = 'שיראו אתכם', type = 'cafe';
const store = { get: k => { try { return sessionStorage.getItem(k) || ''; } catch { return ''; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch { } } };
let name = store.get('name'), paintName = () => { };
const shown = () => name.trim() || HOLD;

/* ---------- services: a rail of cards that turn over ---------- */
const rail = $('rail');
const CARDS = [
  { w: 'עריכת וידאו', img: 'v/night.jpg', alt: 'פתיחה של סרטון: 21:47, שתי מרפאות, אותה הודעה', s: 'אתם מצלמים. אני מוציא מזה סרטון.', t: 'אתם מצלמים בטלפון. אני מוציא מזה סרטון.', l: ['בוחר את הרגעים הטובים וחותך', 'מוסיף כתוביות, צבע ומוזיקה', 'מתאים לרילס, לטיקטוק ולאתר'] },
  { w: 'אתרים', img: 'g/c-site.webp', s: 'עמוד אחד, אתר שלם או חנות.', alt: 'אתר לדוגמה על מחשב נייד', t: 'אתר שעונה על מה שהלקוח רוצה לדעת.', l: ['עמוד אחד, אתר שלם או חנות', 'טקסט, עיצוב ובנייה', 'נוח קודם כול בטלפון'] },
  { w: 'סוכן שעובד בשבילכם', long: 1, img: 'g/c-agent.webp', s: 'עונה ללקוחות גם כשסגרתם.', alt: 'חנות סגורה בלילה והודעה שנכנסת ב-21:47', chat: 1, a: 'סוכן שעונה ללקוחות' },
  { w: 'ניהול תוכן', img: 'g/c-page.webp', s: 'תוכנית לחודש, תזמון והעלאה.', alt: 'קרטון חלב שכתוב עליו העמוד של העסק, ובמקום תאריך תפוגה: הפוסט האחרון שלכם', t: 'העמוד ממשיך לעבוד גם בשבוע עמוס.', l: ['תוכנית לחודש ורשימה של מה לצלם', 'סרטונים ופוסטים על העסק שלכם', 'אני מתזמן ומעלה אחרי שאישרתם'] },
  { w: 'פוסטים', img: 'g/c-post.webp', s: 'רעיון, טקסט ועיצוב.', alt: 'פוסט בצורת קבלה', t: 'פוסט שמבינים תוך כדי גלילה.', l: ['רעיון, טקסט ועיצוב', 'פוסט אחד או קרוסלה', 'גם פליירים וסטוריז'] },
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
const setName = v => { name = v; store.set('name', v); all('.biz').forEach(e => e.textContent = shown()); all('.biz3').forEach(e => e.textContent = name.trim() ? 'את ' + name.trim() : 'אתכם'); paintName(); };
$('name').value = name; $('name').addEventListener('input', e => setName(e.target.value)); $('name').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });

/* ---------- agent ---------- */
const cal = calendar(); let st = fresh(), busy = false; 
const bubble = (t, me, isNew) => { $('log').append(el('div', 'm' + (me ? ' me' : '') + (isNew ? ' new' : ''), t)); $('log').scrollTop = 1e6; };
const send = t => { t = t.trim(); if (!t || busy) return; busy = true; bubble(t, true, true); const d = el('div', 'm dots'); d.append(el('i'), el('i'), el('i')); $('log').append(d); $('log').scrollTop = 1e6; setTimeout(() => { d.remove(); busy = false; bubble(answer(t, st, type, cal).reply, false, true); }, 750); };
bubble(TYPES[type].ask, true); bubble(answer(TYPES[type].ask, st, type, cal).reply);
$('quick').append(...TYPES[type].quick.map(q => { const b = el('button', '', q); b.type = 'button'; b.onclick = () => send(q); return b; }));
$('say').onsubmit = e => { e.preventDefault(); if (busy) return; send($('msg').value); $('msg').value = ''; };

/* ---------- works, like a page of a feed ---------- */
const FILMS = [['half', 'ביקשתי מהבוט שלי חצי מחיר'], ['house', 'אתר לדוגמה: בית ליד הים'], ['garage', 'מכונאי מעולה, ויתרתי עליו'], ['lemon', 'אתר לדוגמה: משקה לימון'], ['night', 'שתי מרפאות, אותה הודעה'], ['shawarma', 'אתר לדוגמה: שווארמה'], ['bot', 'יש לכם בוט? תבדקו אותו'], ['crane', 'אתר לדוגמה: בנייה']];
const SITES = [['w1', 'שירת הים', 'חנות e-commerce לאופנה צנועה', 'https://shirathayam.shop'], ['w2', 'AfterDay', 'קהילת עבודה לחיילים משוחררים', 'https://afterdayil.com'], ['w3', 'תיק עבודות של עיצוב גרפי'], ['w4', 'אתר לביטים'], ['w5', 'תיק עבודות אישי']];
const clip = (f, still) => { const v = el('video'); v.muted = v.loop = v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'none'; v.poster = `img/v/${f}.jpg`; v.src = `img/v/${f}.mp4`; if (still) v.tabIndex = -1; return v; };
const PLAY = 'M5 2l13 8-13 8z', STOP = 'M5 3h4v14H5zM11 3h4v14h-4z', icon = d => `<svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
/* a row that moves by itself. The browser slides it without any work while the page scrolls; a finger or a mouse takes over at once.
   Four copies stand one after the other, so that it never ends. */
const rows = []; let moving = !calm;
const row = (k, t, list, make, speed) => {
  const g = el('div', 'row ' + k + 's'), track = el('div', 'track'), head = el('div', 'rowhead'); head.append(el('h3', '', t)); $('feed').append(head, g); g.append(track); g.tabIndex = 0; g.setAttribute('role', 'region'); g.setAttribute('aria-label', t + ', גלילה לצדדים');
  for (let c = 0; c < (calm ? 1 : 4); c++) list.forEach((x, n) => { const e = make(x, n); e.classList.add('tile', k); if (c) { e.setAttribute('aria-hidden', 'true'); e.tabIndex = -1; } track.append(e); });
  if (calm) return head;
  let run = null, P = 0, seen = false, over = false, busy = false, timer = 0; const N = list.length;
  const stop = () => { if (!run) return; const s = (run.currentTime / 1000 * speed) % P; run.cancel(); run = null; g.scrollLeft -= s; };
  const go = () => { if (run || !moving || !seen || over || busy || g.querySelector('.is')) return; P = Math.abs(track.children[N].offsetLeft - track.children[0].offsetLeft); if (!P) return; let x = Math.abs(g.scrollLeft); while (x < P * .5) x += P; while (x >= P * 1.5) x -= P; g.scrollLeft = -x; run = track.animate([{ transform: 'translate3d(0,0,0)' }, { transform: `translate3d(${P}px,0,0)` }], { duration: P / speed * 1000, iterations: Infinity }); };
  const later = () => { clearTimeout(timer); timer = setTimeout(() => { busy = false; go(); }, 900); };
  g.addEventListener('pointerdown', () => { busy = true; clearTimeout(timer); stop(); }); for (const e of ['pointerup', 'pointercancel']) g.addEventListener(e, later); g.addEventListener('scroll', () => { if (busy) later(); }, { passive: true });
  g.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { over = true; stop(); } }); g.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { over = false; busy = false; go(); } });
  g.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) { over = true; stop(); } }); g.addEventListener('focusout', () => { over = false; later(); });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; seen ? go() : stop(); }, { rootMargin: '80px' }).observe(g); addEventListener('resize', () => { if (g.w !== g.clientWidth) { g.w = g.clientWidth; stop(); go(); } });
  rows.push({ g, go, stop }); return head;
};
const first = row('site', 'אתרים', SITES, ([f, t, d, u]) => { const a = el(u ? 'a' : 'div'); if (u) { a.href = u; a.target = '_blank'; a.rel = 'noopener'; } a.append(pic(`img/${f}.jpg`, `מסך הבית: ${t}`, 1200, 750), el('b', '', t)); if (d) a.append(el('p', '', d)); return a; }, 34);
row('film', 'סרטונים', FILMS, ([f, t]) => {
  const b = el('button'); b.type = 'button'; b.setAttribute('aria-label', 'הפעלה: ' + t); b.append(pic(`img/v/${f}.jpg`, '', 540, 960)); b.insertAdjacentHTML('beforeend', icon(PLAY)); let v;
  b.onclick = () => { if (!v) { v = clip(f, 1); b.prepend(v); v.onplay = () => { b.classList.add('is'); rows.forEach(r => r.g.contains(b) && r.stop()); }; v.onpause = () => { b.classList.remove('is'); rows.forEach(r => r.go()); }; } if (v.paused) { all('#feed video').forEach(o => o !== v && o.pause()); v.play().catch(() => { }); } else v.pause(); }; return b;
}, 34);
if (!calm) { const b = el('button', 'round'); b.type = 'button'; b.id = 'halt'; const set = on => { moving = on; b.innerHTML = icon(on ? STOP : PLAY); b.setAttribute('aria-label', on ? 'עצירת התנועה של העבודות' : 'הפעלת התנועה של העבודות'); rows.forEach(r => on ? r.go() : r.stop()); }; b.onclick = () => set(!moving); set(true); first.append(b); }
$('fserv').append(...CARDS.map((c, i) => { const a = el('a', '', c.a || c.w); a.href = '#services'; a.onclick = () => setTimeout(() => flip(rail.children[i], true, false), calm ? 0 : 700); return a; }));

/* ---------- the wall of phones ---------- */
const phone = m => { const p = el('div', 'phone'); p.append(m); return p; };
$('colA').append(...[clip('lemon', 1), pic('img/shop.jpg', '', 720, 1280), clip('half', 1), clip('house', 1)].map(phone)); $('colB').append(...[clip('night', 1), clip('garage', 1), clip('shawarma', 1), clip('bot', 1)].map(phone));
/* a phone plays two of them at a time, so that the scroll keeps its strength */
const near = new Set(), few = innerWidth <= 1000 ? 2 : 8, vio = new IntersectionObserver(es => { for (const e of es) e.isIntersecting ? near.add(e.target) : near.delete(e.target); if (calm) return; const on = [...near].slice(0, few); all('.col video').forEach(v => { if (on.includes(v)) { if (v.paused) v.play().catch(() => { }); } else if (!v.paused) v.pause(); }); }, { threshold: .35 }); all('.col video').forEach(v => vio.observe(v));


/* ---------- accessibility menu ---------- */
const menu = $('accm'), marks = () => menu.querySelectorAll('[data-a]').forEach(b => b.setAttribute('aria-pressed', page.classList.contains(b.dataset.a))), openMenu = on => { menu.hidden = !on; $('acc').setAttribute('aria-expanded', on); if (on) menu.querySelector('button').focus(); };
const keep = () => { try { localStorage.setItem('acc', JSON.stringify(KEYS.filter(k => page.classList.contains(k)))); } catch { } marks(); dispatchEvent(new Event('resize')); };
menu.querySelectorAll('[data-a]').forEach(b => { b.onclick = () => { const k = b.dataset.a, on = page.classList.toggle(k); if (on && k === 'big') page.classList.remove('huge'); if (on && k === 'huge') page.classList.remove('big'); keep(); if (k === 'still') location.reload(); }; });
$('accr').onclick = () => { const moved = page.classList.contains('still'); page.classList.remove(...KEYS); keep(); if (moved) location.reload(); };
const bub = off => { $('bub').hidden = off; try { off ? localStorage.setItem('acc-off', 1) : localStorage.removeItem('acc-off'); } catch { } }; try { $('bub').hidden = !!localStorage.getItem('acc-off'); } catch { }
$('acch').onclick = () => { openMenu(false); bub(true); }; $('accb').onclick = e => { bub(false); openMenu(true); };
$('acc').onclick = () => openMenu(menu.hidden); menu.addEventListener('keydown', e => { if (e.key === 'Escape') { openMenu(false); $('acc').focus(); } }); document.addEventListener('pointerdown', e => { if (!menu.hidden && !menu.contains(e.target) && !$('bub').contains(e.target) && e.target !== $('accb')) openMenu(false); });
all('[data-stmt]').forEach(b => { b.onclick = () => { openMenu(false); $('stmt').showModal(); }; }); $('stmtx').onclick = () => $('stmt').close(); marks();

/* ---------- scrolling ---------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const stage = document.querySelector('.stage'), card = stage.querySelector('.card'), street = shop($('street'), 'day'), dawn = shop($('dawn'), 'dawn'), say2 = $('steps'), raw = $('raw'), cutv = $('cut');
const show = (e, o, y = 0) => { if (e.o === o) return; e.o = o; e.style.opacity = o; e.style.visibility = o > .02 ? 'visible' : 'hidden'; e.style.transform = y ? `translateY(${y}px)` : ''; };

/* the browser inside Instagram changes its own viewport units while its bars slide, and the page jumps.
   So the height is measured once and kept: --low is what is surely seen, --high is the tallest it gets. */
let low = 0, high = 0, wide = 0, M = {};
const typing = () => document.activeElement?.matches?.('input');
const measure = force => {
  const h = innerHeight, w = innerWidth; if (typing() && !force && w === wide) return false;
  if (w !== wide || !low) { wide = w; low = high = h; } else if (h < low) low = h; else if (h <= high) return false;
  high = Math.max(high, h); page.style.setProperty('--low', low + 'px'); page.style.setProperty('--high', high + 'px'); return true;
};
const place = () => {
  const y = scrollY, at = e => { const r = e.getBoundingClientRect(); return { t: r.top + y, h: r.height }; };
  M = { top: at($('top')), how: at($('how')), wall: at($('wall')), end: at($('dawn')), stage: stage.offsetHeight, card: card.offsetHeight, said: $('b1').offsetHeight, first: $('b0').offsetHeight };
  $('tel').style.setProperty('--say', say2.getBoundingClientRect().height + 'px'); street.layout(); dawn.layout(); stage.style.setProperty('--card', M.card + 'px');
  const g = street.board(), n = $('name'); if (g) Object.assign(n.style, { left: g.x + 'px', top: g.y + 'px', width: g.w + 'px', height: g.h + 'px' });
  const f = street.front(), c = $('chat'); if (f) { c.style.left = f.x + f.w / 2 + 'px'; c.style.top = f.y + Math.max(10, Math.min(f.h * .16, 60)) + 'px'; }
  draw();
};
let playing = !calm, wipe = -1;
const run = () => { const on = M.film && playing; for (const [v, use] of [[raw, wipe < 1], [cutv, wipe > 0]]) { if (on && use) { if (v.paused) v.play().catch(() => { }); } else if (!v.paused) v.pause(); } };
const setPlay = p => { playing = p; $('playp').setAttribute('d', p ? 'M5 3h4v14H5zM11 3h4v14h-4z' : 'M5 2l13 8-13 8z'); $('play').setAttribute('aria-label', p ? 'עצירה' : 'הפעלה'); run(); };

const hero = y => {
  const p = clamp((y - M.top.t) / Math.max(1, M.top.h - M.stage)), say = $('b0');
  street.paint({ dusk: smooth(.03, .42, p), night: smooth(.42, .64, p), shut: smooth(.1, .48, p), near: calm ? 0 : smooth(0, 1, p), sign: smooth(.08, .36, p) });
  show(say, 1 - smooth(.12, .24, p));
  show($('b1'), smooth(.21, .3, p));
  show($('ask1'), smooth(.42, .48, p), 10 * (1 - smooth(.42, .48, p))); show($('ask2'), smooth(.6, .66, p), 10 * (1 - smooth(.6, .66, p)));
  /* the white card shrinks to what it says, so that it is never an empty box */
  const a = smooth(.12, .28, p), tall = M.first + (M.said - M.first) * a; M.tall = tall; card.style.clipPath = `inset(${Math.max(0, M.card - tall)}px 0 0 0 round 16px)`;
};
/* one phone: while it passes on the screen, the raw clip turns into the edited one */
const how = y => {
  const cut = smooth(.36, .6, clamp((y + low - M.how.t) / (low + M.how.h)));
  if (cut !== wipe) { wipe = cut; $('cut1').style.transform = `translateX(${cut * 100}%)`; $('cutin').style.transform = `translateX(${(cut - 1) * 100}%)`; cutv.style.transform = `translateX(${(1 - cut) * 100}%)`; $('cut1').style.opacity = cut > 0 && cut < 1 ? 1 : 0; $('tagv').textContent = cut > .5 ? 'אחרי העריכה' : 'לפני העריכה'; run(); }
};
const wall = y => { if (calm) return; const p = clamp((y + high - M.wall.t) / (high + M.wall.h)); $('colA').style.transform = `translate3d(0,${-p * 34}%,0)`; $('colB').style.transform = `translate3d(0,${-34 + p * 34}%,0)`; };
/* on a phone the bubble steps up while the opening card is on screen */
const lift = y => { const top = M.top.t + M.top.h - y; $('head').classList.toggle('bare', top > 80); $('bub').style.translate = innerWidth <= 1000 && top > low * .9 ? `0 ${-((M.tall || M.card) + 4)}px` : ''; };
let asked = false;
const draw = () => {
  asked = false; const y = scrollY, on = (m, more = 0) => y + high + more > m.t && y < m.t + m.h + more; if (!M.top) return;
  if (on(M.top, 200)) hero(y); if (on(M.wall, 100)) wall(y); if (on(M.how, 200)) how(y); if (on(M.end, 200)) dawn.paint({ shut: 1 - smooth(.25, .85, clamp((y + high - M.end.t) / high)) }); lift(y);
};
const ask = () => { if (!asked) { asked = true; requestAnimationFrame(draw); } };
/* the name is typed on the sign itself: the field is see-through and the sign shows its letters and its cursor */
let blink = true, beat = 0;
paintName = () => { const n = name.trim(); typing() ? street.letters(n, '', blink) : street.letters(n || LEAD, n ? '' : '(כתבו כאן את שם העסק)'); dawn.letters(n || LEAD); };

measure(true); place(); setName(name); setPlay(playing);
document.fonts?.load?.('800 40px Heebo', 'א').then(paintName, () => { });
street.ready().then(() => $('street').classList.add('in'));
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', () => { measure(); place(); });
new ResizeObserver(() => { clearTimeout(place.t); place.t = setTimeout(place, 60); }).observe(document.querySelector('main')); new ResizeObserver(() => place()).observe(card);
$('name').addEventListener('focus', () => { blink = true; paintName(); clearInterval(beat); if (!calm) beat = setInterval(() => { blink = !blink; paintName(); }, 550); });
$('name').addEventListener('blur', () => { clearInterval(beat); paintName(); }); $('name').addEventListener('blur', () => setTimeout(() => { measure(); place(); }, 250));
new IntersectionObserver(([e]) => { M.film = e.isIntersecting; if (e.isIntersecting) for (const v of [raw, cutv]) if (v.preload !== 'auto') { v.preload = 'auto'; } run(); }, { rootMargin: '200px' }).observe($('tel')); $('play').onclick = () => setPlay(!playing);
