import { TYPES, calendar, fresh, answer } from './agent.js?v=1';
const $ = i => document.getElementById(i), all = s => document.querySelectorAll(s), page = document.documentElement;
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const KEYS = ['big', 'huge', 'hc', 'links', 'still']; try { (JSON.parse(localStorage.getItem('acc')) || []).forEach(k => KEYS.includes(k) && page.classList.add(k)); } catch { }
const calm = page.classList.contains('still') || matchMedia('(prefers-reduced-motion:reduce)').matches; if (calm) page.classList.add('calm');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* the height is measured once: the browser inside Instagram moves its viewport units while its bars slide */
let wide = 0; const measure = () => { if (innerWidth !== wide) { wide = innerWidth; page.style.setProperty('--low', innerHeight + 'px'); } };
measure();

/* ---------- the phone opens with the scroll ---------- */
const stage = $('stage'), top0 = $('top'), labels = [...$('labels').children]; let scene = null;
const opened = () => { if (calm) return 1; const r = top0.getBoundingClientRect(), way = r.height - stage.offsetHeight; return way > 0 ? clamp(-r.top / (way * .82)) : 0; };
const flat = () => { page.classList.remove('is-3d'); page.classList.add('no-3d'); };
import('./scene.js?v=1').then(m => m.start({ canvas: $('phone'), labels, progress: opened, calm, lost: flat })).then(s => { scene = s; page.classList.add('is-3d'); }).catch(flat);

/* the two sites scroll inside their phones while the page scrolls */
const longs = [...all('[data-long]')], turn = () => { $('head').classList.toggle('on', top0.getBoundingClientRect().bottom < innerHeight - 6 && scrollY > 6); $('hint').classList.toggle('off', scrollY > 24); scene?.wake(); if (calm) return; for (const e of longs) { const r = e.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) e.style.setProperty('--s', clamp((innerHeight * .3 - r.top) / (r.height * .95)).toFixed(4)); } };
let due = 0; addEventListener('scroll', () => { due ||= requestAnimationFrame(() => { due = 0; turn(); }); }, { passive: true }); addEventListener('resize', () => { measure(); turn(); }); turn();

/* ---------- films: those on the screen play, a press opens one big ---------- */
const plays = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => { if (calm) return; if (on) { v.src ||= v.dataset.src; v.play().catch(() => { }); } else v.pause(); }), { threshold: .6 });
all('.fl').forEach(b => { plays.observe(b.firstChild); b.onclick = () => { const v = $('fv'), t = b.lastChild.textContent, f = b.dataset.f; v.poster = `img/v/${f}.jpg`; v.src = `img/v/${f}.mp4`; v.controls = calm; v.setAttribute('aria-label', t); $('ft').textContent = t; $('film').showModal(); if (!calm) v.play().catch(() => { }); }; });
$('fx').onclick = () => $('film').close(); $('film').addEventListener('close', () => $('fv').pause()); $('film').addEventListener('click', e => { if (e.target === $('film')) $('film').close(); });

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
