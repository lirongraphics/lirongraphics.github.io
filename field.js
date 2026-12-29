import { TYPES, calendar, fresh, answer } from './agent.js?v=15';
const $ = i => document.getElementById(i), all = s => document.querySelectorAll(s), page = document.documentElement, { type, topic } = document.body.dataset;
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };

/* every ask copies a ready message and opens the Instagram chat */
all('[data-ask]').forEach(a => a.addEventListener('click', () => {
  const box = $('toast'), tell = ok => { box.textContent = ok ? 'ההודעה הועתקה. הדביקו אותה בשיחה ושלחו.' : 'ההעתקה לא הצליחה. אפשר לכתוב לי ישר בשיחה.'; box.classList.add('on'); clearTimeout(tell.t); tell.t = setTimeout(() => box.classList.remove('on'), 9000); };
  try { navigator.clipboard.writeText(`היי לירון, הגעתי מהעמוד ${topic}. אשמח לשמוע על זה לעסק שלי: `).then(() => tell(true), () => tell(false)); } catch { tell(false); }
}));

/* the sample chat: ready answers, nothing is sent anywhere */
const cal = calendar(), log = $('log'); let st = fresh(), busy = false;
const down = () => { log.scrollTop = 1e6; }, bubble = (t, me, isNew) => { log.append(el('div', 'm' + (me ? ' me' : '') + (isNew ? ' new' : ''), t)); down(); };
const send = t => { t = t.trim(); if (!t || busy) return; busy = true; bubble(t, true, true); const d = el('div', 'm dots'); d.append(el('i'), el('i'), el('i')); log.append(d); down(); setTimeout(() => { d.remove(); busy = false; bubble(answer(t, st, type, cal).reply, false, true); }, 750); };
bubble(TYPES[type].ask, true); bubble(answer(TYPES[type].ask, st, type, cal).reply);
$('quick').append(...TYPES[type].quick.map(q => { const b = el('button', '', q); b.type = 'button'; b.onclick = () => send(q); return b; }));
$('say').onsubmit = e => { e.preventDefault(); if (busy) return; send($('msg').value); $('msg').value = ''; };

/* accessibility menu, the same choices as on the main page */
const KEYS = ['big', 'huge', 'hc', 'links', 'still'], menu = $('accm'); try { (JSON.parse(localStorage.getItem('acc')) || []).forEach(k => KEYS.includes(k) && page.classList.add(k)); } catch { }
const marks = () => menu.querySelectorAll('[data-a]').forEach(b => b.setAttribute('aria-pressed', page.classList.contains(b.dataset.a))), openMenu = on => { menu.hidden = !on; $('acc').setAttribute('aria-expanded', on); if (on) menu.querySelector('button').focus(); };
const keep = () => { try { localStorage.setItem('acc', JSON.stringify(KEYS.filter(k => page.classList.contains(k)))); } catch { } marks(); };
menu.querySelectorAll('[data-a]').forEach(b => { b.onclick = () => { const k = b.dataset.a, on = page.classList.toggle(k); if (on && k === 'big') page.classList.remove('huge'); if (on && k === 'huge') page.classList.remove('big'); keep(); }; });
$('accr').onclick = () => { page.classList.remove(...KEYS); keep(); };
const bub = off => { $('bub').hidden = off; try { off ? localStorage.setItem('acc-off', 1) : localStorage.removeItem('acc-off'); } catch { } }; try { $('bub').hidden = !!localStorage.getItem('acc-off'); } catch { }
$('acch').onclick = () => { openMenu(false); bub(true); }; $('accb').onclick = () => { bub(false); openMenu(true); };
$('acc').onclick = () => openMenu(menu.hidden); menu.addEventListener('keydown', e => { if (e.key === 'Escape') { openMenu(false); $('acc').focus(); } });
document.addEventListener('pointerdown', e => { if (!menu.hidden && !menu.contains(e.target) && !$('bub').contains(e.target) && e.target !== $('accb')) openMenu(false); });
all('[data-stmt]').forEach(b => { b.onclick = () => { openMenu(false); $('stmt').showModal(); }; }); $('stmtx').onclick = () => $('stmt').close(); marks();
