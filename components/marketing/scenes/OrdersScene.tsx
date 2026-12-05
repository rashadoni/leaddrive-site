'use client';

import type { ReactNode } from 'react';
import type { Lang } from '@/lib/product-map';
import { SceneFoot } from './SceneFoot';
import { ease, span, useSceneClock } from './useSceneClock';

/**
 * Phone orders for a distributor, live. A working morning is already on the screen: today's orders in the queue,
 * and a shop's call in progress. During the call the CRM sees only what the line really sends it: the shop it
 * recognised by the number, every 1C search the AI makes and every item it saves (the order grows line by line,
 * stock and price from 1C). The conversation itself is not on the CRM screen until the call ends — its transcript
 * arrives with the call result. In the loop the AI looks up water, 1C shows the "buy 10 get 1" promotion, the free
 * box is saved, the order is confirmed on the call, the call ends and the transcript arrives, the manager presses
 * Confirm, the order is written in 1C as a customer order, and the shop gets the order and then the confirmation
 * with a PDF in WhatsApp. Generic distribution (water, tea, household goods). Every company, shop, product and
 * figure is made up.
 */

type Unit = 'box' | 'pc';
type Item = { n: Record<Lang, string>; stock: number; u: Unit; price: number; promo?: string; low?: boolean };
const WATER: Item = { n: { az: 'Su «Dağ bulağı» 0,5 L × 12', ru: 'Вода «Dağ bulağı» 0,5 л × 12', en: 'Water «Dağ bulağı» 0.5 L × 12' }, stock: 340, u: 'box', price: 4.8, promo: '10 + 1' };
const WATER15: Item = { n: { az: 'Su «Dağ bulağı» 1,5 L × 6', ru: 'Вода «Dağ bulağı» 1,5 л × 6', en: 'Water «Dağ bulağı» 1.5 L × 6' }, stock: 120, u: 'box', price: 5.1 };
const TEA: Item = { n: { az: 'Çay «Şirvan» qara 250 q', ru: 'Чай «Şirvan» чёрный 250 г', en: 'Tea «Şirvan» black 250 g' }, stock: 85, u: 'pc', price: 3.1 };
const SOAP: Item = { n: { az: 'Yuyucu «Parlaq» 1 L', ru: 'Средство «Parlaq» 1 л', en: 'Detergent «Parlaq» 1 L' }, stock: 8, u: 'pc', price: 2.45, low: true };
const SOAP5: Item = { n: { az: 'Yuyucu «Parlaq» 5 L', ru: 'Средство «Parlaq» 5 л', en: 'Detergent «Parlaq» 5 L' }, stock: 14, u: 'pc', price: 9.9 };

// What the AI asked 1C last (the first lookup happened before the loop starts).
const LOOK: { at: number; q: string; rows: Item[] }[] = [
  { at: -20000, q: 'parlaq yuyucu', rows: [SOAP, SOAP5] },
  { at: 1500, q: 'dağ bulağı su', rows: [WATER, WATER15] },
];
// The order, line by line: tea and detergent were taken before the loop starts.
const LINES: { at: number; it: Item; q: number; free?: boolean }[] = [
  { at: -24000, it: TEA, q: 20 },
  { at: -12000, it: SOAP, q: 8 },
  { at: 2700, it: WATER, q: 10 },
  { at: 3900, it: WATER, q: 1, free: true },
];
const TOTAL_SUM = 129.6;

// The call transcript (always Azerbaijani; ru/en pages get a reading aid under each line). The CRM gets it with the
// call result, after the hangup, so it is shown only then.
const SAID: { ai: boolean; at: number; az: string; ru: string; en: string }[] = [
  { ai: true, at: -30000, az: 'Salam! Kür Distribusiya. Market «Bərəkət», düzdür?', ru: 'Здравствуйте! Kür Distribusiya. Market «Bərəkət», верно?', en: 'Hello! Kür Distribusiya. Market «Bərəkət», right?' },
  { ai: false, at: -29000, az: 'Bəli, düzdür. Sifariş verəcəyik.', ru: 'Да, верно. Хотим сделать заказ.', en: 'Yes, that is us. We want to order.' },
  { ai: true, at: -28000, az: 'Buyurun, dinləyirəm.', ru: 'Слушаю вас.', en: 'Go ahead, I am listening.' },
  { ai: false, at: -27000, az: '«Şirvan» çayı, iyirmi ədəd.', ru: 'Чай «Şirvan», двадцать штук.', en: '«Şirvan» tea, twenty pieces.' },
  { ai: true, at: -24000, az: 'Yazdım: 20 ədəd. Başqa nə lazımdır?', ru: 'Записано: 20 штук. Что ещё?', en: 'Noted: 20 pieces. Anything else?' },
  { ai: false, at: -20000, az: '«Parlaq» yuyucu, on iki ədəd.', ru: 'Средство «Parlaq», двенадцать штук.', en: '«Parlaq» detergent, twelve pieces.' },
  { ai: true, at: -17000, az: 'Anbarda 8 ədəd qalıb. 8 yazım?', ru: 'На складе осталось 8 штук. Записать 8?', en: 'Only 8 left in stock. Shall I put 8?' },
  { ai: false, at: -14000, az: 'Hə, yaz.', ru: 'Да, записывайте.', en: 'Yes, put 8.' },
  { ai: true, at: -12000, az: 'Yazdım: 8 ədəd. Başqa nə lazımdır?', ru: 'Записано: 8 штук. Что ещё?', en: 'Noted: 8 pieces. Anything else?' },
  { ai: false, at: 1600, az: '«Dağ bulağı» su, on qutu.', ru: 'Вода «Dağ bulağı», десять коробок.', en: '«Dağ bulağı» water, ten boxes.' },
  { ai: true, at: 4000, az: 'Yazdım: 10 qutu. Aksiya var — hər 10 qutuya 1 qutu hədiyyə.', ru: 'Записано: 10 коробок. Есть акция — на каждые 10 коробок 1 в подарок.', en: 'Noted: 10 boxes. There is a promo — 1 box free for every 10.' },
  { ai: false, at: 6900, az: 'Əla, bu qədər.', ru: 'Отлично, это всё.', en: 'Great, that is all.' },
  { ai: true, at: 8300, az: 'Cəmi 129,60 AZN. Təsdiq edirsiniz?', ru: 'Итого 129,60 AZN. Подтверждаете?', en: 'That is 129.60 AZN in total. Do you confirm?' },
  { ai: false, at: 10100, az: 'Təsdiq edirəm.', ru: 'Подтверждаю.', en: 'Confirmed.' },
  { ai: true, at: 11100, az: 'Qəbul olundu. Tərkibi WhatsApp-a göndəririk. Sağ olun!', ru: 'Принято. Состав пришлём в WhatsApp. Спасибо!', en: 'Order taken. We will send the details on WhatsApp. Thank you!' },
];
const FINAL = 6300; // the shop said "confirmed" and the AI made the final save
const HANGUP = 8000;
const TRANS = 8600; // the call result with the transcript reaches the CRM
const WA1 = 9300;
const PRESS = [10900, 11150];
const IN1C = 11900;
const WA2 = 13100;
const TOTAL = 19500;
const STILL = 15000;

// Today's earlier orders: [number, shop, sum, status, time]; status 3 = in 1C, 1 = in review, 4 = cancelled on the call.
const QUEUE: [string, string, number, number, string][] = [
  ['1283', 'Market «Araz»', 86.4, 3, '11:02'],
  ['1282', 'Mağaza «Ev üçün»', 214, 1, '10:47'],
  ['1281', 'Kafe «Çay evi»', 57.2, 3, '10:31'],
  ['1280', 'Market «Günəş»', 132.9, 3, '10:12'],
  ['1279', 'Market «Nur»', 98.5, 3, '09:54'],
  ['1278', 'Market «Səbinə»', 41.3, 4, '09:31'],
];

const T = {
  az: { title: 'Telefon sifarişləri', live: 'AI zəngdə', ended: 'Zəng bitdi', ai: 'AI operator', shop: 'Mağaza', area: 'Yasamal', today: 'Bu gün', count: '14 sifariş', order: 'Sifariş', st: ['Zəngdə yazılır', 'Yoxlamada', '1C-yə gedir…', '1C-də yazıldı', 'Zəngdə ləğv edildi'], qs: ['zəngdə', 'yoxlamada', '1C-yə gedir', '1C-də', 'ləğv edildi'], saving: 'Hər mövqedən sonra yadda saxlanılır', feed: ['Xətdən canlı', 'Zəngin transkripti · zəngdən sonra gəldi'], ev: { call: 'Zəng qəbul edildi · AI operator', shop: 'Mağaza tanındı', byNum: 'nömrəyə görə, 1C-dən', find: '1C-də axtarış', n2: '2 mal', save: 'Yazıldı', final: 'Zəngdə təsdiqləndi', end: 'Zəng bitdi' }, known: '1C müştərisi', mgr: ['Menecer: Kamran Q.', 'Kamran Q. təsdiqlədi'], gift: '+ 1 qutu hədiyyə · aksiya 10 + 1', sum: 'Cəmi', ok: 'Təsdiqlə → 1C', posted: 'Müştəri sifarişi 00-001284 · keçirildi', u: { box: 'qutu', pc: 'əd.' }, k: ['1C · kataloq', '1C · müştəri sifarişi'], stock: 'Qalıq', promo: 'aksiya', doc: 'Müştəri sifarişi', post: 'Keçirildi ✓', from: 'CRM-dən', mute: 'Səs', keys: 'Rəqəm', spk: 'Dinamik', online: 'biznes hesabı', day0: '28 noyabr', day1: 'Bu gün', thx: 'Sağ olun, mal çatdı.', wa1: 'Sifarişiniz qəbul olundu ✓', plus: 'hədiyyə', wa2: 'Sifariş təsdiqləndi ✓', pdf: 'səhifə', steps: ['Zəng', 'Kataloq və aksiya', 'Təsdiq → 1C', 'WhatsApp'], label: 'Canlı nümunə: AI operator zəngdə sifariş qəbul edir, sifariş 1C-yə və WhatsApp-a gedir' },
  ru: { title: 'Заказы по телефону', live: 'AI на звонке', ended: 'Звонок завершён', ai: 'AI-оператор', shop: 'Магазин', area: 'Ясамал', today: 'Сегодня', count: '14 заказов', order: 'Заказ', st: ['Пишется на звонке', 'На проверке', 'Уходит в 1С…', 'Записан в 1С', 'Отменён на звонке'], qs: ['на звонке', 'на проверке', 'уходит в 1С', 'в 1С', 'отменён'], saving: 'Сохраняется после каждой позиции', feed: ['С линии, в реальном времени', 'Расшифровка звонка · пришла после звонка'], ev: { call: 'Звонок принят · AI-оператор', shop: 'Магазин узнан', byNum: 'по номеру, из 1С', find: 'Поиск в 1С', n2: '2 товара', save: 'Записано', final: 'Подтверждён на звонке', end: 'Звонок завершён' }, known: 'Клиент 1С', mgr: ['Менеджер: Kamran Q.', 'Kamran Q. подтвердил'], gift: '+ 1 кор. в подарок · акция 10 + 1', sum: 'Итого', ok: 'Подтвердить → 1С', posted: 'Заказ покупателя 00-001284 · проведён', u: { box: 'кор.', pc: 'шт' }, k: ['1С · каталог', '1С · заказ покупателя'], stock: 'Остаток', promo: 'акция', doc: 'Заказ покупателя', post: 'Проведён ✓', from: 'из CRM', mute: 'Звук', keys: 'Клавиши', spk: 'Динамик', online: 'бизнес-аккаунт', day0: '28 ноября', day1: 'Сегодня', thx: 'Спасибо, товар получили.', wa1: 'Ваш заказ принят ✓', plus: 'подарок', wa2: 'Заказ подтверждён ✓', pdf: 'стр.', steps: ['Звонок', 'Каталог и акция', 'Подтверждение → 1С', 'WhatsApp'], label: 'Живой пример: AI-оператор принимает заказ по телефону, заказ уходит в 1С и в WhatsApp' },
  en: { title: 'Phone orders', live: 'AI on the call', ended: 'Call ended', ai: 'AI operator', shop: 'Shop', area: 'Yasamal', today: 'Today', count: '14 orders', order: 'Order', st: ['Taken on the call', 'In review', 'Going to 1C…', 'Written in 1C', 'Cancelled on the call'], qs: ['on the call', 'in review', 'going to 1C', 'in 1C', 'cancelled'], saving: 'Saved after every item', feed: ['From the line, live', 'Call transcript · arrived after the call'], ev: { call: 'Call answered · AI operator', shop: 'Shop recognised', byNum: 'by its number, from 1C', find: '1C search', n2: '2 items', save: 'Saved', final: 'Confirmed on the call', end: 'Call ended' }, known: '1C customer', mgr: ['Manager: Kamran Q.', 'Kamran Q. confirmed'], gift: '+ 1 box free · promo 10 + 1', sum: 'Total', ok: 'Confirm → 1C', posted: 'Customer order 00-001284 · posted', u: { box: 'boxes', pc: 'pcs' }, k: ['1C · catalogue', '1C · customer order'], stock: 'Stock', promo: 'promo', doc: 'Customer order', post: 'Posted ✓', from: 'from the CRM', mute: 'Mute', keys: 'Keypad', spk: 'Speaker', online: 'business account', day0: '28 November', day1: 'Today', thx: 'Thanks, the goods arrived.', wa1: 'Your order is taken ✓', plus: 'free', wa2: 'Order confirmed ✓', pdf: 'page', steps: ['The call', 'Catalogue and promo', 'Confirm → 1C', 'WhatsApp'], label: 'Live sample: the AI operator takes a phone order, the order goes to 1C and to WhatsApp' },
} as const;

const money = (v: number, lang: Lang) => (lang === 'en' ? v.toFixed(2) : v.toFixed(2).replace('.', ',')) + ' AZN';
const fadeIn = (t: number, at: number) => { const k = ease(span(t, at, at + 350)); return { opacity: k, transform: `translateY(${((1 - k) * 8).toFixed(1)}px)` }; };
const swap = (t: number, at: number) => ({ opacity: 0.25 + 0.75 * ease(span(t, at, at + 300)) });
const flash = (t: number, at: number) => (t >= at && t < at + 1600 ? { background: `rgba(246,83,22,${(0.12 * (1 - span(t, at, at + 1600))).toFixed(3)})` } : undefined);
const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const callSecs = (t: number) => 50 + Math.min(t, HANGUP) * 0.0045;
const nb = (x: string) => x.replace(/(\d) /g, '$1\u00a0').replace(/ — /g, '\u00a0— ');
type Ev = { at: number; tm: string; k: 'call' | 'shop' | 'find' | 'save' | 'final' | 'end'; main: string; sub?: string; low?: boolean };

export function OrdersScene({ lang }: { lang: Lang; variant?: string }) {
  const { ref, t, stopped, toggle, bind } = useSceneClock(TOTAL, STILL);
  const c = T[lang];
  const inCall = t < HANGUP;
  const secs = callSecs(t);
  const step = t < 1500 ? 0 : t < HANGUP ? 1 : t < WA2 ? 2 : 3;
  const lines = LINES.filter((l) => t >= l.at);
  const sum = lines.reduce((s, l) => s + (l.free ? 0 : l.q * l.it.price), 0);
  const stage = t < HANGUP ? 0 : t < PRESS[1] ? 1 : t < IN1C + 200 ? 2 : 3;
  const qst = stage === 0 ? 0 : stage;
  const look = [...LOOK].reverse().find((l) => t >= l.at) ?? LOOK[0];
  const doc = t >= IN1C;
  const nm = (it: Item) => it.n[lang];
  const waItems = LINES.filter((l) => !l.free).map((l) => `${nm(l.it)} — ${l.q} ${c.u[l.it.u]}${l.it.promo ? ` + 1 ${c.plus}` : ''}`).join('; ').replace(/(\d) /g, '$1\u00a0').replace(/ × /g, '\u00a0×\u00a0');

  const at = (x: number) => clock(callSecs(x));
  const st = (it: Item) => `${c.stock}: ${it.stock} ${c.u[it.u]}`;
  const EV: Ev[] = [
    { at: -32000, tm: '00:02', k: 'call', main: c.ev.call, sub: `+994 12 *** ** 36 → Kür Distribusiya` },
    { at: -31000, tm: '00:03', k: 'shop', main: `${c.ev.shop}: Market «Bərəkət»`, sub: `${c.area} · ${c.ev.byNum}` },
    { at: -26000, tm: '00:14', k: 'find', main: `${c.ev.find} «şirvan çay» → ${c.ev.n2}`, sub: `${nm(TEA)} · ${st(TEA)}` },
    { at: -24000, tm: '00:19', k: 'save', main: `${c.ev.save}: ${nm(TEA)} — 20 ${c.u.pc}` },
    { at: -20000, tm: '00:29', k: 'find', main: `${c.ev.find} «parlaq yuyucu» → ${c.ev.n2}`, sub: `${nm(SOAP)} · ${st(SOAP)}`, low: true },
    { at: -12000, tm: '00:41', k: 'save', main: `${c.ev.save}: ${nm(SOAP)} — 8 ${c.u.pc}` },
    { at: 1500, tm: at(1500), k: 'find', main: `${c.ev.find} «dağ bulağı su» → ${c.ev.n2}`, sub: `${nm(WATER)} · ★ ${c.promo} 10 + 1` },
    { at: 2700, tm: at(2700), k: 'save', main: `${c.ev.save}: ${nm(WATER)} — 10 ${c.u.box}` },
    { at: 3900, tm: at(3900), k: 'save', main: `${c.ev.save}: ${c.gift}` },
    { at: FINAL, tm: at(FINAL), k: 'final', main: `${c.ev.final} · ${money(TOTAL_SUM, lang)}` },
    { at: HANGUP, tm: at(HANGUP), k: 'end', main: c.ev.end },
  ];
  const evs = EV.filter((e) => t >= e.at);
  const trans = t >= TRANS;

  let foot: ReactNode;
  if (stage === 0) foot = <span className="or-note or-sv">{c.saving}</span>;
  else if (stage === 1) foot = <><span className="or-note">{c.mgr[0]}</span><span className={`or-btn ${t > PRESS[0] ? 'or-press' : ''}`}>{c.ok}</span></>;
  else if (stage === 2) foot = <span className="or-note">{c.mgr[1]}</span>;
  else foot = <span className="or-note or-ok">✓ 1C: {c.posted}</span>;

  return (
    <div className="ls" ref={ref} {...bind}>
      <div className="or" role="img" aria-label={c.label}>
        <div className="or-win">
          <div className="or-hd">
            <span className="or-t">{c.title}</span>
            <span className={`or-cs ${inCall ? 'or-live' : 'or-ended'}`}>{inCall ? c.live : c.ended} · {clock(secs)}</span>
          </div>
          <div className="or-det">
            <div className="or-who">
              <span className="or-av">MB</span>
              <span className="or-wn"><b>Market «Bərəkət»</b><em>+994 12 *** ** 36 · {c.area}</em></span>
              <span className="or-id">{c.known} ✓</span>
            </div>
            <div className={`or-fh ${trans ? 'or-fht' : ''}`}>{trans ? c.feed[1] : c.feed[0]}</div>
            {trans ? (
              <div className="or-tr" style={swap(t, TRANS)}>
                {SAID.map((l) => (
                  <div key={l.at} className={`or-l ${l.ai ? 'or-ai' : ''}`}>
                    <span className="or-lw">{l.ai ? c.ai : c.shop}</span>
                    <span className="or-lt">{l.az}{lang !== 'az' && <em>{l[lang]}</em>}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="or-tr or-feed">
                {evs.map((e) => (
                  <div key={e.at} className={`or-e or-e-${e.k}`} style={fadeIn(t, e.at)}>
                    <span className="or-et">{e.tm}</span>
                    <span className="or-em"><b>{nb(e.main)}</b>{e.sub && <em className={e.low ? 'or-low' : ''}>{e.sub}</em>}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="or-ord">
              <div className="or-oh"><b>{c.order} TS-1284</b><span className={`or-st or-s${stage}`}>{c.st[stage]}</span></div>
              <div className="or-rows">
                {lines.map((l) => (
                  <div key={l.at} className={`or-r ${l.free ? 'or-free' : ''}`} style={{ ...fadeIn(t, l.at), ...flash(t, l.at) }}>
                    {l.free ? <span className="or-rn"><b>{c.gift}</b></span> : <span className="or-rn"><b>{nm(l.it)}</b><em>{l.q} {c.u[l.it.u]} × {money(l.it.price, lang)} · <i className={l.it.low ? 'or-low' : ''}>1C {c.stock.toLowerCase()} {l.it.stock}</i></em></span>}
                    <b className="or-rs">{money(l.free ? 0 : l.q * l.it.price, lang)}</b>
                  </div>
                ))}
              </div>
              <div className="or-sum"><span>{c.sum}</span><b>{money(sum, lang)}</b></div>
              <div className="or-foot">{foot}</div>
            </div>
          </div>
        </div>

        <div className="or-ql">
          <div className="or-qh"><b>{c.today}</b><span>{c.count}</span></div>
          <div className="or-qi or-cur"><b>Market «Bərəkət»</b><span>TS-1284 · {money(sum, lang)}</span><em className={`or-q${qst}`}>{c.qs[qst]}</em></div>
          {QUEUE.map(([no, n, s, st, tm]) => (
            <div key={no} className="or-qi"><b>{n}</b><span>TS-{no} · {money(s, lang)}</span><em className={`or-q${st}`}>{c.qs[st]} <i>· {tm}</i></em></div>
          ))}
        </div>

        <div className={`or-1c ${doc ? 'or-isdoc' : ''}`}>
          <div className="or-1h"><span className="or-1b">1C</span><b>{doc ? c.k[1] : c.k[0]}</b></div>
          {doc ? (
            <div className="or-doc" style={swap(t, IN1C)}>
              <div className="or-dn">{c.doc} <b>№ 00-001284</b><span>Market «Bərəkət»</span></div>
              <div className="or-dl">{LINES.map((l) => <span key={l.at} className="or-dr"><span>{l.free ? c.gift.split(' · ')[0] : nm(l.it)}</span><i>{l.free ? '' : `${l.q} ${c.u[l.it.u]}`}</i></span>)}</div>
              <div className="or-dt"><span>{c.sum}</span><b>{money(TOTAL_SUM, lang)}</b></div>
              <div className="or-dp"><span className="or-ok">{c.post}</span><em>TS-1284 · {c.from}</em></div>
            </div>
          ) : (
            <div className="or-lk" key={look.at} style={swap(t, look.at)}>
              <div className="or-sq"><svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="5" cy="5" r="3.4" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M7.6 7.6 10.5 10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>{look.q}</div>
              {look.rows.map((it, i) => (
                <div key={nm(it)} className={`or-it ${i === 0 ? 'or-hit' : ''}`} style={i === 0 ? flash(t, look.at + 200) : undefined}>
                  <b>{nm(it)}</b>
                  <span><em className={it.low ? 'or-low' : ''}>{c.stock}: {it.stock} {c.u[it.u]}</em><i>{money(it.price, lang)}</i></span>
                  {it.promo && <span className="or-pr">{c.promo} {it.promo}</span>}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="or-ph"><div className={`or-scr ${inCall ? 'or-incall' : ''}`}>
          <div className="or-sb"><span>{inCall ? '11:20' : '11:21'}</span><span>▲ ▮▮▮ 64%</span></div>
          {inCall ? (
            <div className="or-cl">
              <span className="or-cav"><i style={{ transform: `scale(${(1 + 0.14 * Math.abs(Math.sin(t / 380))).toFixed(3)})` }} />KD</span>
              <b>Kür Distribusiya</b>
              <em>{clock(secs)}</em>
              <div className="or-keys">{[c.mute, c.keys, c.spk].map((x, i) => <span key={x}><i className={i === 2 ? 'or-on' : ''} />{x}</span>)}</div>
              <span className="or-end"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 9.4c3.6-3 8.4-3 12 0l-1.4 1.9-2.3-.9V8.6a8 8 0 0 0-4.6 0v1.8l-2.3.9z" fill="#fff" /></svg></span>
            </div>
          ) : (
            <>
              <div className="or-wh"><span className="or-wl">KD</span><span><b>Kür Distribusiya</b><em>{c.online}</em></span></div>
              <div className="or-chat">
                <span className="or-day">{c.day0}</span>
                <div className="or-w"><b>{c.wa1}</b><span>TS-1270 · {c.sum}:{'\u00a0'}{nb(money(92.4, lang))}</span><em>15:12</em></div>
                <div className="or-w"><span className="or-pdf"><i>PDF</i><span><b>TS-1270.pdf</b><em>1 {c.pdf}</em></span></span>{c.wa2}<em>16:05</em></div>
                <div className="or-w or-me">{c.thx}<em>10:12 ✓✓</em></div>
                <span className="or-day">{c.day1}</span>
                {t >= WA1 && <div className="or-w" style={fadeIn(t, WA1)}><b>{c.wa1}</b><span>TS-1284: {waItems}.</span><b>{c.sum}: {money(TOTAL_SUM, lang)}</b><em>11:21</em></div>}
                {t >= WA2 && <div className="or-w" style={fadeIn(t, WA2)}><span className="or-pdf"><i>PDF</i><span><b>TS-1284.pdf</b><em>1 {c.pdf}</em></span></span>{c.wa2}<em>11:22</em></div>}
              </div>
            </>
          )}
        </div></div>
      </div>
      <SceneFoot lang={lang} steps={c.steps} step={step} stopped={stopped} toggle={toggle} />
    </div>
  );
}
