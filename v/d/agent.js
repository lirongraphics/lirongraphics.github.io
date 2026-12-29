// Sample businesses and the ready-made answers of the demo agent. Nothing here is sent anywhere.
const DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
export const TYPES = {
  clinic: { label: 'קליניקה', book: 'ייעוץ', ask: 'היי, כמה עולה הלבנה?', quick: ['יש משהו מחר?', 'כואבת לי השן', 'איפה אתם נמצאים?'], object: 'הבקבוק',
    svc: [['הלבנה', /הלבנ|להלבין|לבנות/, 'הלבנה מתחילה מ-1,200 ₪, והמחיר הסופי נקבע בבדיקה.'], ['שיננית', /שיננ|אבנית|ניקוי/, 'טיפול שיננית עולה 350 ₪ ולוקח בערך 40 דקות.'], ['השתלה', /שתל/, 'שתל מתחיל מ-3,500 ₪. מחיר מדויק נותנים רק אחרי צילום.'], ['יישור שיניים', /יישור|ליישר|קשתיות/, 'יישור שקוף מתחיל מ-9,000 ₪, ואפשר לשלם בתשלומים.']],
    vague: 'המחיר תלוי בטיפול. הלבנה, למשל, מתחילה מ-1,200 ₪, והייעוץ הראשון בלי עלות.', urgent: [/כואב|כאב|נפוח|דימום|נשבר|דחוף/, 'לא נעים לשמוע. אני לא יכול לאבחן בהודעה, אז העברתי את זה עכשיו לצוות.'] },
  garage: { label: 'מוסך', book: 'תור למוסך', ask: 'ערב טוב, כמה עולה טיפול 10,000?', quick: ['אפשר להביא מחר?', 'נדלקה לי נורה אדומה', 'עד מתי אתם פתוחים?'], object: 'הגלגל',
    svc: [['טיפול 10,000', /10,?000|טיפול (קטן|שנתי|תקופתי)|שמן/, 'טיפול 10,000 עולה בערך 850 ₪, תלוי בדגם הרכב.'], ['בלמים', /בלמים|ברקס|רפידות/, 'החלפת רפידות מתחילה מ-450 ₪ לסרן.'], ['מזגן', /מזגן|גז/, 'בדיקת מזגן ומילוי גז עולים 320 ₪.'], ['הכנה לטסט', /טסט/, 'הכנה לטסט עולה 250 ₪, בלי האגרה.']],
    vague: 'המחיר תלוי ברכב ובעבודה. טיפול 10,000, למשל, עולה בערך 850 ₪.', urgent: [/נורה|נתקע|תקוע|גרר|עשן|רעש|לא מניע|דחוף/, 'אני לא יכול לאבחן תקלה בהודעה, אז העברתי את זה עכשיו לצוות. אם נדלקה נורה אדומה, עדיף לא להמשיך לנסוע.'] },
  cafe: { label: 'בית קפה', book: 'שולחן', ask: 'היי, כמה עולה ארוחת בוקר זוגית?', quick: ['יש מקום מחר ב-9:00?', 'יש אופציה טבעונית?', 'איפה אתם נמצאים?'], object: 'הכוס',
    svc: [['ארוחת בוקר', /ארוח|בוקר זוגי|זוגית/, 'ארוחת בוקר זוגית עולה 138 ₪, עם שתייה חמה ומיץ.'], ['קפה', /קפה|הפוך|אספרסו/, 'הפוך גדול עולה 16 ₪.'], ['אירוע', /אירוע|יום הולדת|חוגגים/, 'אירועים קטנים מתחילים מ-120 ₪ לאדם.'], ['אוכל טבעוני', /טבעוני|צמחוני|גלוטן/, 'כן, יש ארוחת בוקר טבעונית ב-72 ₪.']],
    vague: 'ארוחת בוקר זוגית עולה 138 ₪, והפוך גדול 16 ₪.', urgent: [/אלרגי/, 'באלרגיה אני לא עונה לבד. העברתי את השאלה למטבח ויחזרו אליכם.'] },
  realty: { label: 'נדל"ן', book: 'סיור בדירה', ask: 'היי, ראיתי את הדירה בת 4 החדרים. כמה היא עולה?', quick: ['אפשר לראות אותה מחר?', 'יש חניה?', 'המחיר גמיש?'], object: 'דגם הבית',
    svc: [['דירת 4 חדרים', /4|ארבע|הדירה|אותה/, 'דירת 4 החדרים מוצעת ב-2,450,000 ₪. היא בקומה שלישית עם מעלית.'], ['חניה', /חני[הי]|מחסן/, 'יש חניה אחת בטאבו ומחסן.'], ['שכירות', /שכיר|להשכרה/, 'להשכרה יש כרגע דירת 3 חדרים ב-5,900 ₪ לחודש.']],
    vague: 'דירת 4 החדרים מוצעת ב-2,450,000 ₪.', urgent: [/גמיש|הנחה|להוריד|משכנתא|חוזה/, 'על זה אני לא עונה לבד. העברתי את השאלה לסוכן ויחזרו אליכם.'] },
  other: { label: 'משהו אחר', book: 'שיחת היכרות', ask: 'היי, אפשר לקבל פרטים ומחיר?', quick: ['אפשר לדבר מחר?', 'אתם פתוחים בשישי?', 'אתה בוט?'], object: 'הקופסאות', svc: [],
    vague: 'המחיר תלוי במה שצריך, אז קובעים שיחה קצרה ומקבלים הצעה מסודרת.', urgent: [/דחוף/, 'הבנתי שזה דחוף. העברתי את זה עכשיו לצוות.'] },
};
const PLAN = [[['09:00', 'מיכל ר.'], ['10:30'], ['12:00', 'יוסי ב.'], ['17:00']], [['09:30'], ['11:00', 'דנה ל.'], ['12:30'], ['17:30']], [['09:00'], ['10:30', 'עומר ש.'], ['12:00'], ['16:00']]];
export const calendar = (now = new Date()) => {
  const out = [], d = new Date(now.getFullYear(), now.getMonth(), now.getDate()); let n = 0;
  while (out.length < 3) { d.setDate(d.getDate() + 1); n++; if (d.getDay() === 6) continue; const day = DAYS[d.getDay()]; out.push({ day, date: `${d.getDate()}.${d.getMonth() + 1}`, tomorrow: n === 1, slots: PLAN[out.length].filter(([t]) => d.getDay() !== 5 || t < '13:00').map(([time, taken]) => ({ id: `${out.length}-${time}`, time, taken, day, tomorrow: n === 1 })) }); }
  return out;
};
export const label = s => `${s.tomorrow ? 'מחר' : 'יום ' + s.day} ב-${s.time}`;
const at = s => (s.tomorrow ? '' : 'ב') + label(s);
const either = l => l.map((s, i) => i && l[i - 1].day === s.day ? 'ב-' + s.time : at(s)).join(' או ');
const word = (t, w) => new RegExp(`(^|[^א-ת])(ו?[בלה]?)${w}(?![א-ת])`).test(t);

export const fresh = () => ({ wait: null, pick: null, near: [], who: null, booked: null, topic: null });
export function answer(text, st, type, cal) {
  const B = TYPES[type], t = text.trim(), free = cal.flatMap(d => d.slots).filter(s => !s.taken && s.id !== st.booked), facts = [], events = [];
  const say = m => ({ reply: [...facts, m].filter(Boolean).join('\n'), events });
  const pair = () => [free[0], free.find(s => s.day !== free[0].day)].filter(Boolean);
  const offer = l => { st.wait = 'slot'; st.near = l.map(s => s.id); return `יש פנוי ${either(l)}. מה נוח?`; };
  const book = s => { const moved = st.booked; st.booked = s.id; st.wait = null; st.pick = null; events.push({ kind: moved ? 'moved' : 'booked', slot: s }); return `סגור ${st.who}, ${moved ? 'העברתי' : 'קבעתי ' + B.book} ל${label(s)}. תישלח תזכורת ${s.tomorrow ? 'שעתיים' : 'יום'} לפני.`; };

  // time and day
  const c = t.match(/(?:^|[^\d])(\d{1,2})[:.](\d{2})(?!\d)/), p = t.match(/(?:^|[^א-ת\d])(?:ב|ל|[בל]?שעה )-?(\d{1,2})(?![\d.,:%])/), bare = st.wait === 'slot' && t.match(/^\D{0,6}(\d{1,2})\D{0,3}$/);
  const H = c ? +c[1] : p ? +p[1] : bare ? +bare[1] : null, M = c ? +c[2] : null, days = DAYS.filter(d => word(t, d) && !(d === 'שני' && /שני ה/.test(t))), tom = word(t, 'מחר'), part = /בבוקר/.test(t) ? 'am' : /אחר הצהריים|בערב/.test(t) ? 'pm' : null;
  const open = /פתוח|שעות פ|עד מתי|סגור(?!ה)/.test(t), timed = !(open && H === null) && (H !== null || days.length || tom || (part && st.wait === 'slot'));
  const svc = B.svc.filter(x => x[1].test(t)), price = /כמה(?! זמן)|מחיר|עולה|עלות/.test(t);
  if (svc.length && !(timed && st.wait === 'slot')) { st.topic = svc[0][0]; facts.push(...svc.map(x => x[2])); }
  if (/איפה|כתובת|להגיע|ממוקמ/.test(t)) facts.push("אנחנו ברחוב הדקל 12, ויש חניה מאחורי הבניין.");
  if (open) facts.push("פתוחים א'-ה' 9:00-19:00 וביום ו' עד 13:00. כאן אני עונה גם כשסגור.");
  if (/בוט|רובוט|בן אדם|מי אתה|אמיתי/.test(t) && !/לדבר/.test(t)) facts.push('אני העוזר הדיגיטלי של העסק. אני עונה על שאלות וקובע תורים, ומה שצריך בן אדם עובר לצוות.');

  if (/לנשום|נחנק|דימום חזק|לא מגיב/.test(t)) { events.push({ kind: 'staff', text: t }); return { reply: 'זה נשמע דחוף ואני לא יכול לעזור בזה בהודעות. צריך להתקשר עכשיו ל-101. אני מעדכן גם את הצוות.', events }; }
  if (B.urgent[0].test(t)) { events.push({ kind: 'staff', text: t }); facts.length = 0; facts.push(B.urgent[1]); return say(st.booked ? '' : 'בינתיים אפשר לשמור ' + B.book + '. ' + offer(pair())); }
  if (/לדבר עם|נציג|שיתקשרו|תתקשרו|תחזרו/.test(t)) { events.push({ kind: 'staff', text: t }); return say('העברתי את הבקשה לצוות, ויחזרו אליכם בשעות הפעילות.'); }
  if (/לבטל|ביטול/.test(t)) { if (!st.booked) return say('אין כרגע משהו קבוע על השם שלכם.'); st.booked = null; events.push({ kind: 'cancelled' }); return say('ביטלתי. אם תרצו לקבוע מחדש, כתבו לי כאן.'); }

  if (timed) {
    const fit = s => { const [h, m] = s.time.split(':').map(Number); return (!days.length && !tom || days.includes(s.day) || (tom && s.tomorrow)) && (H === null || ((h === H || h === H + 12) && (M === null || m === M))) && (!part || H !== null || (part === 'am' ? h < 12 : h >= 12)); };
    let hit = free.filter(fit); const near = hit.filter(s => st.near.includes(s.id)); if (st.wait === 'slot' && near.length === 1) hit = near;
    if (hit.length === 1) { st.pick = hit[0].id; if (st.who) return say(book(hit[0])); st.wait = 'name'; return say(`${label(hit[0])} פנוי. על איזה שם לרשום?`); }
    if (hit.length) return say(offer(hit.slice(0, 3)));
    const same = free.filter(s => days.includes(s.day) || (tom && s.tomorrow)); return say('השעה הזאת לא פנויה. ' + offer(same.length ? same.slice(0, 3) : pair()));
  }
  if (st.wait === 'name' && !facts.length && !/\?/.test(t)) {
    const n = t.replace(/^(היי|כן|אוקיי|בטח|סבבה)[\s,]+/, '').replace(/^(קוראים לי|השם שלי|שמי|אני|זה|על שם)\s+/, '').replace(/[.!,]+$/, '').trim();
    if (/^[א-תa-zA-Z'׳\-\s]{2,24}$/.test(n) && !/^(לא|כן|רגע|תודה|ב?בוקר|ב?ערב|ב?צהריים|אולי)$/.test(n)) { st.who = n; return say(book(free.find(s => s.id === st.pick))); }
    return say('על איזה שם לרשום?');
  }
  if (st.wait === 'name' && facts.length) return say('ועל איזה שם לרשום?');
  if (/להזיז|לשנות|להעביר|לדחות/.test(t) && st.booked) return say(offer(pair()));
  if (price && !svc.length) facts.push(B.vague);
  if (facts.length) return say(st.booked ? '' : (st.wait === 'slot' ? '' : `רוצים לקבוע ${B.book}? `) + offer(pair()));
  if (/תור|לקבוע|פנוי|מקום|מתי|אפשר לראות|^(כן|בטח|יאללה|אשמח|מעולה)/.test(t)) return say(offer(pair()));
  if (/תודה|מעולה|סבבה|אחלה/.test(t)) return say('בשמחה. אם צריך עוד משהו, אני כאן.');
  if (/^(היי|הי|שלום|ערב טוב|בוקר טוב)/.test(t) && t.length < 16) return say('היי, איך אפשר לעזור?');
  events.push({ kind: 'staff', text: t }); return say('על זה אין לי תשובה בטוחה, אז העברתי את השאלה לצוות ולא ניחשתי.');
}
