import { TYPES, calendar, fresh, answer } from './agent.js';
const $ = i => document.getElementById(i), all = s => document.querySelectorAll(s), page = document.documentElement;
const KEYS = ['big', 'huge', 'hc', 'links', 'still'];
try { (JSON.parse(localStorage.getItem('acc')) || []).forEach(k => KEYS.includes(k) && page.classList.add(k)); } catch { }
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || page.classList.contains('still');

/* contact: copy a ready message, then the link itself opens the Instagram chat */
let hush;
const tell = ok => { const box = $('toast'); box.textContent = ok ? 'ההודעה הועתקה. הדביקו אותה בשיחה ושלחו.' : 'ההעתקה לא הצליחה. אפשר לכתוב לי ישר בשיחה.'; box.classList.add('on'); clearTimeout(hush); hush = setTimeout(() => box.classList.remove('on'), 9000); };
all('[data-ask]').forEach(a => a.addEventListener('click', () => {
  const text = 'היי לירון, הגעתי מהאתר.' + (a.dataset.ask ? ` אשמח לשמוע על ${a.dataset.ask}.` : ' אשמח שתסתכל על העמוד שלי: ');
  try { navigator.clipboard.writeText(text).then(() => tell(true), () => tell(false)); } catch { tell(false); }
}));

/* the opening strip: its videos run only on screen and can be paused */
const loop = document.querySelector('[data-loop]'), toggle = loop.querySelector('[data-loop-toggle]');
let seen = false, held = calm;
const sync = () => { loop.querySelectorAll('video').forEach(v => { v.muted = true; seen && !held ? v.play().catch(() => { }) : v.pause(); }); toggle.setAttribute('aria-label', held ? 'הפעלת הסרטונים' : 'עצירת הסרטונים'); toggle.querySelector('path').setAttribute('d', held ? 'M7 4l13 8-13 8z' : 'M6 4h4v16H6zM14 4h4v16h-4z'); };
toggle.addEventListener('click', () => { held = !held; sync(); });
new IntersectionObserver(es => { seen = es[0].isIntersecting; sync(); }, { threshold: .2 }).observe(loop);

/* films: one at a time */
all('.film').forEach(b => { const v = b.querySelector('video'); v.muted = true;
  b.addEventListener('click', () => { if (v.paused) { all('.film video').forEach(o => o !== v && o.pause()); v.play().catch(() => { }); } else v.pause(); });
  v.addEventListener('play', () => b.setAttribute('aria-pressed', 'true')); v.addEventListener('pause', () => b.setAttribute('aria-pressed', 'false')); });
all('.strip, .rail').forEach(r => r.addEventListener('keydown', e => { if (e.target !== r || !/^Arrow(Left|Right)$/.test(e.key)) return; e.preventDefault(); r.scrollBy({ left: e.key === 'ArrowLeft' ? -300 : 300, behavior: calm ? 'auto' : 'smooth' }); }));

/* the agent: canned answers, nothing leaves the page */
const type = 'cafe', days = calendar(), state = fresh(); let busy = false;
const line = (t, me) => { const m = document.createElement('p'); m.className = 'm' + (me ? ' me' : ''); m.textContent = t; $('log').append(m); $('log').scrollTop = 1e6; };
const send = t => { t = t.trim(); if (!t || busy) return; busy = true; line(t, true); setTimeout(() => { line(answer(t, state, type, days).reply); busy = false; }, 700); };
line(TYPES[type].ask, true); line(answer(TYPES[type].ask, state, type, days).reply);
$('quick').append(...TYPES[type].quick.map(q => { const b = document.createElement('button'); b.type = 'button'; b.textContent = q; b.onclick = () => send(q); return b; }));
$('say').addEventListener('submit', e => { e.preventDefault(); if (busy) return; send($('msg').value); $('msg').value = ''; });

/* accessibility menu: choices are kept on the device */
const menu = $('accm'), marks = () => menu.querySelectorAll('[data-a]').forEach(b => b.setAttribute('aria-pressed', page.classList.contains(b.dataset.a)));
const openMenu = on => { menu.hidden = !on; $('acc').setAttribute('aria-expanded', on); if (on) menu.querySelector('button').focus(); };
const keep = () => { try { localStorage.setItem('acc', JSON.stringify(KEYS.filter(k => page.classList.contains(k)))); } catch { } marks(); };
menu.querySelectorAll('[data-a]').forEach(b => { b.onclick = () => { const k = b.dataset.a, on = page.classList.toggle(k); if (on && k === 'big') page.classList.remove('huge'); if (on && k === 'huge') page.classList.remove('big'); keep(); if (k === 'still') location.reload(); }; });
$('accr').onclick = () => { const moved = page.classList.contains('still'); page.classList.remove(...KEYS); keep(); if (moved) location.reload(); };
const bub = off => { $('bub').hidden = off; try { off ? localStorage.setItem('acc-off', 1) : localStorage.removeItem('acc-off'); } catch { } };
try { $('bub').hidden = !!localStorage.getItem('acc-off'); } catch { }
$('acch').onclick = () => { openMenu(false); bub(true); }; $('accb').onclick = () => { bub(false); openMenu(true); }; $('acc').onclick = () => openMenu(menu.hidden);
menu.addEventListener('keydown', e => { if (e.key === 'Escape') { openMenu(false); $('acc').focus(); } });
document.addEventListener('pointerdown', e => { if (!menu.hidden && !menu.contains(e.target) && !$('acc').contains(e.target) && e.target !== $('accb')) openMenu(false); });
all('[data-stmt]').forEach(b => { b.onclick = () => { openMenu(false); $('stmt').showModal(); }; }); $('stmtx').onclick = () => $('stmt').close(); marks();
