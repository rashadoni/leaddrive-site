'use client';

import type { ReactNode } from 'react';
import type { Lang } from '@/lib/product-map';
import { SceneFoot } from './SceneFoot';
import { ease, span, useSceneClock } from './useSceneClock';

/**
 * Omni-channel inbox, live: WhatsApp, Instagram (a DM and a comment under a post), Messenger, Telegram and the
 * website chat land in one inbox with their channel marks. A customer writes on WhatsApp (her phone overlaps the
 * corner); the AI agent answers at once with the price from the company's own price list, the customer card fills
 * itself, and when she asks for a discount that is not in the data the AI hands the chat to a person.
 * Owner: "we are omnichannel — if we show only WhatsApp people think it is WhatsApp Web". Names are made up.
 */

type Ch = 'wa' | 'ig' | 'fb' | 'tg' | 'web';
type Row = { ch: Ch; name: string; at: number; time: string; ai?: number; comment?: boolean };

// Arrivals in ms of the loop. Old rows (at < 0) were already there, read.
const ROWS: Row[] = [
  { ch: 'ig', name: 'Rauf Ş.', at: 300, time: '10:38', comment: true },
  { ch: 'fb', name: 'Səbinə K.', at: 1200, time: '10:39', ai: 2000 },
  { ch: 'tg', name: 'Orxan B.', at: 2100, time: '10:39', ai: 2900 },
  { ch: 'web', name: '', at: 3000, time: '10:40', ai: 3800 },
  { ch: 'ig', name: 'Leyla M.', at: 3900, time: '10:40', ai: 4700 },
  { ch: 'wa', name: 'Aysel H.', at: 5000, time: '10:41' },
  { ch: 'tg', name: 'Murad Q.', at: -1, time: '09:12' },
  { ch: 'wa', name: 'Kamilə R.', at: -2, time: '09:05' },
  { ch: 'fb', name: 'Elnur T.', at: -3, time: '08:51' },
];
const CHIPS: Ch[] = ['wa', 'ig', 'fb', 'tg', 'web'];
const OPEN = 5000; // Aysel's chat opens
const AI1 = [5600, 8000];
const AI2 = [12800, 14400];
const LEAD = 6200;
const OWNER = 15000;
const HUMAN = [16000, 19400];
const TOTAL = 27000;
const STILL = 22500;

// Who says what, when: CRM time and the moment it shows on the customer's phone.
const THREAD: { who: 'c' | 'ai' | 'h' | 'sys'; k: 'c1' | 'ai1' | 'c2' | 'ai2' | 'sys' | 'n1'; crm: number; ph: number; tm: string }[] = [
  { who: 'c', k: 'c1', crm: 5000, ph: 4700, tm: '10:41' },
  { who: 'ai', k: 'ai1', crm: 8000, ph: 8300, tm: '10:41' },
  { who: 'c', k: 'c2', crm: 11800, ph: 11500, tm: '10:42' },
  { who: 'ai', k: 'ai2', crm: 14400, ph: 14700, tm: '10:42' },
  { who: 'sys', k: 'sys', crm: 14700, ph: 1e9, tm: '' },
  { who: 'h', k: 'n1', crm: 19600, ph: 19900, tm: '10:43' },
];

const T = {
  az: { all: 'Hamısı', visitor: 'Sayt ziyarətçisi', snip: ['Şərh: «Qiymət neçədir? 👀»', 'Şənbə günü işləyirsiniz?', 'Köçürmə ilə ödəmək olar?', 'Xalça yuyulması da var?', 'Pəncərə silmək neçəyədir?', '', 'Təşəkkürlər, gözləyirik', 'Ünvanı göndərdim', 'Oldu, sabaha qədər'], st: { comment: 'Yeni şərh', typing: 'AI yazır…', done: 'AI cavab verdi' }, cmt: 'şərh', quote: 'Qiymət neçədir? 👀', caption: 'Ofisinizi biz parıldadaq ✨', reply: 'Şərhə cavab:', where: ['Direct-ə', 'Post altında'], ai: 'AI agent', m: { c1: 'Salam! 80 m² ofisin təmizliyi neçəyədir?', ai1: 'Salam! Ofis təmizliyi (100 m²-ə qədər) — 120 AZN. Hansı gün sizə rahatdır?', c2: 'Sabah saat 10-da. Endirim edərsiniz?', ai2: 'Qeyd etdik: sabah 10:00. Endirim barədə menecerimiz Nigar sizə yazacaq.', sys: 'AI söhbəti Nigar Ə.-yə ötürdü', n1: 'Salam, mən Nigar! İlk sifarişə 10% endirim edirik. Sabah 10:00-da gəlirik 🙂' }, cp: { mode: 'AI agent cavab verir', typing: 'AI yazır…', src: 'Qiymət siyahısı', row: 'Ofis təmizliyi, 100 m²-ə qədər', replied: 'AI 3 saniyədə cavab verdi', nodata: 'Endirim məlumatlarınızda yoxdur', hand: 'insana ötürür', took: 'Nigar Ə. söhbəti götürdü', send: 'Göndər', ph: 'Mesaj yazın…', sent: 'Nigar Ə. cavab verdi' }, card: 'Müştəri', qh: 'Sürətli əməllər', qa: ['Tapşırıq', 'Sövdələşmə', 'Qeyd', 'Xatırlat'], newLead: 'Yeni lid', work: 'İşdədir', f: ['Telefon', 'Mənbə', 'Maraq', 'Məsul'], igc: 'Instagram · şərh', int: ['Ofis təmizliyi · 80 m²', 'Ofis təmizliyi · 80 m² · sabah 10:00'], pn: { online: 'onlayn', typing: 'yazır…', notice: 'Siz biznes hesabı ilə yazışırsınız', today: 'Bu gün', input: 'Mesaj' }, steps: ['Bütün kanallar', 'AI cavab verir', 'Lid kartı', 'İnsana ötürür'], label: 'Canlı nümunə: bütün kanallar bir Inbox-da, müştərinin telefonu və lid kartı' },
  ru: { all: 'Все', visitor: 'Посетитель сайта', snip: ['Комментарий: «Сколько стоит? 👀»', 'Работаете в субботу?', 'Можно оплатить переводом?', 'Ковры тоже чистите?', 'Сколько стоит мойка окон?', '', 'Спасибо, ждём', 'Адрес отправила', 'Хорошо, до завтра'], st: { comment: 'Новый комментарий', typing: 'AI пишет…', done: 'AI ответил' }, cmt: 'комментарий', quote: 'Сколько стоит? 👀', caption: 'Сделаем ваш офис сияющим ✨', reply: 'Ответ на комментарий:', where: ['В Direct', 'Под постом'], ai: 'AI-агент', m: { c1: 'Здравствуйте! Сколько стоит уборка офиса 80 м²?', ai1: 'Здравствуйте! Уборка офиса (до 100 м²) — 120 AZN. Какой день вам удобен?', c2: 'Завтра в 10. А скидку сделаете?', ai2: 'Отметили: завтра в 10:00. О скидке вам напишет наш менеджер Nigar.', sys: 'AI передал разговор: Nigar Ə.', n1: 'Здравствуйте, это Nigar! На первый заказ скидка 10%. Завтра в 10:00 приедем 🙂' }, cp: { mode: 'Отвечает AI-агент', typing: 'AI пишет…', src: 'Прайс-лист', row: 'Уборка офиса, до 100 м²', replied: 'AI ответил за 3 секунды', nodata: 'Скидки нет в ваших данных', hand: 'передаёт человеку', took: 'Nigar Ə. взяла разговор', send: 'Отправить', ph: 'Напишите сообщение…', sent: 'Nigar Ə. ответила' }, card: 'Клиент', qh: 'Быстрые действия', qa: ['Задача', 'Сделка', 'Заметка', 'Напомнить'], newLead: 'Новый лид', work: 'В работе', f: ['Телефон', 'Источник', 'Интерес', 'Менеджер'], igc: 'Instagram · комментарий', int: ['Уборка офиса · 80 м²', 'Уборка офиса · 80 м² · завтра 10:00'], pn: { online: 'в сети', typing: 'печатает…', notice: 'Вы пишете бизнес-аккаунту', today: 'Сегодня', input: 'Сообщение' }, steps: ['Все каналы', 'AI отвечает', 'Карточка лида', 'Менеджеру'], label: 'Живой пример: все каналы в одном Inbox, телефон клиента и карточка лида' },
  en: { all: 'All', visitor: 'Site visitor', snip: ['Comment: “How much? 👀”', 'Are you open on Saturday?', 'Can I pay by bank transfer?', 'Do you clean carpets too?', 'How much is window cleaning?', '', 'Thanks, we’ll wait', 'I sent the address', 'OK, see you tomorrow'], st: { comment: 'New comment', typing: 'AI is typing…', done: 'AI replied' }, cmt: 'comment', quote: 'How much? 👀', caption: 'We’ll make your office shine ✨', reply: 'Reply to the comment:', where: ['In Direct', 'Under the post'], ai: 'AI agent', m: { c1: 'Hi! How much is cleaning an 80 m² office?', ai1: 'Hello! Office cleaning (up to 100 m²) is 120 AZN. Which day suits you?', c2: 'Tomorrow at 10. Any discount?', ai2: 'Noted: tomorrow at 10:00. Our manager Nigar will write to you about a discount.', sys: 'AI handed the chat to Nigar Ə.', n1: 'Hi, this is Nigar! 10% off your first order. We’ll be there tomorrow at 10:00 🙂' }, cp: { mode: 'The AI agent replies', typing: 'AI is typing…', src: 'Price list', row: 'Office cleaning, up to 100 m²', replied: 'AI replied in 3 seconds', nodata: 'No discount in your data', hand: 'hands over to a person', took: 'Nigar Ə. took the chat', send: 'Send', ph: 'Write a message…', sent: 'Nigar Ə. replied' }, card: 'Customer', qh: 'Quick actions', qa: ['Task', 'Deal', 'Note', 'Remind'], newLead: 'New lead', work: 'In progress', f: ['Phone', 'Source', 'Interest', 'Owner'], igc: 'Instagram · comment', int: ['Office cleaning · 80 m²', 'Office cleaning · 80 m² · tomorrow 10:00'], pn: { online: 'online', typing: 'typing…', notice: 'You are chatting with a business account', today: 'Today', input: 'Message' }, steps: ['Every channel', 'AI replies', 'Lead card', 'Hands over'], label: 'Live sample: every channel in one inbox, the customer’s phone and the lead card' },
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
const fadeIn = (t: number, at: number) => { const k = ease(span(t, at, at + 350)); return { opacity: k, transform: `translateY(${((1 - k) * 10).toFixed(1)}px)` }; };
const flash = (t: number, at: number) => (t >= at && t < at + 1500 ? { background: `rgba(246,83,22,${(0.13 * (1 - span(t, at, at + 1500))).toFixed(3)})` } : undefined);

export function InboxScene({ lang }: { lang: Lang; variant?: string }) {
  const { ref, t, stopped, toggle, bind } = useSceneClock(TOTAL, STILL);
  const c = T[lang];
  const aysel = t >= OPEN;
  const owner = t >= OWNER;
  const step = t < 4900 ? 0 : t < 8600 ? 1 : t < AI2[0] ? 2 : 3;

  // List: newest on top; each row slides down as newer rows arrive.
  const shown = ROWS.map((r, i) => ({ r, i })).filter(({ r }) => r.at < 0 || t >= r.at);
  const pos = (r: Row) => ROWS.reduce((s, o) => s + (o.at >= 0 && (r.at < 0 || o.at > r.at) ? ease(span(t, o.at, o.at + 400)) : 0), 0) + (r.at < 0 ? -r.at - 1 : 0);
  const count = (ch?: Ch) => ROWS.filter((r) => r.at >= 0 && t >= r.at && (!ch || r.ch === ch)).length;
  const rowStatus = (r: Row, i: number) => {
    if (r.at < 0) return null;
    if (r.comment) return <em className="ib-s ib-sx">{c.st.comment}</em>;
    if (i === 5) return owner ? <em className="ib-s ib-sh">Nigar Ə.</em> : t < AI1[1] || (t >= AI2[0] && t < AI2[1]) ? <em className="ib-s ib-sa">{c.st.typing}</em> : <em className="ib-s ib-sd">{c.st.done}</em>;
    return t < (r.ai ?? 0) ? <em className="ib-s ib-sa">{c.st.typing}</em> : <em className="ib-s ib-sd">{c.st.done}</em>;
  };

  // Composer under the open chat: what the AI is doing and from which data.
  let cp: ReactNode;
  if (!aysel) cp = <div className="ib-cp"><div className="ib-cl">{c.reply}</div><div className="ib-seg"><span className="ib-act">{c.where[0]}</span><span>{c.where[1]}</span></div></div>;
  else if (t < AI1[0]) cp = <div className="ib-cp"><div className="ib-cl ib-cai">{c.cp.mode}</div><div className="ib-box ib-ph0">{c.cp.ph}</div></div>;
  else if (t < AI1[1]) cp = <div className="ib-cp"><div className="ib-cl ib-cai">{c.cp.typing}</div><div className="ib-src"><b>{c.cp.src}</b><span>{c.cp.row}</span><i>120 AZN</i></div></div>;
  else if (t < AI2[0]) cp = <div className="ib-cp"><div className="ib-cl ib-cok">{c.cp.replied}</div><div className="ib-src ib-dim"><b>{c.cp.src}</b><span>{c.cp.row}</span><i>120 AZN</i></div></div>;
  else if (t < AI2[1]) cp = <div className="ib-cp"><div className="ib-cl ib-cai">{c.cp.typing}</div><div className="ib-src ib-warn"><b>{c.cp.nodata}</b><span>→ {c.cp.hand}</span></div></div>;
  else if (t < HUMAN[0]) cp = <div className="ib-cp"><div className="ib-cl ib-chu">{c.cp.took}</div><div className="ib-box ib-ph0">{c.cp.ph}<span className="ib-send">{c.cp.send}</span></div></div>;
  else if (t < HUMAN[1] + 200) cp = <div className="ib-cp"><div className="ib-cl ib-chu">Nigar Ə.</div><div className="ib-box"><span className="ib-tx">{typed(c.m.n1, t, HUMAN[0], HUMAN[1] - 400)}</span><span className={`ib-send ${t > HUMAN[1] - 150 ? 'ib-press' : ''}`}>{c.cp.send}</span></div></div>;
  else cp = <div className="ib-cp"><div className="ib-cl ib-cok">{c.cp.sent}</div><div className="ib-box ib-ph0">{c.cp.ph}<span className="ib-send">{c.cp.send}</span></div></div>;

  const aiTyping = (t >= AI1[0] && t < AI1[1]) || (t >= AI2[0] && t < AI2[1]);
  const phTyping = (t >= AI1[0] && t < AI1[1] + 300) || (t >= AI2[0] && t < AI2[1] + 300) || (t >= HUMAN[0] && t < HUMAN[1] + 500);
  const phInput = t >= 2700 && t < 4700 ? typed(c.m.c1, t, 2700, 4500) : t >= 9800 && t < 11500 ? typed(c.m.c2, t, 9800, 11300) : '';
  const phPress = (t > 4520 && t < 4700) || (t > 11320 && t < 11500);
  const phClock = t < 11500 ? '10:41' : t < 19900 ? '10:42' : '10:43';

  const field = (i: number, at: number, val: ReactNode) => (
    <div className="ib-f" style={flash(t, at)}><span>{c.f[i]}</span>{t >= at ? <b>{val}</b> : <i className="ib-sk" />}</div>
  );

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
              {shown.map(({ r, i }) => (
                <div key={i} className={`ib-row ${r.at < 0 ? 'ib-old' : ''} ${(i === 5 && aysel) || (i === 0 && !aysel) ? 'ib-sel' : ''}`} style={{ transform: `translateY(calc(var(--ib-rh) * ${pos(r).toFixed(3)}))`, opacity: r.at < 0 ? 1 : ease(span(t, r.at, r.at + 400)) }}>
                  <span className="ib-av">{r.ch === 'web' ? '?' : initials(r.name)}<Mark ch={r.ch} s="ib-on" /></span>
                  <span className="ib-rm"><span className="ib-rn"><b>{r.name || c.visitor}</b><em>{r.time}</em></span><span className="ib-sn">{i === 5 ? c.m.c1 : c.snip[i]}</span>{rowStatus(r, i)}</span>
                </div>
              ))}
            </div>
            <div className="ib-conv">
              <div className="ib-chh">
                <span className="ib-av">{aysel ? 'AH' : 'RŞ'}<Mark ch={aysel ? 'wa' : 'ig'} s="ib-on" /></span>
                <span className="ib-chn"><b>{aysel ? (t >= LEAD ? 'Aysel Həsənova' : 'Aysel H.') : 'Rauf Ş.'}</b><em>{aysel ? 'WhatsApp · +994 50 *** ** 47' : `Instagram · ${c.cmt}`}</em></span>
              </div>
              <div className="ib-msgs">
                {!aysel ? (t >= 300 && (
                  <div className="ib-post" style={fadeIn(t, 300)}>
                    <div className="ib-ptop"><span className="ib-plogo">P</span><b>parilti.temizlik</b></div>
                    <svg className="ib-pimg" viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="160" height="120" fill="#dfeaf2" /><rect x="14" y="16" width="56" height="48" rx="2" fill="#f6fbff" stroke="#b9cfde" strokeWidth="2" /><path d="M42 16v48M14 40h56" stroke="#b9cfde" strokeWidth="2" /><rect y="88" width="160" height="32" fill="#cdbb9f" /><path d="M0 104h160" stroke="#bfac8f" /><rect x="86" y="58" width="60" height="32" rx="6" fill="#2f6fd6" /><rect x="90" y="49" width="52" height="15" rx="5" fill="#4b86e3" /><rect x="76" y="34" width="4" height="56" fill="#8b6f52" /><circle cx="78" cy="30" r="9" fill="#1d7a55" /><rect x="20" y="92" width="44" height="14" rx="3" fill="#a88b66" /><path d="M120 14l2.6 5.4 5.4 2.6-5.4 2.6-2.6 5.4-2.6-5.4-5.4-2.6 5.4-2.6z" fill="#f2b705" /><path d="M146 32l1.4 3 3 1.4-3 1.4-1.4 3-1.4-3-3-1.4 3-1.4z" fill="#f2b705" /><path d="M30 76l1.4 3 3 1.4-3 1.4-1.4 3-1.4-3-3-1.4 3-1.4z" fill="#fff" /></svg>
                    <div className="ib-pc"><span>{c.caption}</span><em>♥ 248</em></div>
                    <div className="ib-cm" style={flash(t, 900)}><span className="ib-av ib-xs">RŞ</span><span><b>Rauf Ş.</b> {c.quote}</span></div>
                  </div>
                )) : THREAD.filter((m) => t >= m.crm).map((m) => (
                  m.who === 'sys' ? <div key={m.k} className="ib-sys" style={fadeIn(t, m.crm)}>{c.m.sys}</div> : (
                    <div key={m.k} className={`ib-m ib-m-${m.who}`} style={fadeIn(t, m.crm)}>
                      {m.who !== 'c' && <span className="ib-by">{m.who === 'ai' ? c.ai : 'Nigar Ə.'}</span>}
                      <span className="ib-bb">{c.m[m.k]}</span>
                    </div>
                  )
                ))}
                {aysel && aiTyping && <div className="ib-m ib-m-ai"><span className="ib-by">{c.ai}</span><span className="ib-bb ib-dots"><i /><i /><i /></span></div>}
              </div>
              {cp}
            </div>
            <div className="ib-side"><span className="ib-qh">{c.qh}</span><span className="ib-qa">{c.qa.map((x) => <span key={x}>{x}</span>)}</span></div>
          </div>
        </div>

        <div className={`ib-card ${aysel && t >= LEAD && t < OWNER + 1500 ? 'ib-hot' : ''}`}>
          <div className="ib-cdh"><span>{c.card}</span>{aysel && t >= LEAD && <em className={`ib-s ${owner ? 'ib-sd' : 'ib-sx'}`}>{owner ? c.work : c.newLead}</em>}</div>
          <div className="ib-who" style={aysel ? flash(t, LEAD) : undefined}><span className="ib-av">{aysel ? 'AH' : 'RŞ'}</span><b>{aysel ? (t >= LEAD ? 'Aysel Həsənova' : 'Aysel H.') : 'Rauf Ş.'}</b></div>
          {field(0, aysel ? OPEN : 1e9, '+994 50 *** ** 47')}
          {field(1, aysel ? OPEN : 300, <><Mark ch={aysel ? 'wa' : 'ig'} />{aysel ? 'WhatsApp' : c.igc}</>)}
          {field(2, aysel ? 8600 : 1e9, t >= 12400 ? c.int[1] : c.int[0])}
          {field(3, aysel ? OWNER : 1e9, <><span className="ib-av ib-xs">NƏ</span>Nigar Ə.</>)}
          <div className="ib-cqa"><span className="ib-qh">{c.qh}</span><span className="ib-qa">{c.qa.map((x) => <span key={x}>{x}</span>)}</span></div>
        </div>

        <div className="ib-ph"><div className="ib-scr">
          <div className="ib-sb"><span>{phClock}</span><span>▲ ▮▮▮ 76%</span></div>
          <div className="ib-wh">
            <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M8 2 4 6l4 4" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" /></svg>
            <span className="ib-plogo">P</span>
            <span className="ib-whn"><b>Parıltı Təmizlik</b><em>{phTyping ? c.pn.typing : c.pn.online}</em></span>
          </div>
          <div className="ib-chat">
            <div className="ib-day">{c.pn.today}</div>
            <div className="ib-note">{c.pn.notice}</div>
            {THREAD.filter((m) => m.who !== 'sys' && t >= m.ph).map((m) => (
              <div key={m.k} className={`ib-w ${m.who === 'c' ? 'ib-out' : 'ib-inn'}`} style={fadeIn(t, m.ph)}>{c.m[m.k]}<em>{m.tm}{m.who === 'c' && <i className={t > m.ph + 900 ? 'ib-rd' : ''}>✓✓</i>}</em></div>
            ))}
          </div>
          <div className="ib-in"><span className={phInput ? '' : 'ib-ph0'}>{phInput || c.pn.input}</span><i className={phPress ? 'ib-press' : ''}><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.2 10.4 2.4 8.2 10 6.4 7z" fill="#fff" /></svg></i></div>
        </div></div>
      </div>
      <SceneFoot lang={lang} steps={c.steps} step={step} stopped={stopped} toggle={toggle} />
    </div>
  );
}
