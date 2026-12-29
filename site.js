/* shared by every page: no copying of the site's text, and anonymous counting of visits */

/* text can't be marked or copied. Fields, and anything with class "ok" (a phone number, a mail address), stay free.
   Buttons that copy a ready message use the clipboard directly, so they still work. Screen readers are not affected. */
const free = t => { t = t && (t.nodeType === 1 ? t : t.parentElement); return !!t && !!t.closest('input, textarea, [contenteditable], .ok'); };
for (const e of ['copy', 'cut', 'selectstart', 'dragstart']) document.addEventListener(e, v => { if (!free(v.target)) v.preventDefault(); });

/* visits: Umami, without cookies. An empty id turns it off.
   Opening the site once with ?me stops counting this browser (Liron's own visits); ?me=0 counts it again */
try { const me = new URLSearchParams(location.search).get('me'); if (me !== null) me === '0' ? localStorage.removeItem('umami.disabled') : localStorage.setItem('umami.disabled', '1'); } catch { }
const ID = '224c040a-e44e-4772-8c44-cf1110832176';
if (ID && location.hostname === 'lirongraphics.github.io') {
  const s = document.createElement('script');
  Object.assign(s, { src: 'https://cloud.umami.is/script.js', defer: true });
  Object.assign(s.dataset, { websiteId: ID, domains: 'lirongraphics.github.io' });
  document.head.append(s);
}
const count = (n, d) => { try { window.umami?.track(n, d); } catch { } };
document.addEventListener('click', e => {
  const a = e.target.closest?.('a[href], button'); if (!a) return;
  if (a.href?.includes('ig.me/')) count('dm', { button: a.textContent.trim().slice(0, 40) });
  else if (a.href?.includes('instagram.com')) count('instagram');
  else if (a.href?.includes('/realestate/tour')) count('tour');
  else if (a.classList.contains('film')) count('film', { name: (a.getAttribute('aria-label') || '').slice(0, 50) });
}, true);
