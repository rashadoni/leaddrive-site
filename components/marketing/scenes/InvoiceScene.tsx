'use client';

import type { Lang } from '@/lib/product-map';
import { SceneFoot } from './SceneFoot';
import { ease, span, useSceneClock } from './useSceneClock';

/**
 * Invoices, live: the invoice registry next to the customer's phone.
 * A won deal becomes an invoice, the invoice goes out with its link, the customer opens it, pays by card
 * on the bank's page and the CRM registers the payment: the balance drops to zero and the receivables
 * tiles recount. Meanwhile the reminder chain of an overdue invoice sends its next step by itself.
 * Card payment is the real flow (invoice link → bank's payment page → back to the invoice, the CRM asks the
 * bank for the status); the chain's channels are the real ones (e-mail, WhatsApp, SMS). Data is made up.
 */

type Row = { no: string; n: string; due: string; a: number; paid: number; st: 'sent' | 'part' | 'late' | 'paid' };
const ROWS: Row[] = [
  { no: '0184', n: '«Sahil Otel»', due: '18.12', a: 2400, paid: 0, st: 'sent' },
  { no: '0182', n: '«Kaspi Tikinti»', due: '16.12', a: 1280, paid: 0, st: 'sent' },
  { no: '0179', n: '«Bakı Print»', due: '10.12', a: 3150, paid: 2000, st: 'part' },
  { no: '0161', n: '«Nur Market»', due: '28.11', a: 1950, paid: 0, st: 'late' },
  { no: '0158', n: '«Elm Lab»', due: '25.11', a: 4800, paid: 4800, st: 'paid' },
];
const AMOUNT = 6726;
const ITEMS: [number, number][] = [[12, 260], [1, 980], [1, 1900]];
const CARD = '5522810433910417';

const T = {
  az: { hist: ['3 dekabr', 'Təklif: 12 kamera, videoqeydiyyatçı və quraşdırma.', '5% endirim olar?', 'Olar, 5% endirim edirik ✓', 'Razıyıq, faktura göndərin.', 'Bu gün'], offer: ['Təklif-0187.pdf', '2 səhifə'], buyer: 'Alıcı', note: 'Visa və Mastercard · bankın təhlükəsiz səhifəsində', cardH: 'Kart sahibi', secure: '3-D Secure · kart məlumatları satıcıya ötürülmür', paidCard: 'Kart •••• 0417', title: 'Hesab-fakturalar', month: 'Dekabr 2026', kpi: ['Alınacaq', 'Gecikmiş', 'Dekabrda ödənilib'], kpiS: [['faktura', 'faktura'], 'zəncir işləyir', '2 ödəniş'], won: 'Sövdələşmə qazanıldı', make: 'Faktura yarat', made: 'Faktura yaradıldı · mövqelər sövdələşmədən', sentB: 'Göndərildi: e-poçt və WhatsApp · ödəniş keçidi ilə', paidB: 'Ödəniş qeydə alındı · kartla · borc 0,00 AZN', cols: ['№', 'Müştəri', 'Məbləğ', 'Status'], due: 'son tarix', left: 'qalıq', st: { draft: 'Qaralama', sent: 'Göndərildi', part: 'Qismən ödənilib', late: 'Gecikmiş ·\u00a06\u00a0gün', paid: 'Ödənilib', card: 'Ödənilib · kartla' }, chain: 'Xatırlatma zənciri', ch: ['E-poçt · 01.12', 'WhatsApp · bu gün 10:00', 'WhatsApp · indi göndərildi', 'SMS · 08.12'], biz: 'biznes hesabı', old: ['Quraşdırma 10 dekabra planlaşdırıldı ✓', 'Təşəkkürlər!'], msg: 'Salam, Rauf! Hesab-faktura INV-2026-0187, 6 726,00 AZN. Bax və ödə:', preview: 'Hesab-faktura · onlayn ödəniş', inv: 'Hesab-faktura', dueL: 'Son tarix', items: ['IP kamera 4 MP', 'Videoqeydiyyatçı', 'Quraşdırma'], sums: ['Cəmi', 'Endirim 5%', 'ƏDV 18%'], total: 'Ödənilməli', pay: 'Kartla ödə', paidS: 'Ödənilib ✓', rest: 'Qalıq', paidAt: 'Kartla ödənilib · 14:36', bank: 'Təhlükəsiz ödəniş', bankS: 'Bankın ödəniş səhifəsi', cardL: 'Kart nömrəsi', exp: 'Müddət', payB: 'Ödə', wait: 'Bank təsdiqləyir…', ok: 'Ödəniş uğurludur', okS: 'Satıcının səhifəsinə qayıdırsınız', steps: ['Faktura', 'Keçid müştəriyə', 'Kartla ödəniş', 'Borc 0'], label: 'Canlı nümunə: faktura reyestri və müştərinin telefonunda kartla ödəniş' },
  ru: { hist: ['3 декабря', 'Предложение: 12 камер, видеорегистратор и монтаж.', 'Скидка 5% возможна?', 'Да, даём скидку 5% ✓', 'Договорились, присылайте счёт.', 'Сегодня'], offer: ['КП-0187.pdf', '2 стр.'], buyer: 'Покупатель', note: 'Visa и Mastercard · на защищённой странице банка', cardH: 'Владелец карты', secure: '3-D Secure · данные карты продавцу не передаются', paidCard: 'Карта •••• 0417', title: 'Счета', month: 'Декабрь 2026', kpi: ['К получению', 'Просрочено', 'Оплачено в декабре'], kpiS: [['счёта', 'счетов'], 'идут напоминания', '2 оплаты'], won: 'Сделка выиграна', make: 'Создать счёт', made: 'Счёт создан · позиции из сделки', sentB: 'Отправлен: e-mail и WhatsApp · со ссылкой на оплату', paidB: 'Оплата получена · картой · долг 0,00 AZN', cols: ['№', 'Клиент', 'Сумма', 'Статус'], due: 'срок', left: 'остаток', st: { draft: 'Черновик', sent: 'Отправлен', part: 'Частично', late: 'Просрочен 6\u00a0дн.', paid: 'Оплачен', card: 'Оплачен · картой' }, chain: 'Цепочка напоминаний', ch: ['E-mail · 01.12', 'WhatsApp · сегодня 10:00', 'WhatsApp · отправлено сейчас', 'SMS · 08.12'], biz: 'бизнес-аккаунт', old: ['Монтаж назначен на 10 декабря ✓', 'Спасибо!'], msg: 'Здравствуйте, Рауф! Счёт INV-2026-0187, 6 726,00 AZN. Посмотреть и оплатить:', preview: 'Счёт · оплата онлайн', inv: 'Счёт', dueL: 'Оплатить до', items: ['IP-камера 4 Мп', 'Видеорегистратор', 'Монтаж'], sums: ['Итого', 'Скидка 5%', 'НДС 18%'], total: 'К оплате', pay: 'Оплатить картой', paidS: 'Оплачен ✓', rest: 'Остаток', paidAt: 'Оплачено картой · 14:36', bank: 'Безопасная оплата', bankS: 'Платёжная страница банка', cardL: 'Номер карты', exp: 'Срок', payB: 'Оплатить', wait: 'Банк подтверждает…', ok: 'Оплата прошла', okS: 'Возвращаем на страницу продавца', steps: ['Счёт', 'Ссылка клиенту', 'Оплата картой', 'Долг 0'], label: 'Живой пример: реестр счетов и оплата картой на телефоне клиента' },
  en: { hist: ['3 December', 'Our offer: 12 cameras, a recorder and installation.', 'Could you do 5% off?', 'Yes, 5% off it is ✓', 'Agreed, please send the invoice.', 'Today'], offer: ['Offer-0187.pdf', '2 pages'], buyer: 'Buyer', note: 'Visa and Mastercard · on the bank’s secure page', cardH: 'Cardholder', secure: '3-D Secure · card details never reach the seller', paidCard: 'Card •••• 0417', title: 'Invoices', month: 'December 2026', kpi: ['Receivable', 'Overdue', 'Paid in December'], kpiS: [['invoices', 'invoices'], 'reminders running', '2 payments'], won: 'Deal won', make: 'Create invoice', made: 'Invoice created · items from the deal', sentB: 'Sent by e-mail and WhatsApp · with a payment link', paidB: 'Payment registered · by card · balance 0.00 AZN', cols: ['No.', 'Customer', 'Amount', 'Status'], due: 'due', left: 'balance', st: { draft: 'Draft', sent: 'Sent', part: 'Partly paid', late: 'Overdue ·\u00a06\u00a0days', paid: 'Paid', card: 'Paid · by card' }, chain: 'Reminder chain', ch: ['E-mail · 01.12', 'WhatsApp · today 10:00', 'WhatsApp · sent just now', 'SMS · 08.12'], biz: 'business account', old: ['Installation is booked for 10 December ✓', 'Thank you!'], msg: 'Hello Rauf! Invoice INV-2026-0187, 6,726.00 AZN. View and pay:', preview: 'Invoice · pay online', inv: 'Invoice', dueL: 'Due', items: ['IP camera 4 MP', 'Video recorder', 'Installation'], sums: ['Subtotal', 'Discount 5%', 'VAT 18%'], total: 'Amount due', pay: 'Pay by card', paidS: 'Paid ✓', rest: 'Balance', paidAt: 'Paid by card · 14:36', bank: 'Secure payment', bankS: 'The bank’s payment page', cardL: 'Card number', exp: 'Expiry', payB: 'Pay', wait: 'The bank is confirming…', ok: 'Payment successful', okS: 'Taking you back to the seller', steps: ['Invoice', 'Link to customer', 'Card payment', 'Balance 0'], label: 'Live sample: the invoice registry and a card payment on the customer’s phone' },
} as const;

const fmt = (v: number, lang: Lang) => {
  const [i, d] = v.toFixed(2).split('.');
  return i.replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'en' ? ',' : ' ') + (lang === 'en' ? '.' : ',') + d;
};
const money = (v: number, lang: Lang) => `${fmt(v, lang)}  AZN`;

const TOTAL = 24000;
const STILL = 20000;

export function InvoiceScene({ lang }: { lang: Lang; variant?: string }) {
  const { ref, t, stopped, toggle, bind } = useSceneClock(TOTAL, STILL);
  const c = T[lang];

  const created = t >= 2100;
  const sent = t >= 3600;
  const paid = t >= 13800;
  const reminded = t >= 7200;
  const grow = ease(span(t, 2100, 2600));
  const payK = ease(span(t, 13800, 15000));
  const sentK = ease(span(t, 3600, 4400));
  const open = ROWS.filter((r) => r.a > r.paid).length;
  const recv = ROWS.reduce((s, r) => s + r.a - r.paid, 0) + AMOUNT * sentK * (1 - payK);
  const late = ROWS.filter((r) => r.st === 'late').reduce((s, r) => s + r.a - r.paid, 0);
  const paidDec = ROWS.reduce((s, r) => s + r.paid, 0) + AMOUNT * payK;
  const banner = paid ? 3 : sent ? 2 : created ? 1 : 0;
  const step = t < 3600 ? 0 : t < 5800 ? 1 : t < 13800 ? 2 : 3;

  // Phone: chat → invoice page → bank page → invoice page, paid.
  const screen = t < 5800 ? 'chat' : t < 9400 || t >= 14200 ? 'inv' : 'bank';
  const digits = Math.round(span(t, 9700, 11000) * 16);
  const masked = CARD.slice(0, digits).split('').map((d, i) => (i >= 4 && i < 12 ? '•' : d)).join('').replace(/(.{4})(?=.)/g, '$1 ');
  const processing = t >= 12100 && t < 13200;
  const success = t >= 13200;
  const lnk = ease(span(t, 4000, 4500));
  const clock = t < 4000 ? '14:31' : t < 9400 ? '14:33' : t < 13200 ? '14:35' : '14:36';

  const status = (s: keyof typeof c.st) => <span className={`iv-st ${s}`}>{c.st[s]}</span>;

  return (
    <div className="ls" ref={ref} {...bind}>
      <div className="iv" role="img" aria-label={c.label}>
        <div className="iv-win">
          <div className="iv-h"><span className="iv-t">{c.title}</span><span className="iv-m">{c.month}</span></div>
          <div className="iv-kgap" />
          <div className={`iv-ban b${banner}`}>
            {banner === 0 ? (
              <><div><b>{c.won}</b><span>«Dəmir Usta» MMC · {money(AMOUNT, lang)}</span></div><span className={`iv-btn ${t > 1750 && t < 2000 ? 'press' : ''}`}>{c.make}</span></>
            ) : (
              <div><b>INV-2026-0187</b><span>{banner === 1 ? c.made : banner === 2 ? c.sentB : c.paidB}</span></div>
            )}
          </div>
          <div className="iv-tbl">
            <div className="iv-th">{c.cols.map((x) => <span key={x}>{x}</span>)}</div>
            <div className="iv-new" style={{ height: `calc(var(--iv-row) * ${grow})`, opacity: grow }}>
              <div className={`iv-tr ${paid ? 'flash' : ''}`}>
                <span className="iv-no">0187</span>
                <span className="iv-cl"><b>«Dəmir Usta» MMC</b><em>{c.due} 18.12</em></span>
                <span className="iv-am"><b>{fmt(AMOUNT, lang)}</b><em><i className="iv-lw">{c.left} </i>{fmt(paid ? AMOUNT * (1 - payK) : AMOUNT, lang)}</em></span>
                {status(paid ? 'card' : sent ? 'sent' : 'draft')}
              </div>
            </div>
            {ROWS.map((r) => (
              <div key={r.no}>
                <div className={`iv-tr ${r.st === 'late' ? 'late' : ''}`}>
                  <span className="iv-no">{r.no}</span>
                  <span className="iv-cl"><b>{r.n}</b><em>{c.due} {r.due}</em></span>
                  <span className="iv-am"><b>{fmt(r.a, lang)}</b><em><i className="iv-lw">{c.left} </i>{fmt(r.a - r.paid, lang)}</em></span>
                  {status(r.st)}
                </div>
                {r.st === 'late' && (
                  <div className="iv-chain">
                    <b>{c.chain} · {r.no}</b>
                    <span className="d">{c.ch[0]}</span>
                    <span className={reminded ? `d ${t < 8400 ? 'ping' : ''}` : 'w'}>{reminded ? c.ch[2] : c.ch[1]}</span>
                    <span className="w">{c.ch[3]}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="iv-kpi">
          <div><span>{c.kpi[0]}</span><b>{money(recv, lang)}</b><em>{open + (sent && !paid ? 1 : 0)} {c.kpiS[0][sent && !paid ? 1 : 0]}</em></div>
          <div className="late"><span>{c.kpi[1]}</span><b>{money(late, lang)}</b><em>{c.kpiS[1]}</em></div>
          <div className="ok"><span>{c.kpi[2]}</span><b>{money(paidDec, lang)}</b><em className={paid ? 'up' : ''}>{paid ? `+${money(AMOUNT, lang)}` : c.kpiS[2]}</em></div>
        </div>

        <div className="iv-ph"><div className="iv-scr">
          <div className={`iv-sb ${screen === 'chat' ? 'wa' : ''}`}><span>{clock}</span><span>▲ ▮▮▮ 74%</span></div>
          <div className={`iv-pane iv-chat ${screen === 'chat' ? 'on' : ''}`}>
            <div className="iv-wh"><i>MS</i><div><b>Mühafizə Sistemləri</b><span>{c.biz}</span></div></div>
            <div className="iv-msgs">
              <span className="iv-day">{c.hist[0]}</span>
              <div className="iv-b in"><div className="iv-doc"><i>PDF</i><div><b>{c.offer[0]}</b><span>{c.offer[1]}</span></div></div>{c.hist[1]}<em>16:10</em></div>
              <div className="iv-b out">{c.hist[2]}<em>16:24 ✓✓</em></div>
              <div className="iv-b in">{c.hist[3]}<em>16:31</em></div>
              <div className="iv-b out">{c.hist[4]}<em>16:40 ✓✓</em></div>
              <span className="iv-day">{c.hist[5]}</span>
              <div className="iv-b in">{c.old[0]}<em>11:02</em></div>
              <div className="iv-b out">{c.old[1]}<em>11:05 ✓✓</em></div>
              <div className="iv-b in iv-lnk" style={{ maxHeight: `${(lnk * 230).toFixed(1)}px`, opacity: lnk, paddingTop: lnk ? undefined : 0, paddingBottom: lnk ? undefined : 0, marginTop: `${((lnk - 1) * 6).toFixed(1)}px` }}>
                <div className={`iv-pv ${t > 5300 && t < 5700 ? 'press' : ''}`}><i> AZN</i><div><b>INV-2026-0187</b><span>{c.preview}</span></div></div>
                {c.msg}<u>app.leaddrivecrm.org/portal/invoice/7Kq2</u><em>14:32</em>
              </div>
            </div>
          </div>
          <div className={`iv-pane iv-inv ${screen === 'inv' ? 'on' : ''}`}>
            <div className="iv-ih"><i>MS</i><b>«Mühafizə Sistemləri» MMC</b></div>
            <div className="iv-it">{c.inv}</div>
            <div className="iv-in">INV-2026-0187 · {c.dueL} 18.12.2026</div>
            <div className="iv-by"><span>{c.buyer}: <b>«Dəmir Usta» MMC</b></span><em>VÖEN 1402****61</em></div>
            <div className="iv-il">{ITEMS.map(([q, p], i) => <div key={i}><span>{c.items[i]} × {q}</span><b>{fmt(q * p, lang)}</b></div>)}</div>
            <div className="iv-il iv-is">{[6000, -300, 1026].map((v, i) => <div key={i}><span>{c.sums[i]}</span><b>{v < 0 ? '−' + fmt(-v, lang) : fmt(v, lang)}</b></div>)}</div>
            {paid ? (
              <div className="iv-done"><b>{c.paidS}</b><span>{c.paidAt}</span><span>{c.paidCard}</span><div><span>{c.rest}</span><b>{money(0, lang)}</b></div></div>
            ) : (
              <><div className="iv-due"><span>{c.total}</span><b>{money(AMOUNT, lang)}</b></div><div className={`iv-pay ${t > 8750 && t < 9050 ? 'press' : ''}`}>{c.pay}</div><div className="iv-note">{c.note}</div></>
            )}
          </div>
          <div className={`iv-pane iv-bank ${screen === 'bank' ? 'on' : ''}`}>
            <div className="iv-bh"><b>{c.bank}</b><span>{c.bankS}</span></div>
            <div className="iv-bm"><span>«Mühafizə Sistemləri» MMC</span><b>{money(AMOUNT, lang)}</b><span>INV-2026-0187</span></div>
            <div className="iv-f"><label>{c.cardL}</label><div className={digits > 0 && digits < 16 ? 'act' : ''}>{masked || ' '}</div></div>
            <div className="iv-f2">
              <div className="iv-f"><label>{c.exp}</label><div>{t >= 11300 ? '08/28' : ' '}</div></div>
              <div className="iv-f"><label>CVV</label><div>{t >= 11700 ? '•••' : ' '}</div></div>
            </div>
            <div className="iv-f iv-fh"><label>{c.cardH}</label><div>{t >= 11500 ? 'RAUF HƏSƏNOV' : ' '}</div></div>
            <div className={`iv-bp ${t > 11850 && t < 12100 ? 'press' : ''}`}>{processing ? c.wait : `${c.payB} ${money(AMOUNT, lang)}`}</div>
            <div className="iv-sec">{c.secure}</div>
            <div className={`iv-ok ${success ? 'on' : ''}`}><i>✓</i><b>{c.ok}</b><span>{c.okS}</span></div>
          </div>
        </div></div>
      </div>
      <SceneFoot lang={lang} steps={c.steps} step={step} stopped={stopped} toggle={toggle} />
    </div>
  );
}
