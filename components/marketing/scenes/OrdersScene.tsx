'use client';

import type { ReactNode } from 'react';
import type { Lang } from '@/lib/product-map';
import { SceneFoot } from './SceneFoot';
import { ease, span, useSceneClock } from './useSceneClock';

/**
 * Phone orders for a distributor, live: a shop calls, the AI operator answers in Azerbaijani (live transcript),
 * looks each item up in the 1C catalogue (stock, a "buy 10 get 1" promotion, "only 8 left — shall I put 8?"),
 * and the order card builds line by line. After the call the manager presses Confirm, the order is written in 1C
 * as a customer order, and the shop gets the order and then the confirmation with a PDF in WhatsApp.
 * Generic distribution (water, tea, household goods). Every company, shop, product and figure is made up.
 */

type Unit = 'box' | 'pc';
type Item = { n: Record<Lang, string>; stock: number; u: Unit; price: number; promo?: string; low?: boolean };
const WATER: Item = { n: { az: 'Su «Dağ bulağı» 0,5 L × 12', ru: 'Вода «Dağ bulağı» 0,5 L × 12', en: 'Water «Dağ bulağı» 0.5 L × 12' }, stock: 340, u: 'box', price: 4.8, promo: '10 + 1' };
const WATER15: Item = { n: { az: 'Su «Dağ bulağı» 1,5 L × 6', ru: 'Вода «Dağ bulağı» 1,5 L × 6', en: 'Water «Dağ bulağı» 1.5 L × 6' }, stock: 120, u: 'box', price: 5.1 };
const TEA: Item = { n: { az: 'Çay «Şirvan» qara, 250 q', ru: 'Чай «Şirvan» чёрный, 250 г', en: 'Tea «Şirvan» black, 250 g' }, stock: 85, u: 'pc', price: 3.1 };
const TEAG: Item = { n: { az: 'Çay «Şirvan» yaşıl, 100 q', ru: 'Чай «Şirvan» зелёный, 100 г', en: 'Tea «Şirvan» green, 100 g' }, stock: 40, u: 'pc', price: 2.6 };
const SOAP: Item = { n: { az: 'Yuyucu «Parlaq» 1 L', ru: 'Средство «Parlaq» 1 L', en: 'Detergent «Parlaq» 1 L' }, stock: 8, u: 'pc', price: 2.45, low: true };
const SOAP5: Item = { n: { az: 'Yuyucu «Parlaq» 5 L', ru: 'Средство «Parlaq» 5 L', en: 'Detergent «Parlaq» 5 L' }, stock: 14, u: 'pc', price: 9.9 };

// What the AI asks 1C during the call, and when.
const LOOK: { at: number; q: string; rows: Item[] | null }[] = [
  { at: 900, q: '+994 12 *** ** 36', rows: null },
  { at: 4600, q: 'dağ bulağı su', rows: [WATER, WATER15] },
  { at: 9300, q: 'şirvan çay', rows: [TEA, TEAG] },
  { at: 12900, q: 'parlaq yuyucu', rows: [SOAP, SOAP5] },
];
// The order card, line by line.
const LINES: { at: number; it: Item; q: number; free?: boolean }[] = [
  { at: 5600, it: WATER, q: 10 },
  { at: 6900, it: WATER, q: 1, free: true },
  { at: 10200, it: TEA, q: 20 },
  { at: 16000, it: SOAP, q: 8 },
];
const TOTAL_SUM = 129.6;

// The call, as the AI hears and says it (always Azerbaijani); ru/en pages get a reading aid under each line.
const SAID: { ai: boolean; at: number; az: string; ru: string; en: string }[] = [
  { ai: true, at: 1500, az: 'Salam! Kür Distribusiya. Market «Bərəkət», düzdür?', ru: 'Здравствуйте! Kür Distribusiya. Market «Bərəkət», верно?', en: 'Hello! Kür Distribusiya. Market «Bərəkət», right?' },
  { ai: false, at: 3700, az: 'Bəli. «Dağ bulağı» su, on qutu.', ru: 'Да. Вода «Dağ bulağı», десять коробок.', en: 'Yes. «Dağ bulağı» water, ten boxes.' },
  { ai: true, at: 5900, az: 'Yazdım: 10 qutu. Aksiya var — hər 10 qutuya 1 qutu hədiyyə.', ru: 'Записано: 10 коробок. Есть акция — на каждые 10 коробок 1 в подарок.', en: 'Noted: 10 boxes. There is a promo — 1 box free for every 10.' },
  { ai: false, at: 8600, az: '«Şirvan» çayı, iyirmi ədəd.', ru: 'Чай «Şirvan», двадцать штук.', en: '«Şirvan» tea, twenty pieces.' },
  { ai: true, at: 10400, az: 'Yazdım: 20 ədəd. Başqa nə lazımdır?', ru: 'Записано: 20 штук. Что ещё?', en: 'Noted: 20 pieces. Anything else?' },
  { ai: false, at: 12200, az: '«Parlaq» yuyucu, on iki ədəd.', ru: 'Средство «Parlaq», двенадцать штук.', en: '«Parlaq» detergent, twelve pieces.' },
  { ai: true, at: 13700, az: 'Anbarda 8 ədəd qalıb. 8 yazım?', ru: 'На складе осталось 8 штук. Записать 8?', en: 'Only 8 left in stock. Shall I put 8?' },
  { ai: false, at: 15500, az: 'Hə, yaz.', ru: 'Да, записывайте.', en: 'Yes, put 8.' },
  { ai: true, at: 16500, az: 'Cəmi 129,60 AZN. Təsdiq edirsiniz?', ru: 'Итого 129,60 AZN. Подтверждаете?', en: 'That is 129.60 AZN in total. Do you confirm?' },
  { ai: false, at: 18300, az: 'Təsdiq edirəm.', ru: 'Подтверждаю.', en: 'Confirmed.' },
  { ai: true, at: 19200, az: 'Qəbul olundu. Tərkibi WhatsApp-a göndəririk. Sağ olun!', ru: 'Принято. Состав пришлём в WhatsApp. Спасибо!', en: 'Order taken. We will send the details on WhatsApp. Thank you!' },
];
const ANSWER = 1200;
const HANGUP = 21000;
const WA1 = 21800;
const PRESS = [23400, 23650];
const IN1C = 24400;
const WA2 = 25600;
const TOTAL = 31000;
const STILL = 27500;

const T = {
  az: { title: 'Telefon sifarişləri', ring: 'Gələn zəng…', live: 'AI danışır', ended: 'Zəng bitdi', ai: 'AI operator', shop: 'Mağaza', area: 'Yasamal', order: 'Sifariş', st: ['Zəngdə yazılır', 'Yoxlamada', '1C-yə gedir…', '1C-də yazıldı'], mgr: ['Menecer: Kamran Q.', 'Kamran Q. təsdiqlədi'], empty: 'Mallar danışıq gedəndə yazılır', addr: 'Şərifzadə küç. 14', gift: 'hədiyyə · aksiya 10 + 1', sum: 'Cəmi', wait: 'Zəng bitəndə menecer yoxlayır', ok: 'Təsdiqlə → 1C', posted: 'Müştəri sifarişi 00-001284 · keçirildi', u: { box: 'qutu', pc: 'əd.' }, k: ['1C · müştərilər', '1C · kataloq', '1C · müştəri sifarişi'], found: 'Nömrə ilə tapıldı', stock: 'Qalıq', promo: 'aksiya', doc: 'Müştəri sifarişi', pos: '3 mövqe + 1 hədiyyə', fn: ['Qalıq, qiymət və aksiya — 1C-dən', 'Menecer təsdiqi ilə yaradıldı'], post: 'Keçirildi ✓', from: 'CRM-dən', calling: 'zəng edilir…', mute: 'Səs', keys: 'Rəqəm', spk: 'Dinamik', online: 'biznes hesabı', wa1: 'Sifarişiniz qəbul olundu', wa2: 'Sifariş təsdiqləndi ✓', pdf: 'səhifə', steps: ['Zəng', 'Kataloq və aksiya', 'Təsdiq → 1C', 'WhatsApp'], label: 'Canlı nümunə: AI operator zəngdə sifariş qəbul edir, sifariş 1C-yə və WhatsApp-a gedir' },
  ru: { title: 'Заказы по телефону', ring: 'Входящий звонок…', live: 'Говорит AI', ended: 'Звонок завершён', ai: 'AI-оператор', shop: 'Магазин', area: 'Ясамал', order: 'Заказ', st: ['Пишется на звонке', 'На проверке', 'Уходит в 1С…', 'Записан в 1С'], mgr: ['Менеджер: Kamran Q.', 'Kamran Q. подтвердил'], empty: 'Позиции записываются по ходу разговора', addr: 'ул. Шарифзаде, 14', gift: 'подарок · акция 10 + 1', sum: 'Итого', wait: 'После звонка проверит менеджер', ok: 'Подтвердить → 1С', posted: 'Заказ покупателя 00-001284 · проведён', u: { box: 'кор.', pc: 'шт' }, k: ['1С · клиенты', '1С · каталог', '1С · заказ покупателя'], found: 'Найден по номеру', stock: 'Остаток', promo: 'акция', doc: 'Заказ покупателя', pos: '3 позиции + 1 подарок', fn: ['Остаток, цена и акция — из 1С', 'Создан по подтверждению менеджера'], post: 'Проведён ✓', from: 'из CRM', calling: 'вызов…', mute: 'Звук', keys: 'Клавиши', spk: 'Динамик', online: 'бизнес-аккаунт', wa1: 'Ваш заказ принят', wa2: 'Заказ подтверждён ✓', pdf: 'стр.', steps: ['Звонок', 'Каталог и акция', 'Подтверждение → 1С', 'WhatsApp'], label: 'Живой пример: AI-оператор принимает заказ по телефону, заказ уходит в 1С и в WhatsApp' },
  en: { title: 'Phone orders', ring: 'Incoming call…', live: 'AI speaking', ended: 'Call ended', ai: 'AI operator', shop: 'Shop', area: 'Yasamal', order: 'Order', st: ['Taken on the call', 'In review', 'Going to 1C…', 'Written in 1C'], mgr: ['Manager: Kamran Q.', 'Kamran Q. confirmed'], empty: 'Items are written down as the call goes', addr: '14 Şərifzadə St.', gift: 'free · promo 10 + 1', sum: 'Total', wait: 'The manager checks it after the call', ok: 'Confirm → 1C', posted: 'Customer order 00-001284 · posted', u: { box: 'box', pc: 'pcs' }, k: ['1C · customers', '1C · catalogue', '1C · customer order'], found: 'Found by phone number', stock: 'Stock', promo: 'promo', doc: 'Customer order', pos: '3 items + 1 free', fn: ['Stock, price and promo come from 1C', 'Created on the manager’s confirmation'], post: 'Posted ✓', from: 'from the CRM', calling: 'calling…', mute: 'Mute', keys: 'Keypad', spk: 'Speaker', online: 'business account', wa1: 'Your order is taken', wa2: 'Order confirmed ✓', pdf: 'page', steps: ['The call', 'Catalogue and promo', 'Confirm → 1C', 'WhatsApp'], label: 'Live sample: the AI operator takes a phone order, the order goes to 1C and to WhatsApp' },
} as const;

const money = (v: number, lang: Lang) => (lang === 'en' ? v.toFixed(2) : v.toFixed(2).replace('.', ',')) + ' AZN';
const fadeIn = (t: number, at: number) => { const k = ease(span(t, at, at + 350)); return { opacity: k, transform: `translateY(${((1 - k) * 8).toFixed(1)}px)` }; };
const flash = (t: number, at: number) => (t >= at && t < at + 1600 ? { background: `rgba(246,83,22,${(0.12 * (1 - span(t, at, at + 1600))).toFixed(3)})` } : undefined);
const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const BARS = Array.from({ length: 28 }, (_, i) => i);

export function OrdersScene({ lang }: { lang: Lang; variant?: string }) {
  const { ref, t, stopped, toggle, bind } = useSceneClock(TOTAL, STILL);
  const c = T[lang];
  const inCall = t >= ANSWER && t < HANGUP;
  const secs = Math.max(0, (Math.min(t, HANGUP) - ANSWER) / 1000) * 4;
  const step = t < 3700 ? 0 : t < HANGUP ? 1 : t < WA2 ? 2 : 3;
  const said = SAID.filter((l) => t >= l.at);
  const talking = said.length && t < said[said.length - 1].at + 1500 && inCall ? (said[said.length - 1].ai ? 'ai' : 'c') : '';
  const lines = LINES.filter((l) => t >= l.at);
  const sum = lines.reduce((s, l) => s + (l.free ? 0 : l.q * l.it.price), 0);
  const stage = t < HANGUP ? 0 : t < PRESS[1] ? 1 : t < IN1C + 200 ? 2 : 3;
  const look = [...LOOK].reverse().find((l) => t >= l.at) ?? LOOK[0];
  const doc = t >= IN1C;
  const nm = (it: Item) => it.n[lang];

  let foot: ReactNode;
  if (stage === 0) foot = <><span className="or-note">{c.wait}</span><span className="or-btn or-off">{c.ok}</span></>;
  else if (stage === 1) foot = <><span className="or-note">{c.mgr[0]}</span><span className={`or-btn ${t > PRESS[0] ? 'or-press' : ''}`}>{c.ok}</span></>;
  else if (stage === 2) foot = <span className="or-note">{c.mgr[1]}</span>;
  else foot = <span className="or-note or-ok">✓ 1C: {c.posted}</span>;

  return (
    <div className="ls" ref={ref} {...bind}>
      <div className="or" role="img" aria-label={c.label}>
        <div className="or-win">
          <div className="or-hd">
            <span className="or-t">{c.title}</span>
            <span className={`or-cs ${t < ANSWER ? 'or-ring' : inCall ? 'or-live' : 'or-ended'}`}>{t < ANSWER ? c.ring : inCall ? `${c.live} · ${clock(secs)}` : `${c.ended} · ${clock(secs)}`}</span>
          </div>
          <div className="or-call">
            <div className="or-who">
              <span className="or-av">MB</span>
              <span className="or-wn"><b>Market «Bərəkət»</b><em>+994 12 *** ** 36 · {c.area}</em></span>
              <span className="or-wave" aria-hidden="true">{BARS.map((i) => <i key={i} style={{ height: `${(3 + (talking ? 15 : 0) * Math.abs(Math.sin(t / 130 + i * 0.7) * Math.sin(t / 410 + i * 1.3))).toFixed(1)}px`, background: talking === 'ai' ? '#7a5bd6' : talking === 'c' ? '#14181f' : '#d5d9df' }} />)}</span>
            </div>
            <div className="or-tr">
              {said.map((l) => (
                <div key={l.at} className={`or-l ${l.ai ? 'or-ai' : ''}`} style={fadeIn(t, l.at)}>
                  <span className="or-lw">{l.ai ? c.ai : c.shop}</span>
                  <span className="or-lt">{l.az}{lang !== 'az' && <em>{l[lang]}</em>}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="or-ord">
            <div className="or-oh"><b>{c.order} TS-1284</b><span className={`or-st or-s${stage}`}>{c.st[stage]}</span></div>
            <div className="or-rows">
              {!lines.length && <div className="or-empty">{c.empty}</div>}
              {lines.map((l) => (
                <div key={l.at} className={`or-r ${l.free ? 'or-free' : ''}`} style={{ ...fadeIn(t, l.at), ...flash(t, l.at) }}>
                  <span className="or-rn">{l.free ? `+ ${c.gift}` : nm(l.it)}</span>
                  <span className="or-rq">{l.q} {c.u[l.it.u]}</span>
                  <span className="or-rp">{l.free ? '' : `× ${money(l.it.price, lang)}`}</span>
                  <b>{money(l.free ? 0 : l.q * l.it.price, lang)}</b>
                </div>
              ))}
            </div>
            <div className="or-sum"><span>{c.sum}</span><b>{money(sum, lang)}</b></div>
            <div className="or-foot">{foot}</div>
          </div>
        </div>

        <div className={`or-1c ${doc ? 'or-isdoc' : ''}`}>
          <div className="or-1h"><span className="or-1b">1C</span><b>{doc ? c.k[2] : look.rows ? c.k[1] : c.k[0]}</b></div>
          {doc ? (
            <div className="or-doc" style={fadeIn(t, IN1C)}>
              <div className="or-dn">{c.doc} <b>№ 00-001284</b></div>
              <div className="or-dl"><span>Market «Bərəkət»</span>{LINES.map((l) => <span key={l.at} className="or-dr"><span>{l.free ? `+ ${c.gift.split(' · ')[0]}` : nm(l.it)}</span><i>{l.q} {c.u[l.it.u]}</i></span>)}</div>
              <div className="or-dt"><span>{c.sum}</span><b>{money(TOTAL_SUM, lang)}</b></div>
              <div className="or-dp"><span className="or-ok">{c.post}</span><em>TS-1284 · {c.from}</em></div>
            </div>
          ) : (
            <>
              <div className="or-q" key={look.at} style={fadeIn(t, look.at)}><svg viewBox="0 0 12 12" aria-hidden="true"><circle cx="5" cy="5" r="3.4" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M7.6 7.6 10.5 10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>{look.q}</div>
              {look.rows ? look.rows.map((it, i) => (
                <div key={look.at + nm(it)} className={`or-it ${i === 0 ? 'or-hit' : ''} ${i === 0 && !inCall ? 'or-dim' : ''}`} style={{ ...fadeIn(t, look.at + 250 + i * 150), ...(i === 0 ? flash(t, look.at + 300) : {}) }}>
                  <b>{nm(it)}</b>
                  <span><em className={it.low ? 'or-low' : ''}>{c.stock}: {it.stock} {c.u[it.u]}</em><i>{money(it.price, lang)}</i></span>
                  {it.promo && <span className="or-pr">{c.promo} {it.promo}</span>}
                </div>
              )) : (
                <div className="or-it or-hit" style={{ ...fadeIn(t, look.at + 250), ...flash(t, look.at + 300) }}><b>Market «Bərəkət»</b><span><em>{c.area}, {c.addr}</em></span><span><em>+994 12 *** ** 36</em></span><em className="or-ok">✓ {c.found}</em></div>
              )}
            </>
          )}
          <div className="or-fn">{c.fn[doc ? 1 : 0]}</div>
        </div>

        <div className="or-ph"><div className={`or-scr ${t < HANGUP ? 'or-incall' : ''}`}>
          <div className="or-sb"><span>{t < HANGUP ? '11:20' : '11:21'}</span><span>▲ ▮▮▮ 64%</span></div>
          {t < HANGUP ? (
            <div className="or-cl">
              <span className="or-cav"><i style={{ transform: `scale(${(1 + (inCall ? 0.14 : 0.3) * Math.abs(Math.sin(t / 380))).toFixed(3)})` }} />KD</span>
              <b>Kür Distribusiya</b>
              <em>{t < ANSWER ? c.calling : clock(secs)}</em>
              <div className="or-keys">{[c.mute, c.keys, c.spk].map((x, i) => <span key={x}><i className={i === 2 && inCall ? 'or-on' : ''} />{x}</span>)}</div>
              <span className="or-end"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 9.4c3.6-3 8.4-3 12 0l-1.4 1.9-2.3-.9V8.6a8 8 0 0 0-4.6 0v1.8l-2.3.9z" fill="#fff" /></svg></span>
            </div>
          ) : (
            <>
              <div className="or-wh"><span className="or-wl">KD</span><span><b>Kür Distribusiya</b><em>{c.online}</em></span></div>
              <div className="or-chat">
                <div className="or-w" style={fadeIn(t, WA1)}>
                  <b>{c.wa1} · TS-1284</b>
                  {LINES.filter((l) => !l.free).map((l) => <span key={l.at} className="or-wi"><i>{l.q} {c.u[l.it.u]}{l.it.promo ? ' + 1' : ''}</i>{nm(l.it)}</span>)}
                  <b>{c.sum}: {money(TOTAL_SUM, lang)}</b>
                  <em>11:21</em>
                </div>
                {t >= WA2 && (
                  <div className="or-w" style={fadeIn(t, WA2)}>
                    <span className="or-pdf"><i>PDF</i><span><b>TS-1284.pdf</b><em>1 {c.pdf}</em></span></span>
                    <b>{c.wa2}</b>
                    <em>11:22</em>
                  </div>
                )}
              </div>
            </>
          )}
        </div></div>
      </div>
      <SceneFoot lang={lang} steps={c.steps} step={step} stopped={stopped} toggle={toggle} />
    </div>
  );
}
