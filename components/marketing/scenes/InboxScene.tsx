'use client';

import type { ReactNode } from 'react';
import type { Lang } from '@/lib/product-map';
import { SceneFoot } from './SceneFoot';
import { ease, span, useSceneClock } from './useSceneClock';

/**
 * Omni-channel inbox, live, in the middle of a working morning: WhatsApp, Instagram (a DM and a comment under a
 * post), Messenger, Telegram and the website chat keep landing in one list with their channel marks. A returning
 * customer writes on WhatsApp from her phone (bottom left, with her earlier chat); her conversation jumps to the top,
 * the AI agent answers at once with the price from the company's own price list, her card updates itself, and when
 * she asks for a discount that is not in the data the AI hands the chat to a person, who answers.
 * Owner: "we are omnichannel — if we show only WhatsApp people think it is WhatsApp Web". Names are made up.
 */

type Ch = 'wa' | 'ig' | 'fb' | 'tg' | 'web';
type St = 'done' | 'hum';
/** A conversation in the list: `ev` are the loop moments the customer writes; rows with `base` were there before. */
type Row = { id: string; ch: Ch; name: string; time: string; base?: number; st?: St; ev: number[]; ai?: number };

const C1 = 2400, AI1 = [2800, 4600], LEARN = 5000, C2 = 8400, AI2 = [8900, 10400], HAND = 10700, HUMAN = [11400, 14600], N1 = 14800, C3 = 18600;
const TOTAL = 22500;
const STILL = 16200;

const ROWS: Row[] = [
  { id: 'M', ch: 'tg', name: 'Murad Q.', time: '10:36', base: 3, st: 'done', ev: [] },
  { id: 'K', ch: 'wa', name: 'Kamilə R.', time: '10:33', base: 2, st: 'hum', ev: [] },
  { id: 'E', ch: 'fb', name: 'Elnur T.', time: '10:31', base: 1, st: 'done', ev: [] },
  { id: 'A', ch: 'wa', name: 'Aysel H.', time: '15.11', base: 0, ev: [C1, C2, C3] },
  { id: 'V', ch: 'web', name: 'Vüsal K.', time: '10:20', base: -1, st: 'done', ev: [] },
  { id: 'G', ch: 'ig', name: 'Gülnar S.', time: '10:12', base: -2, st: 'hum', ev: [] },
  { id: 'N', ch: 'wa', name: 'Nərgiz A.', time: '09:58', base: -3, st: 'hum', ev: [] },
  { id: 'Z', ch: 'fb', name: 'Zaur İ.', time: '09:47', base: -4, st: 'done', ev: [] },
  { id: 'U', ch: 'tg', name: 'Tural Ə.', time: '09:31', base: -5, st: 'done', ev: [] },
  { id: 'R', ch: 'ig', name: 'Rauf Ş.', time: '10:41', ev: [4000] },
  { id: 'S', ch: 'fb', name: 'Səbinə K.', time: '10:42', ev: [6000], ai: 6800 },
  { id: 'O', ch: 'tg', name: 'Orxan B.', time: '10:43', ev: [12000], ai: 12800 },
  { id: 'F', ch: 'web', name: 'Fərid A.', time: '10:44', ev: [17000], ai: 17800 },
  { id: 'L', ch: 'ig', name: 'Leyla M.', time: '10:44', ev: [20000], ai: 20800 },
];
const CHIPS: Ch[] = ['wa', 'ig', 'fb', 'tg', 'web'];
const BASE: Record<Ch, number> = { wa: 14, ig: 9, fb: 5, tg: 6, web: 4 };

type K = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'h7' | 'c1' | 'ai1' | 'c2' | 'ai2' | 'n1' | 'c3';
type Msg = { who: 'c' | 'ai' | 'h' | 'sys' | 'day'; k: K | 'sys' | 0 | 1 | 2; crm: number; ph: number; tm?: string };
// Who says what, when: the moment it shows in the CRM and on the customer's phone (-1: earlier history).
const THREAD: Msg[] = [
  { who: 'day', k: 0, crm: -1, ph: -1 },
  { who: 'c', k: 'h1', crm: -1, ph: -1, tm: '18:20' },
  { who: 'ai', k: 'h2', crm: -1, ph: -1, tm: '18:20' },
  { who: 'c', k: 'h3', crm: -1, ph: -1, tm: '18:22' },
  { who: 'ai', k: 'h4', crm: -1, ph: -1, tm: '18:22' },
  { who: 'c', k: 'h5', crm: -1, ph: -1, tm: '18:23' },
  { who: 'day', k: 1, crm: -1, ph: -1 },
  { who: 'c', k: 'h6', crm: -1, ph: -1, tm: '14:05' },
  { who: 'h', k: 'h7', crm: -1, ph: -1, tm: '14:07' },
  { who: 'day', k: 2, crm: C1, ph: C1 - 200 },
  { who: 'c', k: 'c1', crm: C1, ph: C1 - 200, tm: '10:41' },
  { who: 'ai', k: 'ai1', crm: AI1[1], ph: AI1[1] + 300, tm: '10:41' },
  { who: 'c', k: 'c2', crm: C2, ph: C2 - 200, tm: '10:42' },
  { who: 'ai', k: 'ai2', crm: AI2[1], ph: AI2[1] + 300, tm: '10:42' },
  { who: 'sys', k: 'sys', crm: HAND, ph: 1e9 },
  { who: 'h', k: 'n1', crm: N1, ph: N1 + 300, tm: '10:43' },
  { who: 'c', k: 'c3', crm: C3, ph: C3 - 200, tm: '10:44' },
];

const T = {
  az: { all: 'Hamısı', days: ['14 noyabr', '15 noyabr', 'Bu gün'], snip: { M: 'Şənbə günü işləyirsiniz?', K: 'Köçürmə ilə ödəmək olar?', E: 'Xalça yuyulması da var?', V: 'Müqavilə ilə işləyirsiniz?', G: 'Ünvanı göndərdim', N: 'Sabaha saat 9 olar?', Z: 'Qiymət ƏDV ilə?', U: 'Təşəkkürlər, gözləyirik', R: 'Şərh: «Qiymət neçədir? 👀»', S: 'Pəncərə silmək neçəyədir?', O: 'Sabah gələ bilərsiniz?', F: 'Hesab-faktura verirsiniz?', L: 'Ofisiniz haradadır?' }, st: { comment: 'Yeni şərh', typing: 'AI yazır…', done: 'AI cavab verdi' }, ai: 'AI agent',
    m: { h1: 'Salam! 3 otaqlı mənzilin təmizliyi neçəyədir?', h2: 'Salam! Mənzil təmizliyi (3 otaq) — 90 AZN. Hansı gün sizə rahatdır?', h3: 'Şənbə, saat 11-də olar?', h4: 'Qeyd etdik: şənbə, 11:00. Ünvanı yazın, zəhmət olmasa.', h5: 'Nəsimi, Füzuli küç. 61, mənzil 8', h6: 'Təmizlik əla idi, çox sağ olun! 🙏', h7: 'Sizə xidmət etmək xoş idi! Yenə gözləyirik 🙂', c1: 'Salam! İndi ofis lazımdır: 80 m² neçəyədir?', ai1: 'Salam! Ofis təmizliyi (100 m²-ə qədər) — 120 AZN. Hansı gün sizə rahatdır?', c2: 'Sabah saat 10-da. Endirim edərsiniz?', ai2: 'Qeyd etdik: sabah 10:00. Endirim barədə menecerimiz Nigar sizə yazacaq.', sys: 'AI söhbəti Nigar Ə.-yə ötürdü', n1: 'Salam, mən Nigar! Təkrar sifarişə 10% endirim edirik. Sabah 10:00-da gəlirik 🙂', c3: 'Əla, sağ olun! Gözləyirik 🙏' },
    cp: { mode: 'AI agent cavab verir', typing: 'AI yazır…', src: 'Qiymət siyahısı', row: 'Ofis təmizliyi, 100 m²-ə qədər', replied: 'AI 2 saniyədə cavab verdi', nodata: 'Endirim məlumatlarınızda yoxdur', hand: 'insana ötürür', took: 'Nigar Ə. söhbəti götürdü', send: 'Göndər', ph: 'Mesaj yazın…', sent: 'Nigar Ə. cavab verdi' },
    card: 'Müştəri', qh: 'Sürətli əməllər', qa: ['Tapşırıq', 'Sövdələşmə', 'Qeyd', 'Xatırlat'], f: ['Telefon', 'Mənbə', 'Maraq', 'Məsul'], int: ['Mənzil təmizliyi', 'Ofis təmizliyi · 80 m²', 'Ofis təmizliyi · 80 m² · sabah 10:00'],
    jh: 'Müştəri yolu', jr: [['Sorğu: ofis təmizliyi', 'bu gün, 10:41'], ['Sifariş icra olundu', '15 noyabr'], ['Sorğu: mənzil təmizliyi', '14 noyabr'], ['Instagram-da şərh', '2 noyabr'], ['Zəng · 2 dəq', '1 noyabr']],
    pn: { online: 'onlayn', typing: 'yazır…', notice: 'Siz biznes hesabı ilə yazışırsınız', input: 'Mesaj' }, steps: ['Bütün kanallar', 'AI cavab verir', 'Müştəri kartı', 'İnsana ötürür'], label: 'Canlı nümunə: bütün kanallar bir Inbox-da, müştərinin telefonu və müştəri kartı' },
  ru: { all: 'Все', days: ['14 ноября', '15 ноября', 'Сегодня'], snip: { M: 'Работаете в субботу?', K: 'Можно оплатить переводом?', E: 'Ковры тоже чистите?', V: 'Работаете по договору?', G: 'Адрес отправила', N: 'Можно на завтра в 9?', Z: 'Цена с НДС?', U: 'Спасибо, ждём', R: 'Комментарий: «Сколько стоит? 👀»', S: 'Сколько стоит мойка окон?', O: 'Завтра сможете приехать?', F: 'Выставляете счёт-фактуру?', L: 'Где ваш офис?' }, st: { comment: 'Комментарий', typing: 'AI пишет…', done: 'AI ответил' }, ai: 'AI-агент',
    m: { h1: 'Здравствуйте! Сколько стоит уборка 3-комнатной квартиры?', h2: 'Здравствуйте! Уборка квартиры (3 комнаты) — 90 AZN. Какой день вам удобен?', h3: 'В субботу в 11 можно?', h4: 'Отметили: суббота, 11:00. Напишите адрес, пожалуйста.', h5: 'Nəsimi, ул. Füzuli 61, кв. 8', h6: 'Уборка была отличной, спасибо! 🙏', h7: 'Рады были помочь! Ждём вас снова 🙂', c1: 'Здравствуйте! Теперь нужен офис: сколько за 80 м²?', ai1: 'Здравствуйте! Уборка офиса (до 100 м²) — 120 AZN. Какой день вам удобен?', c2: 'Завтра в 10. А скидку сделаете?', ai2: 'Отметили: завтра в 10:00. О скидке вам напишет наш менеджер Nigar.', sys: 'AI передал разговор: Nigar Ə.', n1: 'Здравствуйте, это Nigar! На повторный заказ скидка 10%. Завтра в 10:00 приедем 🙂', c3: 'Отлично, спасибо! Ждём 🙏' },
    cp: { mode: 'Отвечает AI-агент', typing: 'AI пишет…', src: 'Прайс-лист', row: 'Уборка офиса, до 100 м²', replied: 'AI ответил за 2 секунды', nodata: 'Скидки нет в ваших данных', hand: 'передаёт человеку', took: 'Nigar Ə. взяла разговор', send: 'Отправить', ph: 'Напишите сообщение…', sent: 'Nigar Ə. ответила' },
    card: 'Клиент', qh: 'Быстрые действия', qa: ['Задача', 'Сделка', 'Заметка', 'Напомнить'], f: ['Телефон', 'Источник', 'Интерес', 'Менеджер'], int: ['Уборка квартиры', 'Уборка офиса · 80 м²', 'Уборка офиса · 80 м² · завтра 10:00'],
    jh: 'Путь клиента', jr: [['Запрос: уборка офиса', 'сегодня, 10:41'], ['Заказ выполнен', '15 ноября'], ['Запрос: уборка квартиры', '14 ноября'], ['Комментарий в Instagram', '2 ноября'], ['Звонок · 2 мин', '1 ноября']],
    pn: { online: 'в сети', typing: 'печатает…', notice: 'Вы пишете бизнес-аккаунту', input: 'Сообщение' }, steps: ['Все каналы', 'AI отвечает', 'Карточка клиента', 'Менеджеру'], label: 'Живой пример: все каналы в одном Inbox, телефон клиента и карточка клиента' },
  en: { all: 'All', days: ['14 November', '15 November', 'Today'], snip: { M: 'Are you open on Saturday?', K: 'Can I pay by bank transfer?', E: 'Do you clean carpets too?', V: 'Do you work under contract?', G: 'I sent the address', N: 'Tomorrow at 9, possible?', Z: 'Is VAT included?', U: 'Thanks, we’ll wait', R: 'Comment: “How much? 👀”', S: 'How much is window cleaning?', O: 'Can you come tomorrow?', F: 'Do you issue invoices?', L: 'Where is your office?' }, st: { comment: 'New comment', typing: 'AI is typing…', done: 'AI replied' }, ai: 'AI agent',
    m: { h1: 'Hi! How much is cleaning a 3-room flat?', h2: 'Hello! Flat cleaning (3 rooms) is 90 AZN. Which day suits you?', h3: 'Saturday at 11, is that OK?', h4: 'Noted: Saturday, 11:00. Please send the address.', h5: 'Nəsimi, Füzuli st. 61, flat 8', h6: 'The cleaning was great, thank you! 🙏', h7: 'Glad to help! See you again 🙂', c1: 'Hi! Now I need an office: how much for 80 m²?', ai1: 'Hello! Office cleaning (up to 100 m²) is 120 AZN. Which day suits you?', c2: 'Tomorrow at 10. Any discount?', ai2: 'Noted: tomorrow at 10:00. Our manager Nigar will write to you about a discount.', sys: 'AI handed the chat to Nigar Ə.', n1: 'Hi, this is Nigar! 10% off a repeat order. We’ll be there tomorrow at 10:00 🙂', c3: 'Great, thanks! See you then 🙏' },
    cp: { mode: 'The AI agent replies', typing: 'AI is typing…', src: 'Price list', row: 'Office cleaning, up to 100 m²', replied: 'AI replied in 2 seconds', nodata: 'No discount in your data', hand: 'hands over to a person', took: 'Nigar Ə. took the chat', send: 'Send', ph: 'Write a message…', sent: 'Nigar Ə. replied' },
    card: 'Customer', qh: 'Quick actions', qa: ['Task', 'Deal', 'Note', 'Remind'], f: ['Phone', 'Source', 'Interest', 'Owner'], int: ['Flat cleaning', 'Office cleaning · 80 m²', 'Office cleaning · 80 m² · tomorrow 10:00'],
    jh: 'Customer journey', jr: [['Enquiry: office cleaning', 'today, 10:41'], ['Order completed', '15 November'], ['Enquiry: flat cleaning', '14 November'], ['Comment on Instagram', '2 November'], ['Call · 2 min', '1 November']],
    pn: { online: 'online', typing: 'typing…', notice: 'You are chatting with a business account', input: 'Message' }, steps: ['Every channel', 'AI replies', 'Customer card', 'Hands over'], label: 'Live sample: every channel in one inbox, the customer’s phone and the customer card' },
} as const;

const GLYPH: Record<Ch, ReactNode> = {
  wa: <path d="M8 2.2a5.8 5.8 0 0 0-5 8.7L2.3 13.7l2.9-.7A5.8 5.8 0 1 0 8 2.2zm2.9 7.6c-.1.4-.7.7-1 .7-.3 0-.6.1-2-.5-1.6-.7-2.6-2.4-2.7-2.5-.1-.1-.6-.9-.6-1.6s.4-1.1.5-1.3c.1-.2.3-.2.4-.2h.3c.1 0 .2 0 .3.3l.5 1.1c0 .1.1.2 0 .3l-.2.3-.2.3c-.1.1-.2.2-.1.4.1.2.5.8 1 1.3.7.6 1.2.8 1.4.9.2.1.3.1.4-.1l.5-.6c.1-.2.2-.1.4-.1l1.1.5c.2.1.3.1.3.2v.6z" fill="#fff" />,
  ig: <g fill="none" stroke="#fff" strokeWidth="1.4"><rect x="3" y="3" width="10" height="10" rx="3" /><circle cx="8" cy="8" r="2.4" /><circle cx="11" cy="5" r=".5" fill="#fff" /></g>,
  fb: <><path d="M8 2.2c-3.3 0-5.8 2.4-5.8 5.6 0 1.7.7 3.1 1.8 4.1v2l1.9-1c.6.2 1.3.3 2.1.3 3.3 0 5.8-2.4 5.8-5.5S11.3 2.2 8 2.2z" fill="#fff" /><path d="M4.6 9.6 6.9 7l1.3 1.2L10.6 7 8.4 9.5 7.1 8.4z" fill="#7a3cff" /></>,
  tg: <path d="M2.6 7.7 12.8 3.6c.5-.2.9.1.8.7l-1.7 8.1c-.1.5-.5.7-.9.4L8.4 11l-1.3 1.3c-.2.2-.3.2-.5.2l.2-2.6 4.6-4.2c.2-.2 0-.3-.3-.1L5.4 9.2 2.9 8.4c-.5-.2-.5-.5-.3-.7z" fill="#fff" />,
  web: <path d="M3 4.2C3 3.5 3.5 3 4.2 3h7.6c.7 0 1.2.5 1.2 1.2v5.4c0 .7-.5 1.2-1.2 1.2H7l-2.6 2.2v-2.2h-.2C3.5 10.8 3 10.3 3 9.6zM5 5.6h6M5 7.8h4" fill="none" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" />,
};
const Mark = ({ ch, s = '' }: { ch: Ch; s?: string }) => <span className={`ib-ch ib-${ch} ${s}`}><svg viewBox="0 0 16 16" aria-hidden="true">{GLYPH[ch]}</svg></span>;
const initials = (n: string) => n.split(/\s+/).map((w) => w[0]).join('').slice(0, 2);
const typed = (s: string, t: number, a: number, b: number) => s.slice(0, Math.round(s.length * span(t, a, b)));
const fadeIn = (t: number, at: number, from = 0) => { if (at < 0) return undefined; const k = ease(span(t, at, at + 350)); return { opacity: from + (1 - from) * k, transform: `translateY(${((1 - k) * 10).toFixed(1)}px)` }; };
const flash = (t: number, at: number) => (t >= at && t < at + 1600 ? { background: `rgba(246,83,22,${(0.14 * (1 - span(t, at, at + 1600))).toFixed(3)})` } : undefined);

// The list keeps the newest conversation on top; a row glides to its new place when the order changes.
const act = (r: Row, t: number) => { const e = r.ev.filter((x) => x <= t); return e.length ? e[e.length - 1] : r.base !== undefined ? r.base - 100 : -1e9; };
const above = (o: Row, r: Row, t: number) => (act(o, t) > act(r, t) ? 1 : 0);
const rank = (r: Row, t: number) => ROWS.reduce((s, o) => {
  if (o === r) return s;
  const ch = [...o.ev, ...r.ev].filter((x) => x <= t);
  if (!ch.length) return s + above(o, r, t);
  const tc = Math.max(...ch);
  const prev = above(o, r, tc - 1);
  return s + prev + (above(o, r, t) - prev) * ease(span(t, tc, tc + 450));
}, 0);

export function InboxScene({ lang }: { lang: Lang; variant?: string }) {
  const { ref, t, stopped, toggle, bind } = useSceneClock(TOTAL, STILL);
  const c = T[lang];
  const handed = t >= HAND;
  const step = t < C1 ? 0 : t < LEARN ? 1 : t < C2 ? 2 : 3;
  const count = (ch?: Ch) => (ch ? BASE[ch] : Object.values(BASE).reduce((a, b) => a + b, 0)) + ROWS.filter((r) => (r.base === undefined || r.base === 0) && r.ev[0] <= t && (!ch || r.ch === ch)).length;

  const rowLine = (r: Row): [string, ReactNode] => {
    let snip: string = r.id === 'A' ? '' : c.snip[r.id as keyof typeof c.snip];
    const status = (cls: string, text: string): [string, ReactNode] => [snip, <em key="s" className={`ib-s ${cls}`}>{text}</em>];
    if (r.id === 'A') {
      snip = t >= C3 ? c.m.c3 : t >= C2 ? c.m.c2 : t >= C1 ? c.m.c1 : c.m.h7;
      if (t < C1 || handed) return status('ib-sh', 'Nigar Ə.');
      const busy = t < AI1[1] || (t >= C2 && t < AI2[1]);
      return status(busy ? 'ib-sa' : 'ib-sd', busy ? c.st.typing : c.st.done);
    }
    if (r.id === 'R') return status('ib-sx', c.st.comment);
    if (r.st === 'hum') return status('ib-sh', 'Nigar Ə.');
    const busy = r.ai !== undefined && t < r.ai;
    return status(busy ? 'ib-sa' : 'ib-sd', busy ? c.st.typing : c.st.done);
  };

  // Composer under the open chat: what the AI is doing and from which data, then the person.
  const box = (label: string, cls: string) => <div className="ib-cp"><div className={`ib-cl ${cls}`}>{label}</div><div className="ib-box ib-ph0">{c.cp.ph}<span className="ib-send">{c.cp.send}</span></div></div>;
  let cp: ReactNode;
  if (t < AI1[0]) cp = box(c.cp.mode, 'ib-cai');
  else if (t < AI1[1]) cp = <div className="ib-cp"><div className="ib-cl ib-cai">{c.cp.typing}</div><div className="ib-src"><b>{c.cp.src}</b><span>{c.cp.row}</span><i>120 AZN</i></div></div>;
  else if (t < AI2[0]) cp = <div className="ib-cp"><div className="ib-cl ib-cok">{c.cp.replied}</div><div className="ib-src ib-dim"><b>{c.cp.src}</b><span>{c.cp.row}</span><i>120 AZN</i></div></div>;
  else if (t < AI2[1]) cp = <div className="ib-cp"><div className="ib-cl ib-cai">{c.cp.typing}</div><div className="ib-src ib-warn"><b>{c.cp.nodata}</b><span>→ {c.cp.hand}</span></div></div>;
  else if (t < HUMAN[0]) cp = box(c.cp.took, 'ib-chu');
  else if (t < N1) cp = <div className="ib-cp"><div className="ib-cl ib-chu">Nigar Ə.</div><div className="ib-box"><span className="ib-tx">{typed(c.m.n1, t, HUMAN[0], HUMAN[1] - 300)}</span><span className={`ib-send ${t > HUMAN[1] ? 'ib-press' : ''}`}>{c.cp.send}</span></div></div>;
  else cp = box(c.cp.sent, 'ib-cok');

  const aiTyping = (t >= AI1[0] && t < AI1[1]) || (t >= AI2[0] && t < AI2[1]);
  const phTyping = (t >= AI1[0] && t < AI1[1] + 300) || (t >= AI2[0] && t < AI2[1] + 300) || (t >= HUMAN[0] && t < N1 + 300);
  const inputs: [string, number][] = [[c.m.c1, C1 - 200], [c.m.c2, C2 - 200], [c.m.c3, C3 - 200]];
  const cur = inputs.find(([, at]) => t >= at - 1800 && t < at);
  const phInput = cur ? typed(cur[0], t, cur[1] - 1800, cur[1] - 250) : '';
  const phPress = !!cur && t > cur[1] - 200;
  const phClock = t < C2 - 200 ? '10:41' : t < N1 + 300 ? '10:42' : t < C3 - 200 ? '10:43' : '10:44';

  // Keep «80 m²» and the time on one line with their number.
  const interest = (t >= AI2[1] ? c.int[2] : t >= LEARN ? c.int[1] : c.int[0]).replace(/ (m²|м²|10:00)/g, '\u00a0$1');
  const field = (i: number, val: ReactNode, at?: number) => <div className="ib-f" style={at ? flash(t, at) : undefined}><span>{c.f[i]}</span><b>{val}</b></div>;
  const journey = c.jr.map((x, j) => ({ x, j })).filter(({ j }) => j > 0 || t >= C1).slice(0, 4);
  const lastIn = THREAD.filter((m) => m.who === 'c' && m.crm >= 0 && m.crm <= t).pop()?.tm;

  return (
    <div className="ls" ref={ref} {...bind}>
      <div className="ib" role="img" aria-label={c.label}>
        <div className="ib-win">
          <div className="ib-hd">
            <span className="ib-t">Inbox</span>
            <span className="ib-chips"><span className="ib-chip ib-act">{c.all} <b>{count()}</b></span>{CHIPS.map((ch) => <span key={ch} className="ib-chip"><Mark ch={ch} /><b>{count(ch)}</b></span>)}</span>
          </div>
          <div className="ib-body">
            <div className="ib-list">
              {ROWS.filter((r) => r.base !== undefined || t >= r.ev[0]).map((r) => {
                const [snip, st] = rowLine(r);
                const p = rank(r, t);
                return (
                  <div key={r.id} className={`ib-row ${r.id === 'A' ? 'ib-sel' : ''}`} style={{ transform: `translateY(calc(var(--ib-rh) * ${p.toFixed(3)}))`, opacity: r.base !== undefined ? 1 : ease(span(t, r.ev[0], r.ev[0] + 400)) }}>
                    <span className="ib-av">{initials(r.name)}<Mark ch={r.ch} s="ib-on" /></span>
                    <span className="ib-rm"><span className="ib-rn"><b>{r.name}</b><em>{r.id === 'A' && lastIn ? lastIn : r.time}</em></span><span className="ib-sn">{snip}</span>{st}</span>
                  </div>
                );
              })}
            </div>
            <div className="ib-conv">
              <div className="ib-chh">
                <span className="ib-av">AH<Mark ch="wa" s="ib-on" /></span>
                <span className="ib-chn"><b>Aysel Həsənova</b><em>WhatsApp · +994 50 *** ** 47</em></span>
              </div>
              <div className="ib-msgs">
                {THREAD.filter((m) => t >= m.crm).map((m, i) => (
                  m.who === 'day' ? <div key={i} className="ib-day0" style={fadeIn(t, m.crm)}>{c.days[m.k as number]}</div>
                    : m.who === 'sys' ? <div key={i} className="ib-sys" style={fadeIn(t, m.crm)}>{c.m.sys}</div> : (
                      <div key={i} className={`ib-m ib-m-${m.who}`} style={fadeIn(t, m.crm)}>
                        {m.who !== 'c' && <span className="ib-by">{m.who === 'ai' ? c.ai : 'Nigar Ə.'}</span>}
                        <span className="ib-bb">{c.m[m.k as K]}<em>{m.tm}</em></span>
                      </div>
                    )
                ))}
                {aiTyping && <div className="ib-m ib-m-ai"><span className="ib-by">{c.ai}</span><span className="ib-bb ib-dots"><i /><i /><i /></span></div>}
              </div>
              {cp}
            </div>
            <div className="ib-gap" />
          </div>
        </div>

        <div className="ib-side">
          <div className={`ib-card ${t >= LEARN && t < HAND + 1600 ? 'ib-hot' : ''}`}>
            <div className="ib-who"><span className="ib-av">AH<Mark ch="wa" s="ib-on" /></span><span><b>Aysel Həsənova</b><em>{c.card}</em></span></div>
            {field(0, '+994 50 *** ** 47')}
            {field(1, <><Mark ch="wa" />WhatsApp</>)}
            {field(2, interest, t >= AI2[1] ? AI2[1] : LEARN)}
            {field(3, handed ? <><span className="ib-av ib-xs">NƏ</span>Nigar Ə.</> : <span className="ib-aiv">✦ {c.ai}</span>, handed ? HAND : undefined)}
          </div>
          <div className="ib-qh ib-qh1">{c.qh}</div>
          <div className="ib-qa">{c.qa.map((x) => <span key={x}>{x}</span>)}</div>
          <div className="ib-qh">{c.jh}</div>
          <div className="ib-jr">
            {journey.map(({ x: [a, b], j }) => (
              <div key={a} style={j === 0 ? { ...fadeIn(t, C1), ...flash(t, C1) } : undefined}>
                <i className={`ib-jd ib-j${j}`} /><span><b>{a}</b><em>{b}</em></span>
              </div>
            ))}
          </div>
        </div>

        <div className="ib-ph"><div className="ib-scr">
          <div className="ib-sb"><span>{phClock}</span><span>▲ ▮▮▮ 76%</span></div>
          <div className="ib-wh">
            <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M8 2 4 6l4 4" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" /></svg>
            <span className="ib-plogo">P</span>
            <span className="ib-whn"><b>Parıltı Təmizlik</b><em>{phTyping ? c.pn.typing : c.pn.online}</em></span>
          </div>
          <div className="ib-chat">
            <div className="ib-note">{c.pn.notice}</div>
            {THREAD.filter((m) => m.who !== 'sys' && t >= m.ph).map((m, i) => m.who === 'day' ? <div key={i} className="ib-day">{c.days[m.k as number]}</div> : (
              <div key={i} className={`ib-w ${m.who === 'c' ? 'ib-out' : 'ib-inn'}`} style={fadeIn(t, m.ph, 0.4)}>{c.m[m.k as K]}<em>{m.tm}{m.who === 'c' && <i className={m.ph < 0 || t > m.ph + 900 ? 'ib-rd' : ''}>✓✓</i>}</em></div>
            ))}
          </div>
          <div className="ib-in"><span className={phInput ? '' : 'ib-ph0'}>{phInput || c.pn.input}</span><i className={phPress ? 'ib-press' : ''}><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.2 10.4 2.4 8.2 10 6.4 7z" fill="#fff" /></svg></i></div>
        </div></div>
      </div>
      <SceneFoot lang={lang} steps={c.steps} step={step} stopped={stopped} toggle={toggle} />
    </div>
  );
}
