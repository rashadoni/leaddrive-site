'use client';

import type { CSSProperties, ReactNode } from 'react';
import type { Lang } from '@/lib/product-map';
import { SceneFoot } from './SceneFoot';
import { ease, span, useSceneClock } from './useSceneClock';

/**
 * Procurement (LeadProcure), live: the buyer's window next to the supplier's cabinet on a phone.
 * A request is approved by two different people, the amount picks the method by policy and the buyer announces
 * it as an open reverse auction. The supplier bids by unit price; both sides see the same anonymous best price
 * and the next allowed maximum. A bid in the last two minutes moves the deadline to now + 120 s (the rival's
 * bid is earlier than that on purpose: it must not extend anything). After the
 * deadline the buyer finalizes the auction, the amounts open, the winner is awarded, and the purchase goes
 * contract → order → goods receipt → invoice matched three ways → paid.
 * Labels are the product's own (apps/web/src/i18n.tsx of LeadProcure); data is made up.
 * The clock card is the scene's wall clock, not a product element: the product shows the deadline as a time,
 * so the countdown lives outside both windows on purpose.
 */

const START = 96000, STEP = 960, QTY = 40, WON = 91200;
const ME = '«Ofis Texnika» MMC', BUYER = '«Kaspi Tikinti» MMC', HOTEL = '«Sahil Otel» MMC', SHOP = '«Nur Mebel» MMC';
const BIDDERS = [ME, '«Nur Kompüter» MMC', '«Xəzər Servis» MMC'];
const AMOUNTS = [WON, 92160, 94080];

// The loop, ms: the moment each thing happens. A press is drawn for 220 ms before its moment.
const TOTAL = 30000;
const STILL = 19600;
const WRAP = 29450;
const LAND = 350; // a trip from one surface to the other
const APPROVE = 1300, DLG = 2600, PICK = 3300, ANNOUNCE = 4100, P2 = 5000, PHEV = 5500;
const TYPE1 = 6400, BID1 = 8000, UNDER = 9300, P3 = 10400, TYPE2 = 11700, BID2 = 13350, P4 = 15800;
const FIN = 16800, AWARD = 18500, P5 = 20600;
const ISSUE = 21600, SHIP = 22700, DELIVER = 23800, ACCEPT = 24900, INVOICE = 26000, PAID = 27700;

const T = {
  az: {
    label: 'Canlı nümunə: sifarişçinin pəncərəsi və təchizatçının kabineti — təsdiq zənciri, revers-auksion, qalib, müqavilədən ödənişə qədər',
    nav: ['İdarə paneli', 'Sifarişlər', 'Tenderlər', 'Müqavilələr', 'Qaimələr', 'Kataloqlar', 'Büdcələr', 'Analitika'],
    st: { sub: 'Göndərilib', appr: 'Təsdiqlənib', open: 'Təkliflər qəbul olunur', closed: 'Qəbul bağlanıb', evalu: 'Qiymətləndirmə', awarded: 'Qalib seçilib', draft: 'Qaralama', issued: 'Sifariş verilib', shipped: 'Göndərilib', delivered: 'Çatdırılıb', accepted: 'Qəbul edilib', matched: 'Qaimə uyğun gəlir', paid: 'Ödənilib', active: 'Aktiv' },
    policy: 'Metod siyasəti', lot: 'Noutbuklar · 40 ədəd', item: 'Noutbuk 15,6″', chain: 'Təsdiq zənciri', roles: ['Təsdiqləyən', 'Maliyyəçi'], approve: 'Təsdiqlə', chainNote: 'Öz sifarişini təsdiqləmək olmaz; çoxaddımlı zəncirdə hər addımı başqa şəxs bağlayır.',
    will: 'Bu məbləğ ilə: Açıq tender', bands: [['Birbaşa sifariş', '0 — 5 000'], ['Qapalı tender (RFQ)', '5 000 — 50 000'], ['Açıq tender', '50 000 — ∞']], announce: 'Elan et', pick: 'Hansı prosedurla elan edilsin?',
    opts: [['Açıq tender', 'Eyni möhürlü qiymətlər, bütün təchizatçılara açıq. Siyasət bu məbləğ üçün bunu seçib.'], ['Auksion — dəvətlə', 'Qiymət canlı aşağı düşür, dəvət üzrə.'], ['Açıq auksion', 'Qiymət canlı aşağı düşür, bütün təchizatçılara açıq.']],
    cols: ['Başlıq', 'Məbləğ', 'Status'], reqs: ['Ofis mebeli', 'Dəftərxana ləvazimatı'], auc: 'Auksion', tiles: ['Başlanğıc', 'Addım', 'Ən yaxşı qiymət', 'Növbəti maks.', 'İştirakçılar', 'Uzadılmalar', 'Mənim təklifim'], deadline: 'Son tarix',
    lots: 'Mövqelər · Lotlar', awardH: 'Qalib seç · Lotlar', award: 'Qalib seç', winner: 'Qalib', contract: 'Müqavilə yarat', finalize: 'Yekunlaşdır',
    bidsH: 'Təkliflər', sealed: 'Qiymət canlı gedir — ən yaxşısı yuxarıdadır; kimin olduğu açılışda bilinir.', bidCols: ['Təchizatçı', 'Status', 'Məbləğ'], inPlay: 'Təklif verir',
    menu: 'Menyu', market: 'Açıq tenderlər', tenders: ['Ofis mebeli', 'Printer kartricləri', 'Server avadanlığı', 'Təmizlik xidməti', 'İş geyimləri'], rfq: 'RFQ',
    form: 'Mövqelər', place: 'Təklif ver', unit: 'Vahid qiymət (AZN)', total: 'Məbləğ', days: 'Çatdırılma müddəti (gün)', pcs: 'ədəd', got: 'Təklif qəbul edildi', ext: 'Auksionun müddəti uzadıldı', won: 'Bu tenderin qalibisiniz', wonHint: 'Sifarişçidən müqavilə və sifariş gözləyin.',
    qna: 'Sual-cavab', q: 'Zəmanət müddəti nə qədərdir?', a: 'Ən azı 24 ay.', ordersH: 'Satınalma sifarişləri', path: ['Sorğu', 'Təsdiq', 'Auksion', 'Qalib'], stamps: ['Müqavilə', 'Sifariş', 'Mal qəbulu', 'Qaimə', 'Ödəniş'],
    issue: 'Sifarişi ver', receive: 'Mal qəbulu', pay: 'Ödə', invoice: 'Qaimə', ship: 'Göndər', deliv: 'Çatdırıldı',
    myOrders: 'İşdə olan sifarişlər', match: 'Üçtərəfli uyğunlaşdırma', mrows: [['Qaimə qiyməti', 'Sifariş qiyməti'], ['Qaimə miqdarı', 'Qəbul edilmiş miqdar']], due: 'Ödəniş müddəti',
    month: 'dekabr', left: (s: string) => `Son tarixə ${s} qalır`, over: 'Son tarix keçdi', baku: 'Bakı vaxtı', steps: ['Təsdiq', 'Auksion', 'Uzadılma', 'Qalib', 'Ödəniş'],
  },
  ru: {
    label: 'Живой пример: окно заказчика и кабинет поставщика — цепочка согласования, реверс-аукцион, победитель, от контракта до оплаты',
    nav: ['Рабочий стол', 'Заявки', 'Тендеры', 'Контракты', 'Счета', 'Каталоги', 'Бюджеты', 'Аналитика'],
    st: { sub: 'Подано', appr: 'Утверждено', open: 'Идёт приём ставок', closed: 'Приём закрыт', evalu: 'Оценка ставок', awarded: 'Победитель выбран', draft: 'Черновик', issued: 'Заказ выпущен', shipped: 'Отгружен', delivered: 'Доставлен', accepted: 'Принят', matched: 'Счёт сошёлся', paid: 'Оплачено', active: 'Активен' },
    policy: 'Политика метода закупки', lot: 'Ноутбуки · 40 шт.', item: 'Ноутбук 15,6″', chain: 'Цепочка согласования', roles: ['Согласующий', 'Финансист'], approve: 'Утвердить', chainNote: 'Утвердить свою заявку нельзя; в многошаговой цепочке каждый шаг закрывает другой человек.',
    will: 'С этой суммой: Открытый тендер', bands: [['Прямой заказ', '0 — 5 000'], ['Закрытый тендер (RFQ)', '5 000 — 50 000'], ['Открытый тендер', '50 000 — ∞']], announce: 'Объявить', pick: 'Какой процедурой объявить?',
    opts: [['Открытый тендер', 'Те же запечатанные цены, открыто всем поставщикам. Политика выбрала её для этой суммы.'], ['Аукцион по приглашениям', 'Цена снижается вживую, по приглашению.'], ['Открытый аукцион', 'Цена снижается вживую, открыто всем поставщикам.']],
    cols: ['Название', 'Сумма', 'Статус'], reqs: ['Офисная мебель', 'Канцелярские товары'], auc: 'Аукцион', tiles: ['Старт', 'Шаг', 'Лучшая цена', 'След. максимум', 'Участники', 'Продления', 'Моя ставка'], deadline: 'Дедлайн',
    lots: 'Позиции · Лоты', awardH: 'Выбрать победителя · Лоты', award: 'Выбрать победителя', winner: 'Победитель', contract: 'Создать контракт', finalize: 'Завершить торги',
    bidsH: 'Ставки', sealed: 'Цена идёт живым торгом — лучшая выше; чья она, станет видно при вскрытии.', bidCols: ['Поставщик', 'Статус', 'Сумма'], inPlay: 'Торгуется',
    menu: 'Меню', market: 'Открытые тендеры', tenders: ['Офисная мебель', 'Картриджи для принтеров', 'Серверное оборудование', 'Услуги уборки', 'Рабочая одежда'], rfq: 'RFQ',
    form: 'Позиции', place: 'Сделать ставку', unit: 'Цена за ед. (AZN)', total: 'Сумма', days: 'Срок поставки (дней)', pcs: 'шт.', got: 'Предложение принято', ext: 'Срок аукциона продлён', won: 'Вы победили в этом тендере', wonHint: 'Ожидайте контракт и заказ от заказчика.',
    qna: 'Вопросы и ответы', q: 'Какой срок гарантии?', a: 'Не менее 24 месяцев.', ordersH: 'Заказы', path: ['Заявка', 'Согласование', 'Аукцион', 'Победитель'], stamps: ['Контракт', 'Заказ', 'Приёмка', 'Счёт', 'Оплата'],
    issue: 'Выпустить', receive: 'Приёмка', pay: 'Оплатить', invoice: 'Счёт', ship: 'Отгрузить', deliv: 'Доставлено', myOrders: 'Заказы в работе', match: 'Трёхсторонняя сверка', mrows: [['Цена в счёте', 'Цена в заказе'], ['Количество в счёте', 'Принятое количество']], due: 'Срок оплаты',
    month: 'декабря', left: (s: string) => `До дедлайна ${s}`, over: 'Дедлайн прошёл', baku: 'Время в Баку', steps: ['Заявка', 'Аукцион', 'Продление', 'Победитель', 'Оплата'],
  },
  en: {
    label: 'Live sample: the buyer’s window and the supplier’s cabinet — approval chain, reverse auction, winner, from contract to payment',
    nav: ['Dashboard', 'Requests', 'Tenders', 'Contracts', 'Invoices', 'Catalogs', 'Budgets', 'Analytics'],
    st: { sub: 'Submitted', appr: 'Approved', open: 'Accepting bids', closed: 'Closed', evalu: 'Evaluation', awarded: 'Winner selected', draft: 'Draft', issued: 'Order issued', shipped: 'Shipped', delivered: 'Delivered', accepted: 'Accepted', matched: 'Invoice matched', paid: 'Paid', active: 'Active' },
    policy: 'Method policy', lot: 'Laptops · 40 pcs', item: 'Laptop 15.6″', chain: 'Approval chain', roles: ['Approver', 'Finance controller'], approve: 'Approve', chainNote: 'You can’t approve your own request; in a multi-step chain each step is cleared by a different person.',
    will: 'With this amount: Open tender', bands: [['Direct order', '0 — 5,000'], ['Sealed tender (RFQ)', '5,000 — 50,000'], ['Open tender', '50,000 — ∞']], announce: 'Announce', pick: 'Announce under which procedure?',
    opts: [['Open tender', 'The same sealed prices, open to every supplier. The policy picked this one for this amount.'], ['Auction by invitation', 'The price falls live, by invitation.'], ['Open auction', 'The price falls live, open to every supplier.']],
    cols: ['Title', 'Total', 'Status'], reqs: ['Office furniture', 'Stationery'], auc: 'Auction', tiles: ['Start', 'Step', 'Best price', 'Next max', 'Bidders', 'Extensions', 'My bid'], deadline: 'Deadline',
    lots: 'Items · Lots', awardH: 'Award winner · Lots', award: 'Award winner', winner: 'Winner', contract: 'Create contract', finalize: 'Finalize',
    bidsH: 'Bids', sealed: 'The price is bid live — the best is above; whose it is shows at the opening.', bidCols: ['Supplier', 'Status', 'Total'], inPlay: 'Bidding',
    menu: 'Menu', market: 'Open tenders', tenders: ['Office furniture', 'Printer cartridges', 'Server equipment', 'Cleaning services', 'Workwear'], rfq: 'RFQ', form: 'Items', place: 'Place bid', unit: 'Unit price (AZN)', total: 'Total', days: 'Delivery (days)', pcs: 'pcs',
    got: 'Submission received', ext: 'Auction extended', won: 'You won this tender', wonHint: 'Expect a contract and order from the buyer.', qna: 'Q&A', q: 'What is the warranty period?', a: 'At least 24 months.',
    ordersH: 'Orders', path: ['Request', 'Approval', 'Auction', 'Winner'], stamps: ['Contract', 'Order', 'Receipt', 'Invoice', 'Payment'], issue: 'Issue', receive: 'Receive', pay: 'Pay', invoice: 'Invoice', ship: 'Ship', deliv: 'Delivered',
    myOrders: 'Orders in progress', match: 'Three-way match', mrows: [['Invoice price', 'Order price'], ['Invoice quantity', 'Received quantity']], due: 'Due date', month: 'December', left: (s: string) => `${s} to the deadline`, over: 'Deadline passed', baku: 'Baku time',
    steps: ['Approval', 'Auction', 'Extension', 'Winner', 'Payment'],
  },
} as const;

const ICON = {
  zap: 'M13 2 3 14h9l-1 8 10-12h-9l1-8z',
  lock: 'M5 11h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM7 11V7a5 5 0 0 1 10 0v4',
  trophy: 'M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.7V17c0 .6-.5 1-1 1.2-1.1.5-2 2-2 3.8M14 14.7V17c0 .6.5 1 1 1.2 1.1.5 2 2 2 3.8M18 2H6v7a6 6 0 0 0 12 0V2z',
  timer: 'M10 2h4M12 14l3-3M12 6a8 8 0 1 0 0 16 8 8 0 0 0 0-16z',
  check: 'M20 6 9 17l-5-5',
  globe: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z',
  box: 'M21 8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7zM3.3 7 12 12l8.7-5M12 22V12',
  card: 'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM2 10h20',
  file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h8',
  inbox: 'M22 12h-6l-2 3h-4l-2-3H2M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z',
  menu: 'M3 6h18M3 12h18M3 18h18',
  cal: 'M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM16 2v4M8 2v4M3 10h18',
  go: 'M5 12h14M13 6l6 6-6 6',
} as const;
const Ic = ({ n, s = 12 }: { n: keyof typeof ICON; s?: number }) => (
  <svg className="td-ic" viewBox="0 0 24 24" width={s} height={s} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICON[n]} /></svg>
);
const Star = () => <svg className="td-ic" viewBox="0 0 24 24" width="11" height="11" fill="#fbbf24" aria-hidden="true"><path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2L5.8 21 7 14.2 2 9.3l6.9-1z" /></svg>;

const fm = (v: number, lang: Lang) => {
  const [i, d] = v.toFixed(2).split('.');
  return i.replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'en' ? ',' : ' ') + (lang === 'en' ? '.' : ',') + d;
};
const two = (n: number) => String(n).padStart(2, '0');
type Po = 'draft' | 'issued' | 'shipped' | 'delivered' | 'accepted';

export function TenderScene({ lang }: { lang: Lang; variant?: string }) {
  const { ref, t, stopped, toggle, bind } = useSceneClock(TOTAL, STILL);
  const c = T[lang];
  const u = t >= WRAP ? 0 : t; // the last half second already shows the first frame, so the loop closes without a jump
  const m = (v: number) => fm(v, lang);
  const azn = (v: number) => <>{m(v)}<i> AZN</i></>;
  const d = (s: string) => (lang === 'en' ? s.replace(/\./g, '/') : s);
  const pr = (at: number) => (u > at - 220 && u < at ? ' press' : '');
  const hot = (at: number, len = 1300) => (u >= at && u < at + len ? ' hot' : '');
  const badge = (k: 'prog' | 'good' | 'mute', txt: ReactNode) => <span className={`td-bd ${k}`}>{txt}</span>;
  const proc = (k: 0 | 1) => <span className="td-chip"><Ic n={k ? 'lock' : 'zap'} s={11} />{k ? c.rfq : c.auc}</span>;

  // ── Request ──
  const approved = u >= APPROVE;
  const announced = u >= ANNOUNCE;
  const dlg = u >= DLG && !announced;
  const sel = u >= PICK ? 2 : 0;

  // ── Auction: the supplier's phone knows first, the buyer's window a moment later ──
  const evSt = u < P4 ? 'open' : u < FIN ? 'closed' : u < AWARD ? 'evalu' : 'awarded';
  const bestP = u < BID1 ? 94080 : u < UNDER ? 93120 : u < BID2 ? 92160 : WON;
  const bestW = u < BID1 + LAND ? 94080 : u < UNDER ? 93120 : u < BID2 + LAND ? 92160 : WON;
  const mine = u < BID1 ? START : u < BID2 ? 93120 : WON;
  const extP = u >= BID2, extW = u >= BID2 + LAND;
  const typing = (a: number, s: string) => s.slice(0, Math.max(1, Math.ceil(span(u, a, a + 1000) * 4)));
  const price = u < TYPE1 ? '2400' : u < TYPE2 ? typing(TYPE1, '2328') : typing(TYPE2, '2280');
  const picked = (u >= TYPE1 - 400 && u < TYPE1) || (u >= TYPE2 - 400 && u < TYPE2);
  const caret = ((u >= TYPE1 && u < TYPE1 + 1300) || (u >= TYPE2 && u < TYPE2 + 1300)) && Math.floor(u / 320) % 2 === 0;
  const opened = u >= FIN, awarded = u >= AWARD;
  const bump = hot(BID1 + LAND) + hot(UNDER) + hot(BID2 + LAND), bumpP = hot(BID1) + hot(UNDER) + hot(BID2);

  // ── Contract → payment ──
  const po = (buyer: number, supplier: number): Po => (u < ISSUE + buyer ? 'draft' : u < SHIP + supplier ? 'issued' : u < DELIVER + supplier ? 'shipped' : u < ACCEPT + buyer ? 'delivered' : 'accepted');
  const poW = po(0, LAND), poP = po(LAND, 0);
  const paid = u >= PAID;
  const reached = [true, approved, u >= P4, awarded, u >= P5, u >= ISSUE, u >= ACCEPT, u >= INVOICE + LAND, paid];
  const refs = ['CTR-0012', 'PO-0031', `${QTY} / ${QTY}`, 'INV-0044', m(WON)];

  const pane = u < P2 ? 'req' : u < P5 ? 'ev' : u < INVOICE + LAND ? 'ord' : 'inv';
  const ph = u < PHEV ? 'mkt' : u < P5 + 400 ? 'ev' : u < INVOICE ? 'ord' : 'inv';
  const navOn = { req: 1, ev: 2, ord: 3, inv: 4 }[pane];
  const step = u < P2 ? 0 : u < P3 ? 1 : u < P4 ? 2 : u < P5 ? 3 : 4;

  // The wall clock: the day and time the frame shows, and what is left to the deadline.
  const sec = (base: number, from: number) => base + Math.floor((u - from) / 1000);
  const now = u < P2 ? [5, 10, 12, -1] : u < P3 ? [5, 14, 21, sec(7, P2)] : u < P4 ? [5, 14, 28, sec(41, P3)] : u < P5 ? [5, 14, 30, sec(43, P4)]
    : u < ISSUE ? [8, 10, 5, -1] : u < SHIP ? [8, 11, 20, -1] : u < DELIVER ? [11, 9, 40, -1] : u < ACCEPT ? [12, 15, 10, -1] : u < INVOICE ? [12, 16, 30, -1] : paid ? [15, 12, 20, -1] : [13, 11, 0, -1];
  const remain = u < P2 || u >= P4 ? -1 : u < P3 ? 533 - Math.floor((u - P2) / 1000) : (extP ? 122 : 79) - Math.floor((u - P3) / 1000);
  const clockNote = remain >= 0 ? c.left(`${two(Math.floor(remain / 60))}:${two(remain % 60)}`) : u >= P4 && u < P5 ? c.over : c.baku;
  const hhmm = `${two(now[1])}:${two(now[2])}`;

  // What travels between the two surfaces: [start, class, content].
  const flyers: [number, string, ReactNode][] = [
    [ANNOUNCE, 'ann', <><Ic n="zap" /> {c.opts[2][0]}</>], [BID1, 'bid', <><Ic n="zap" /> {m(93120)}</>], [BID2, 'bid', <><Ic n="zap" /> {m(WON)}</>],
    [AWARD, 'won', <><Ic n="trophy" /> {c.winner}</>], [ISSUE, 'ann', <><Ic n="box" /> PO-2026-0031</>], [INVOICE, 'bid', <><Ic n="file" /> INV-2026-0044</>], [PAID, 'won', <><Ic n="card" /> {c.st.paid}</>],
  ];
  const fly = flyers.find(([a]) => u > a && u < a + LAND);
  const flyK = fly ? span(u, fly[0], fly[0] + LAND) : 0;

  const stamps = (
    <div className="td-card td-chain">
      <div className="td-chh"><b>{c.lot}</b><span>{ME} · {m(WON)} AZN</span></div>
      <ol>{c.stamps.map((s, i) => (
        <li key={s} className={reached[i + 4] ? `done${hot([P5, ISSUE, ACCEPT, INVOICE + LAND, PAID][i], 900)}` : reached[i + 3] ? 'next' : ''}>
          <i>{reached[i + 4] ? <Ic n="check" s={13} /> : i + 1}</i><b>{s}</b><span>{refs[i]}</span>
        </li>
      ))}</ol>
    </div>
  );
  const evBadge = badge(evSt === 'awarded' ? 'good' : evSt === 'closed' ? 'mute' : 'prog', c.st[evSt]);
  const row = (no: string, sub: ReactNode, v: number, tail: ReactNode, cls = '') => (
    <div className={`td-doc${cls}`} key={no}><span><b>{no}</b><em>{sub}</em></span><span>{m(v)}</span>{tail}</div>
  );
  const prow = (no: string, sub: string, v: number, tail: ReactNode, cls = '') => (
    <div className={`td-row po${cls}`} key={no}><div><b>{no}</b><b>{m(v)}</b></div><span>{sub}</span><div>{tail}</div></div>
  );

  return (
    <div className="ls" ref={ref} {...bind}>
      <div className="td" role="img" aria-label={c.label}>
        {/* ── The buyer's window ── */}
        <div className="td-win">
          <div className="td-rail">
            <b className="td-brand">Leadprocure</b>
            {c.nav.map((n, i) => <span key={n} className={`td-nv${i === navOn ? ' on' : ''}`}>{n}</span>)}
            <em className="td-who">Kaspi Tikinti MMC<br />Nazrin Ə.</em>
          </div>
          <div className="td-bar"><span><Ic n="menu" s={13} /> {c.menu}</span><b className="td-brand">Leadprocure</b><em>{c.nav[navOn]}</em></div>
          <div className="td-main">
            <div className={`td-pane${pane === 'req' ? ' on' : ''}`}>
              <div className="td-h1"><b>{c.nav[1]}</b><span>Kaspi Tikinti MMC</span></div>
              <div className="td-card td-rq">
                <div className="td-rq1"><span>REQ-2026-0041 · {d('05.12.2026')} · Aysel M.</span>{badge(approved ? 'good' : 'prog', approved ? c.st.appr : c.st.sub)}</div>
                <div className="td-rq2"><b>{c.lot}</b><b>{azn(START)}</b></div>
                <div className="td-sec"><span>{c.chain}</span><em><Ic n="check" s={11} /> {approved ? 2 : 1}/2{approved ? '' : ` · ${c.roles[1]}`}</em></div>
                <div className="td-steps">
                  <div className="done"><i>1</i><b>{c.roles[0]}</b><span>Kamran H.</span><em><Ic n="check" /> 09:48</em></div>
                  <div className={approved ? `done${hot(APPROVE)}` : 'now'}><i>2</i><b>{c.roles[1]}</b><span>Nazrin Ə.</span>{approved ? <em><Ic n="check" /> 10:12</em> : <span className={`td-btn sm${pr(APPROVE)}`}>{c.approve}</span>}</div>
                </div>
                <p className="td-note">{c.chainNote}</p>
                <div className="td-sec"><span>{c.policy}</span></div>
                <div className="td-scale">
                  {c.bands.map(([n, r], i) => <div key={n} className={`b${i}`}><b><Ic n={(['box', 'lock', 'globe'] as const)[i]} s={11} /> {n}</b><span>{r}</span></div>)}
                </div>
                <div className="td-rqa">
                  {announced ? <span className="td-tags">{proc(0)}{badge('prog', c.st.open)}</span> : <em>{c.will}</em>}
                  {!announced && <span className={`td-btn${approved ? '' : ' off'}${pr(DLG)}`}>{c.announce}</span>}
                </div>
              </div>
              <div className="td-card td-list">
                <div className="td-th">{c.cols.map((x) => <span key={x}>{x}</span>)}</div>
                {c.reqs.map((n, i) => (
                  <div className="td-tr" key={n}>
                    <span><b>{n}</b><em>REQ-2026-00{40 - i}</em></span>
                    <span>{m([18400, 420][i])}</span>
                    {badge(i ? 'prog' : 'good', i ? c.st.sub : c.st.appr)}
                  </div>
                ))}
              </div>
              <div className={`td-dlg${dlg ? ' on' : ''}`}>
                <b>{c.pick}</b>
                <span>REQ-2026-0041 · {m(START)} AZN</span>
                {c.opts.map(([n, h], i) => <div key={n} className={i === sel ? 'on' : ''}><i /><p><b><Ic n={i ? 'zap' : 'globe'} s={12} /> {n}</b>{h}</p></div>)}
                <span className={`td-btn${pr(ANNOUNCE)}`}>{c.announce}</span>
              </div>
            </div>

            <div className={`td-pane${pane === 'ev' ? ' on' : ''}`}>
              <div className="td-evh">
                <b>{c.lot}</b>
                {evSt === 'closed' && <span className={`td-btn${pr(FIN)}`}>{c.finalize}</span>}
                {u >= AWARD + 500 && <span className={`td-btn${pr(P5)}`}>{c.contract}</span>}
                <span className="td-tags">{proc(0)}{evBadge}</span>
              </div>
              <div className="td-card td-auc">
                <div className="td-ch"><Ic n="zap" s={13} /> {c.auc} — REVERSE</div>
                <div className="td-tiles">
                  <div><span>{c.tiles[0]}</span><b>{azn(START)}</b></div>
                  <div><span>{c.tiles[1]}</span><b>{azn(STEP)}</b></div>
                  <div className={`best${bump}`}><span>{c.tiles[2]}</span><b>{azn(bestW)}</b></div>
                  <div className={bump}><span>{c.tiles[3]}</span><b>{azn(bestW - STEP)}</b></div>
                  <div><span>{c.tiles[4]}</span><b>3</b></div>
                  <div className={hot(BID2 + LAND, 2200)}><span>{c.tiles[5]}</span><b>{extW ? 1 : 0}</b></div>
                </div>
                <div className={`td-dl${hot(BID2 + LAND, 2200)}`}><Ic n="timer" /> {c.deadline}: <b>{d('05.12.2026')}, 14:30:{extW ? '43' : '00'}</b></div>
              </div>
              <div className="td-card td-lots">
                <div className="td-ch">{opened ? c.awardH : c.lots}</div>
                <div className="td-lot"><b>{c.item}</b><span>{QTY} {c.pcs}</span><span>{m(START / QTY)}</span></div>
                {opened && (awarded
                  ? <div className="td-awd"><span className="td-bd good"><Ic n="trophy" s={11} /> {c.st.awarded}</span><b>{ME}</b></div>
                  : <span className={`td-btn wide${pr(AWARD)}`}><span>{c.award}:</span><span>{ME} · {m(WON)} AZN <Star /></span></span>)}
              </div>
              <div className="td-card td-bids">
                <div className="td-ch">{c.bidsH}</div>
                <p className={`td-seal${opened ? ' off' : ''}`}><Ic n="lock" /> {c.sealed}</p>
                <div className="td-th">{c.bidCols.map((x) => <span key={x}>{x}</span>)}</div>
                {BIDDERS.map((n, i) => (
                  <div key={n} className={`td-tr${awarded && !i ? ' win' : ''}`}>
                    <span><b>{n}</b></span>
                    {awarded && !i ? <span className="td-bd good"><Ic n="trophy" s={10} /> {c.winner}</span> : badge(opened ? 'prog' : 'mute', opened ? c.st.evalu : c.inPlay)}
                    <span>{opened ? m(AMOUNTS[i]) : <Ic n="lock" s={12} />}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className={`td-pane${pane === 'ord' ? ' on' : ''}`}>
              <div className="td-h1"><b>{c.nav[3]}</b><span>Kaspi Tikinti MMC</span></div>
              {stamps}
              <div className="td-card td-docs">
                {row('CTR-2026-0012', ME, WON, badge('good', c.st.active), hot(P5, 900))}
                {row('CTR-2026-0011', SHOP, 18150, badge('good', c.st.active))}
                {row('CTR-2026-0010', BIDDERS[2], 6480, badge('good', c.st.active))}
              </div>
              <div className="td-card td-docs">
                <div className="td-ch">{c.ordersH}</div>
                <div className={`td-doc big${hot(ISSUE, 800)}${hot(SHIP + LAND, 800)}${hot(DELIVER + LAND, 800)}${hot(ACCEPT, 800)}`}>
                  <span><b>PO-2026-0031</b><em>{ME}</em></span><span>{m(WON)}</span>
                  <span className="td-act">{badge(poW === 'accepted' ? 'good' : poW === 'draft' ? 'mute' : 'prog', c.st[poW])}
                    {poW === 'draft' && <span className={`td-btn sm${pr(ISSUE)}`}>{c.issue}</span>}
                    {(poW === 'shipped' || poW === 'delivered') && <span className={`td-btn sm${poW === 'shipped' ? ' off' : ''}${pr(ACCEPT)}`}><Ic n="inbox" s={11} /> {c.receive}</span>}
                  </span>
                </div>
                {row('PO-2026-0030', SHOP, 18150, badge('prog', c.st.shipped))}
                {row('PO-2026-0029', BIDDERS[2], 6480, badge('good', c.st.accepted))}
              </div>
            </div>

            <div className={`td-pane${pane === 'inv' ? ' on' : ''}`}>
              <div className="td-h1"><b>{c.nav[4]}</b><span>Kaspi Tikinti MMC</span></div>
              {stamps}
              <div className="td-card td-docs">
                {row('INV-2026-0044', ME, WON, badge('good', paid ? c.st.paid : c.st.matched), hot(INVOICE + LAND, 900) + hot(PAID, 900))}
                {row('INV-2026-0041', BIDDERS[2], 6480, badge('good', c.st.paid))}
                {row('INV-2026-0038', SHOP, 2940, badge('good', c.st.paid))}
              </div>
              <div className="td-card td-match">
                <div className="td-ch">INV-2026-0044 · {m(WON)} AZN</div>
                <div className="td-mh">{c.match} <i><Ic n="check" s={11} /></i></div>
                {c.mrows.map(([a, b], i) => (
                  <div className="td-mr" key={a}><span><em>{a}</em><b>{i ? QTY : m(WON / QTY)}</b></span><u>≤</u><span><em>{b}</em><b>{i ? QTY : m(WON / QTY)}</b></span><i><Ic n="check" s={11} /></i></div>
                ))}
                <div className="td-payr">
                  <span>{c.due}: {d('27.12.2026')}</span>
                  {paid ? <span className="td-ok"><Ic n="check" /> {c.st.paid} · {d('15.12.2026')}</span> : <span className={`td-btn${pr(PAID)}`}><Ic n="card" /> {c.pay}</span>}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── The scene's wall clock, and on a phone the whole road of the purchase next to it ── */}
        <div className={`td-clock${remain >= 0 && remain <= 120 ? ' soon' : ''}${hot(BID2, 2200)}`}>
          <Ic n={remain >= 0 ? 'timer' : 'cal'} s={18} />
          <div><span>{clockNote}</span><p><b>{now[0]} {c.month}</b><b>{hhmm}{now[3] >= 0 ? `:${two(now[3])}` : ''}</b></p></div>
        </div>
        <ol className="td-path">
          {[...c.path, ...c.stamps].map((s, i) => <li key={s} className={reached[i] ? 'done' : reached[i - 1] ? 'next' : ''}><i>{reached[i] ? <Ic n="check" s={11} /> : i + 1}</i>{s}</li>)}
        </ol>

        {/* ── The supplier's cabinet ── */}
        <div className="td-ph"><div className="td-scr">
          <div className="td-sb"><span>{hhmm}</span><span>5G ▮▮▮ 82%</span></div>
          <div className="td-top"><span><Ic n="menu" s={12} /> {c.menu}</span><b className="td-brand">Leadprocure</b></div>

          <div className={`td-pp${ph === 'mkt' ? ' on' : ''}`}>
            <b className="td-ph1">{c.market}</b>
            <div className={`td-row new${u >= ANNOUNCE + LAND ? ' on' : ''}${pr(PHEV)}${hot(ANNOUNCE + LAND, 700)}`}>
              <b>{c.lot}</b><span>{BUYER}</span><div>{proc(0)}<em>{d('05.12')}, 14:30</em></div>
            </div>
            {c.tenders.map((n, i) => (
              <div className="td-row" key={n}>
                <b>{n}</b><span>{[HOTEL, SHOP, BUYER, HOTEL, BUYER][i]}</span>
                <div>{proc(i === 2 ? 0 : 1)}<em>{d(['09.12', '10.12', '12.12', '15.12', '18.12'][i])}, {['18:00', '12:00', '17:00', '10:00', '16:00'][i]}</em></div>
              </div>
            ))}
          </div>

          <div className={`td-pp${ph === 'ev' ? ' on' : ''}`}>
            <div className="td-peh"><b>{c.lot}</b>{evBadge}</div>
            <div className={`td-card td-won${u >= AWARD + LAND ? ' on' : ''}`}><b><Ic n="trophy" s={13} /> {c.won}</b><span>{c.wonHint}</span></div>
            <div className="td-card td-pauc">
              <div className="td-ch"><Ic n="zap" s={12} /> {c.auc} — REVERSE</div>
              <div className={`best${bumpP}`}><span>{c.tiles[2]}</span><b>{azn(bestP)}</b></div>
              <div className={bumpP}><span>{c.tiles[3]}</span><b>{azn(bestP - STEP)}</b></div>
              <div className={hot(BID1) + hot(BID2)}><span>{c.tiles[6]}</span><b>{azn(mine)}</b></div>
              <div className={hot(BID2, 2200)}><span>{c.deadline}</span><b>14:30:{extP ? '43' : '00'}</b></div>
            </div>
            <div className="td-card td-form">
              <div className="td-ch"><span>{c.form}{u < P4 && ' —'}</span>{u < P4 && <span><Ic n="zap" s={12} /> {c.place}</span>}</div>
              {u < P4 ? (
                <>
                  <label><span>{c.unit}</span><span>× {QTY} {c.pcs}</span></label>
                  <div className={`td-inp${picked || caret ? ' act' : ''}`}><span className={picked ? 'sel' : ''}>{price}</span>{caret && <i />}</div>
                  <div className="td-fi"><span>{c.total}</span><b>{azn(Number(price) * QTY)}</b></div>
                  <span className={`td-btn wide${pr(BID1)}${pr(BID2)}`}><Ic n="zap" /> {c.place}</span>
                  {u >= BID1 && <p className={`td-msg${hot(BID1)}${hot(BID2, 2200)}`}><Ic n="check" /> {c.got} · {m(mine)} AZN{extP && <b><Ic n="timer" /> {c.ext}</b>}</p>}
                </>
              ) : (
                <>
                  <div className="td-fi"><span>{c.item}</span><b>{QTY} {c.pcs}</b></div>
                  <div className="td-fi"><span>{c.unit}</span><b>{m(WON / QTY)}</b></div>
                  <div className="td-fi"><span>{c.days}</span><b>7</b></div>
                  <div className="td-fi"><span>{c.total}</span><b>{azn(WON)}</b></div>
                </>
              )}
            </div>
            <div className="td-card td-qna"><div className="td-ch">{c.qna}</div><b>{c.q}</b><span>{c.a}</span></div>
          </div>

          <div className={`td-pp${ph === 'ord' ? ' on' : ''}`}>
            <b className="td-ph1">{c.myOrders}</b>
            {prow('PO-2026-0031', BUYER, WON, <>
              {badge(poP === 'accepted' ? 'good' : 'prog', c.st[poP === 'draft' ? 'issued' : poP])}
              {poP === 'issued' && <span className={`td-btn sm${pr(SHIP)}`}><Ic n="go" s={11} /> {c.ship}</span>}
              {poP === 'shipped' && <span className={`td-btn sm${pr(DELIVER)}`}><Ic n="go" s={11} /> {c.deliv}</span>}
              {poP === 'accepted' && <span className={`td-btn sm${pr(INVOICE)}`}><Ic n="file" s={11} /> {c.invoice}</span>}
            </>, ` new${poP === 'draft' ? '' : ' on'}${hot(ISSUE + LAND, 800)}${hot(SHIP, 800)}${hot(DELIVER, 800)}${hot(ACCEPT + LAND, 800)}`)}
            {prow('PO-2026-0027', HOTEL, 12600, <>{badge('prog', c.st.delivered)}</>)}
            {prow('PO-2026-0024', SHOP, 4350, <>{badge('prog', c.st.shipped)}<span className="td-btn sm ghost"><Ic n="go" s={11} /> {c.deliv}</span></>)}
            {prow('PO-2026-0019', BUYER, 28900, <>{badge('good', c.st.accepted)}<span className="td-btn sm ghost"><Ic n="file" s={11} /> {c.invoice}</span></>)}
            {prow('PO-2026-0015', HOTEL, 7820, <>{badge('prog', c.st.delivered)}</>)}
            {prow('PO-2026-0011', SHOP, 3260, <>{badge('prog', c.st.issued)}</>)}
          </div>

          <div className={`td-pp${ph === 'inv' ? ' on' : ''}`}>
            <b className="td-ph1">{c.nav[4]}</b>
            {prow('INV-2026-0044', BUYER, WON, badge('good', u >= PAID + LAND ? c.st.paid : c.st.matched), hot(INVOICE, 900) + hot(PAID + LAND, 1200))}
            {prow('INV-2026-0039', HOTEL, 12600, badge('good', c.st.matched))}
            {prow('INV-2026-0035', SHOP, 3180, badge('good', c.st.paid))}
            {prow('INV-2026-0031', BUYER, 15400, badge('good', c.st.paid))}
            {prow('INV-2026-0028', HOTEL, 9950, badge('good', c.st.paid))}
            {prow('INV-2026-0024', SHOP, 2740, badge('good', c.st.paid))}
          </div>
        </div></div>

        {fly && <span className={`td-fly ${fly[1]}`} style={{ '--k': ease(flyK).toFixed(3), opacity: Math.min(1, flyK * 6, (1 - flyK) * 5) } as CSSProperties}>{fly[2]}</span>}
      </div>
      <SceneFoot lang={lang} steps={c.steps} step={step} stopped={stopped} toggle={toggle} />
    </div>
  );
}
