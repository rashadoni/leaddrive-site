'use client';

import type { CSSProperties } from 'react';
import type { Lang } from '@/lib/product-map';
import { SceneFoot } from './SceneFoot';
import { ease, span, useSceneClock } from './useSceneClock';

/**
 * Purchasing for a deal, live. Two surfaces: the deal's «Təchizat» tab (top window) and the purchasing
 * page on top of it (bottom card), which changes: the list of purchase requests, the request with its
 * supplier quotes side by side, then the order to the supplier.
 * Sales asks for the purchase from the deal's lines -> PR-0004 lands in purchasing. The quotes are compared,
 * the cheapest price of every line is green, an order is made from the best quote. PO-0007 is approved in
 * two steps (the amount decides who), goes to the supplier as a PDF by e-mail, is on the way, and then the
 * supplier is late. After every step the deal tab shows where each line stands, and from the approval on
 * its cost and margin. Every label is the product's own; class prefix `su-`.
 */

type St = { stage: number; req: number; ord: number; dated: boolean; costed: boolean; late: boolean };

const QTY = 20;
const SALE = [620, 420, 200];
const PLAN = [440, 290, 140];
/** Unit prices the three suppliers quoted, per line. */
const QUOTES = [[430, 285, 130], [445, 279, 141], [462, 298, 128]];
const DAYS = [14, 21, 10];
const SUPPLIERS = ['Nur Mebel', 'Çinar Taxta', 'Bulud Mebel'];
const REVENUE = SALE.reduce((s, v) => s + v * QTY, 0);
const PLANNED = PLAN.reduce((s, v) => s + v * QTY, 0);
const COST = QUOTES[0].reduce((s, v) => s + v * QTY, 0);

const MON = { az: { n: 'noy', d: 'dek' }, ru: { n: 'нояб.', d: 'дек.' }, en: { n: 'Nov', d: 'Dec' } } as const;
const day = (d: string, m: 'n' | 'd', lang: Lang) => (lang === 'en' ? `${MON.en[m]} ${d}, 2026` : `${d} ${MON[lang][m]} 2026`);
const money = (v: number, lang: Lang, cur = false) => {
  const s = Math.round(v).toString().replace(/\B(?=(\d{3})+$)/g, lang === 'en' ? ',' : ' ');
  return s + (lang === 'en' ? '.00' : ',00') + (cur ? ' AZN' : '');
};
const pct = (v: number, lang: Lang) => `${(Math.round(v * 1000) / 10).toString().replace('.', lang === 'en' ? '.' : ',')}%`;

const T = {
  az: {
    deal: 'Sahil Otel — mebel dəsti', inv: 'Hesab-fakturalar', tab: 'Təchizat',
    ready: (r: number, n: number) => `Hazırdır ${r} / ${n}`, next: (d: string) => `${d} tarixinə gözlənilir`,
    late: 'Gecikir', request: 'Satınalma istə', revenue: 'Gəlir', cost: 'Maya dəyəri', margin: 'Marja',
    plan: 'Plan', planCost: 'Planlaşdırılan maya dəyəri', planMargin: 'Planlaşdırılan marja',
    cols: ['Sövdələşmə mövqeyi', 'Miqdar', 'Təchizat', 'Gözlənilir', 'Plan', 'Maya dəyəri'],
    stages: ['İstənilməyib', 'İstənilib', 'Təkliflər toplanır', 'Sifariş təsdiqdədir', 'Sifariş təsdiqlənib', 'Təchizatçıdan sifariş edilib', 'İstehsaldadır', 'Yoldadır'],
    nothing: 'Bu sövdələşmə üzrə hələ heç nə istənilməyib.', reqs: 'Sorğular', ords: 'Təchizatçı sifarişləri',
    rs: ['', 'Təchizata göndərilib', 'Təchizatda', 'Sifariş edilib'],
    os: ['', 'Təsdiq gözləyir', 'Təsdiqlənib', 'Təchizatçıya göndərilib', 'Yoldadır'],
    items: ['Çarpayı 160×200', 'Şkaf, 2 qapılı', 'Yazı masası'], unit: 'əd',
    lTitle: 'Satınalma sorğuları', lSub: 'Satışın müştəri sifarişi üçün təchizatdan almağı xahiş etdikləri.', lNew: 'Yeni sorğu',
    lTabs: ['Açıq', 'Qaralama', 'Sifariş edilib', 'Bağlanıb', 'Hamısı'],
    lCols: ['№', 'Nə almaq', 'Sövdələşmə', 'Status', 'Lazım olan tarix'],
    lines: (n: number) => `${n} mövqe`,
    rTitle: 'Otaq mebeli, 20 dəst',
    others: [['Ofis kresloları', 'Kaspi Tikinti — ofis'], ['Mətbəx avadanlığı', 'Günəş Kafe — açılış'], ['Reklam lövhəsi', 'Səma Market — filial']],
    dealLbl: 'Sövdələşmə', needed: 'Lazım olan tarix', close: 'Bağla',
    quotes: 'Təchizatçı təklifləri', addQuote: 'Təklif əlavə et', item: 'Mövqe', qty: 'Miqdar',
    days: (n: number) => `${n} gün`, quoteTotal: 'Təklifin məbləği', makeOrder: 'Sifariş et', chosen: 'Seçilib',
    expected: 'Gözlənilir', total: 'Cəmi', price: 'Qiymət', amount: 'Məbləğ', received: 'Qəbul edilib',
    approve: 'Təsdiqlə', reject: 'Rədd et', send: 'Təchizatçıya göndərildi', transit: 'Yoldadır', receive: 'Malı qəbul et', move: 'Müddəti dəyiş',
    approvals: 'Təsdiq', hint: 'Kimin təsdiqləyəcəyi sifarişin məbləğindən asılıdır («Təchizat → Təsdiq limitləri»).',
    roles: ['Rəhbər', 'Maliyyə'], waiting: 'Gözləyir', approved: 'Təsdiqlənib', history: 'Tarixçə',
    evCreated: 'Yaradıldı', evStatus: 'Status', evStep: (n: number) => `Təsdiq addımı ${n} — təsdiqlədi`, evMail: 'Təchizatçıya e-poçtla göndərildi', evLate: 'Təchizatçı gecikir',
    sendTitle: 'Təchizatçıya göndər', mailPdf: 'Sifarişin PDF-ini təchizatçıya e-poçtla göndər', pdfLang: 'PDF-in dili', langName: 'Azərbaycan',
    cancel: 'Ləğv et', pdfTitle: 'SATINALMA SİFARİŞİ', mailed: 'Məktub göndərildi',
    nTitle: 'PO-0007 sifarişi gecikir', nMsg: (d: string) => `Nur Mebel, müddət ${d} idi`,
    steps: ['Sorğu', 'Təkliflər', 'Təsdiq', 'Göndəriş', 'Çatdırılma'],
    label: 'Sövdələşmə üçün satınalma: sövdələşmədən sorğu, təchizatçı təkliflərinin müqayisəsi, sifarişin təsdiqi və göndərilməsi, sövdələşmənin maya dəyəri və marjası',
  },
  ru: {
    deal: 'Sahil Otel — мебель', inv: 'Счета', tab: 'Закупки',
    ready: (r: number, n: number) => `Готово ${r} из ${n}`, next: (d: string) => `Ожидается к ${d}`,
    late: 'Опаздывает', request: 'Запросить закупку', revenue: 'Выручка', cost: 'Себестоимость', margin: 'Маржа',
    plan: 'План', planCost: 'Плановая себестоимость', planMargin: 'Плановая маржа',
    cols: ['Позиция сделки', 'Кол-во', 'Закупка', 'Ожидается', 'План', 'Себестоимость'],
    stages: ['Не запрошено', 'Запрошено', 'Собираем предложения', 'Заказ на согласовании', 'Заказ согласован', 'Заказано у поставщика', 'В производстве', 'В пути'],
    nothing: 'По этой сделке ещё ничего не запрашивали.', reqs: 'Заявки', ords: 'Заказы поставщикам',
    rs: ['', 'Отправлена в закупки', 'В работе у закупок', 'Заказано'],
    os: ['', 'На согласовании', 'Согласован', 'Отправлен поставщику', 'В пути'],
    items: ['Кровать 160×200', 'Шкаф 2-дверный', 'Письменный стол'], unit: 'шт',
    lTitle: 'Заявки на закупку', lSub: 'Что продажи попросили закупить под заказ клиента.', lNew: 'Новая заявка',
    lTabs: ['Открытые', 'Черновик', 'Заказано', 'Закрыта', 'Все'],
    lCols: ['№', 'Что купить', 'Сделка', 'Статус', 'Нужно к'],
    lines: (n: number) => `${n} ${n === 1 ? 'позиция' : n < 5 ? 'позиции' : 'позиций'}`,
    rTitle: 'Мебель для номеров',
    others: [['Офисные кресла', 'Kaspi Tikinti — офис'], ['Кухонное оборудование', 'Günəş Kafe — кухня'], ['Рекламная вывеска', 'Səma Market — филиал']],
    dealLbl: 'Сделка', needed: 'Нужно к', close: 'Закрыть',
    quotes: 'Предложения поставщиков', addQuote: 'Добавить предложение', item: 'Позиция', qty: 'Кол-во',
    days: (n: number) => `${n} ${n % 10 === 1 && n !== 11 ? 'день' : 'дней'}`, quoteTotal: 'Сумма предложения', makeOrder: 'Сделать заказ', chosen: 'Выбрано',
    expected: 'Ожидается', total: 'Итого', price: 'Цена', amount: 'Сумма', received: 'Принято',
    approve: 'Согласовать', reject: 'Отклонить', send: 'Отправлен поставщику', transit: 'В пути', receive: 'Принять товар', move: 'Изменить срок',
    approvals: 'Согласование', hint: 'Кто согласует, зависит от суммы заказа («Закупки → Лимиты согласования»).',
    roles: ['Руководитель', 'Финансы'], waiting: 'Ждёт', approved: 'Согласовано', history: 'История',
    evCreated: 'Создан', evStatus: 'Статус', evStep: (n: number) => `Шаг согласования ${n} — согласовал`, evMail: 'Отправлен поставщику письмом', evLate: 'Поставщик опаздывает',
    sendTitle: 'Отправить поставщику', mailPdf: 'Отправить поставщику PDF заказа по e-mail', pdfLang: 'Язык PDF', langName: 'Русский',
    cancel: 'Отмена', pdfTitle: 'ЗАКАЗ ПОСТАВЩИКУ', mailed: 'Письмо отправлено',
    nTitle: 'Заказ PO-0007 опаздывает', nMsg: (d: string) => `Nur Mebel, срок был ${d}`,
    steps: ['Заявка', 'Цены', 'Согласование', 'Отправка', 'В пути'],
    label: 'Закупки под сделку: заявка из сделки, сравнение предложений поставщиков, согласование и отправка заказа, себестоимость и маржа сделки',
  },
  en: {
    deal: 'Sahil Otel — furniture', inv: 'Invoices', tab: 'Purchasing',
    ready: (r: number, n: number) => `Ready ${r} of ${n}`, next: (d: string) => `Expected by ${d}`,
    late: 'Late', request: 'Request purchase', revenue: 'Revenue', cost: 'Cost', margin: 'Margin',
    plan: 'Plan', planCost: 'Planned cost', planMargin: 'Planned margin',
    cols: ['Deal line', 'Qty', 'Purchasing', 'Expected', 'Plan', 'Cost'],
    stages: ['Not requested', 'Requested', 'Collecting quotes', 'Order being approved', 'Order approved', 'Ordered from supplier', 'In production', 'In transit'],
    nothing: 'Nothing has been requested for this deal yet.', reqs: 'Requests', ords: 'Orders to suppliers',
    rs: ['', 'Sent to purchasing', 'In purchasing', 'Ordered'],
    os: ['', 'Awaiting approval', 'Approved', 'Sent to supplier', 'In transit'],
    items: ['Bed 160×200', 'Wardrobe, 2-door', 'Writing desk'], unit: 'pcs',
    lTitle: 'Purchase requests', lSub: 'What sales asked purchasing to buy for a customer order.', lNew: 'New request',
    lTabs: ['Open', 'Draft', 'Ordered', 'Closed', 'All'],
    lCols: ['No.', 'What to buy', 'Deal', 'Status', 'Needed by'],
    lines: (n: number) => `${n} ${n === 1 ? 'line' : 'lines'}`,
    rTitle: 'Room furniture, 20 sets',
    others: [['Office chairs', 'Kaspi Tikinti — office'], ['Kitchen equipment', 'Günəş Kafe — opening'], ['Shop sign', 'Səma Market — branch']],
    dealLbl: 'Deal', needed: 'Needed by', close: 'Close',
    quotes: 'Supplier quotes', addQuote: 'Add quote', item: 'Item', qty: 'Qty',
    days: (n: number) => `${n} days`, quoteTotal: 'Quote total', makeOrder: 'Make order', chosen: 'Chosen',
    expected: 'Expected', total: 'Total', price: 'Price', amount: 'Amount', received: 'Received',
    approve: 'Approve', reject: 'Reject', send: 'Mark as sent to supplier', transit: 'In transit', receive: 'Receive goods', move: 'Change date',
    approvals: 'Approval', hint: 'Who decides depends on the order total (Procurement → Approval limits).',
    roles: ['Manager', 'Finance'], waiting: 'Waiting', approved: 'Approved', history: 'History',
    evCreated: 'Created', evStatus: 'Status', evStep: (n: number) => `Approval step ${n} — approved`, evMail: 'E-mailed to supplier', evLate: 'Supplier is late',
    sendTitle: 'Send to supplier', mailPdf: 'E-mail the order PDF to the supplier', pdfLang: 'Language of the PDF', langName: 'English',
    cancel: 'Cancel', pdfTitle: 'PURCHASE ORDER', mailed: 'E-mail sent',
    nTitle: 'Order PO-0007 is late', nMsg: (d: string) => `Nur Mebel, due ${d}`,
    steps: ['Request', 'Quotes', 'Approval', 'Sending', 'Delivery'],
    label: 'Purchasing for a deal: a request from the deal, supplier quotes compared, the order approved and sent, the cost and margin of the deal',
  },
} as const;

const ICON = {
  deal: 'M3 6.5 10 3l7 3.5v7L10 17l-7-3.5zM3 6.5l7 3.5 7-3.5M10 10v7',
  list: 'M7 4h6M7 4a1 1 0 0 0-1 1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-1a1 1 0 0 0-1-1M7.5 9.5h5M7.5 13h5',
  plus: 'M10 4.5v11M4.5 10h11',
  file: 'M6 2.5h5.5L15 6v10.5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1zM11.5 2.5V6H15M7.5 10h5M7.5 13h5',
  down: 'M10 3.5v9M6.5 9.5 10 13l3.5-3.5M4.5 16.5h11',
  bell: 'M5.5 8.5a4.5 4.5 0 0 1 9 0c0 4 1.5 5 1.5 5H4s1.5-1 1.5-5zM8.5 16a1.6 1.6 0 0 0 3 0',
  check: 'M4.5 10.5 8.5 14.5 15.5 6',
  mail: 'M3.5 5.5h13v9h-13zM3.5 6l6.5 5 6.5-5',
  chev: 'M6 8l4 4 4-4',
} as const;

function Ico({ name, size = 14, w = 1.6 }: { name: keyof typeof ICON; size?: number; w?: number }) {
  return <svg viewBox="0 0 20 20" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICON[name]} /></svg>;
}

const TOTAL = 27200;
const STILL = 23000;

/** What the purchase has reached by `t`. Stage 7 is «on the way». */
function at(t: number): St {
  const stage = t < 1800 ? 0 : t < 4150 ? 1 : t < 8650 ? 2 : t < 11900 ? 3 : t < 16100 ? 4 : t < 18600 ? 5 : 7;
  const req = t < 1800 ? 0 : t < 4150 ? 1 : t < 8650 ? 2 : 3;
  const ord = t < 8650 ? 0 : t < 11900 ? 1 : t < 16100 ? 2 : t < 18600 ? 3 : 4;
  return { stage, req, ord, dated: ord > 0, costed: ord >= 2, late: t >= 21350 };
}

export function SupplyScene({ lang }: { lang: Lang; variant?: string }) {
  const c = T[lang];
  const { ref, t, stopped, toggle, bind } = useSceneClock(TOTAL, STILL);

  const S = at(t);
  const S0 = at(0);
  const back = 1 - ease(span(t, 26600, 27200));
  const fl = (a: number) => (t >= a ? 1 - span(t, a, a + 1300) : 0);
  const pr = (a: number, b: number) => (t >= a && t < b ? ' press' : '');

  const flStage = Math.max(fl(1800), fl(4150), fl(8650), fl(11900), fl(16100), fl(18600));
  const flCost = fl(11900);
  const flLate = fl(21350);

  // The purchasing card: list -> request with quotes -> order.
  const rowK = ease(span(t, 1800, 2300)) * back;
  const reqV = t < 8900 ? ease(span(t, 3950, 4450)) : 0;
  const poV = ease(span(t, 8400, 8900)) * back;
  const has3 = t >= 6100;
  const col3 = ease(span(t, 5700, 6150));
  const col3k = ease(span(t, 6100, 6450));
  const chosen = t >= 7800;
  const step1 = t >= 9900;
  const step2 = t >= 11900;
  const poLate = t >= 21000;
  const dlg = ease(span(t, 14300, 14600)) * (1 - ease(span(t, 16100, 16400)));
  const toast = ease(span(t, 16300, 16600)) * (1 - ease(span(t, 18000, 18300)));
  const note = ease(span(t, 21700, 22100)) * back;

  const step = t < 3950 ? 0 : t < 8400 ? 1 : t < 14000 ? 2 : t < 18300 ? 3 : t < 26600 ? 4 : 0;

  const dNeed = day('05', 'd', lang);
  const dExp = day('08', 'd', lang);

  const best = (row: number) => {
    const live = QUOTES.map((q) => q[row]).slice(0, has3 ? 3 : 2);
    return live.indexOf(Math.min(...live));
  };

  const deal = (s: St, live: boolean) => (
    <>
      <div className="su-sum">
        <b>{c.ready(0, 3)}</b>
        {s.dated && <span>{c.next(dExp)}</span>}
        {s.late && <i className="su-late">{c.late}</i>}
        <span className={`su-btn pri${live ? pr(1500, 1800) : ''}`}><Ico name="plus" size={12} w={2} />{c.request}</span>
      </div>
      <div className="su-tiles">
        <div><span>{c.revenue}</span><b>{money(REVENUE, lang, true)}</b></div>
        <div className={s.costed ? 'on' : ''}><span>{c.cost}</span><b>{s.costed ? money(COST, lang, true) : '—'}</b></div>
        <div className={s.costed ? 'on' : ''}><span>{c.margin}</span><b>{s.costed ? <>{money(REVENUE - COST, lang, true)} · <em>{pct((REVENUE - COST) / REVENUE, lang)}</em></> : '—'}</b></div>
      </div>
      <div className="su-plan">
        <b>{c.plan}</b>
        <span>{c.planCost}: <i>{money(PLANNED, lang, true)}</i></span>
        <span>{c.planMargin}: <i>{money(REVENUE - PLANNED, lang, true)} · {pct((REVENUE - PLANNED) / REVENUE, lang)}</i></span>
      </div>
      <div className="su-tbl">
        {c.cols.map((h, i) => <span key={h} className={`su-th${i === 1 || i > 3 ? ' r' : ''}`}>{h}</span>)}
        {c.items.map((name, i) => (
          <div key={name} className="su-tr">
            <span className="su-nm">{name}</span>
            <span className="r">{QTY}</span>
            <span className="su-sc"><i className={`su-stg s${s.stage}`}>{c.stages[s.stage]}</i>{s.late && <i className="su-late">{c.late}</i>}</span>
            <span className="su-dc">{s.dated ? dExp : '—'}</span>
            <span className="r">{money(PLAN[i] * QTY, lang)}</span>
            <span className="r su-cc">{s.costed ? money(QUOTES[0][i] * QTY, lang) : '—'}</span>
          </div>
        ))}
      </div>
      <div className="su-strip">
        {s.req === 0 ? <p className="su-none">{c.nothing}</p> : (
          <p><b>{c.reqs}</b><u>PR-0004</u><span>{c.rTitle}</span><i className={`su-bd r${s.req}`}>{c.rs[s.req]}</i></p>
        )}
        {s.ord > 0 && (
          <p><b>{c.ords}</b><u>PO-0007</u><span>Nur Mebel</span><i className={`su-bd o${s.ord}`}>{c.os[s.ord]}</i>{s.late && <i className="su-late">{c.late}</i>}<span className="su-mu">{dExp}</span><span className="su-n">{money(COST, lang, true)}</span></p>
        )}
      </div>
    </>
  );

  const listRow = (no: string, title: string, lines: number, dealName: string, st: number, need: string) => (
    <>
      <span className="su-no">{no}</span>
      <span className="su-lt"><b>{title}</b><em>{c.lines(lines)}</em></span>
      <span className="su-ld">{dealName}</span>
      <span><i className={`su-bd r${st}`}>{c.rs[st]}</i></span>
      <span className="su-mu">{need}</span>
    </>
  );

  const events: [string, string][] = [];
  if (S.ord > 0) events.push([day('25', 'n', lang), c.evCreated], [day('25', 'n', lang), `${c.evStatus}: ${c.os[1]}`]);
  if (step1) events.push([day('25', 'n', lang), c.evStep(1)]);
  if (step2) events.push([day('26', 'n', lang), c.evStep(2)], [day('26', 'n', lang), `${c.evStatus}: ${c.os[2]}`]);
  if (S.ord >= 3) events.push([day('26', 'n', lang), c.evMail], [day('26', 'n', lang), `${c.evStatus}: ${c.os[3]}`]);
  if (S.ord >= 4) events.push([day('04', 'd', lang), `${c.evStatus}: ${c.os[4]}`]);
  if (poLate) events.push([day('09', 'd', lang), c.evLate]);
  // While the «e-mail sent» toast is up it takes the place of the oldest line.
  const shown = events.slice(t >= 16100 && t < 18300 ? -3 : -4).reverse();
  const flEv = Math.max(fl(9900), fl(11900), fl(16100), fl(18600), fl(21000));

  const vars = {
    '--su-fs': flStage.toFixed(3), '--su-fc': flCost.toFixed(3), '--su-fl': flLate.toFixed(3), '--su-fe': flEv.toFixed(3),
    '--su-c3': `${Math.max(0.0001, col3).toFixed(4)}fr`, '--su-c3w': col3.toFixed(3), '--su-c3k': col3k.toFixed(3),
  } as CSSProperties;

  return (
    <div className="ls" ref={ref} {...bind}>
      <div className="su" role="img" aria-label={c.label} style={vars}>
        <div className="su-win">
          <div className="su-bar">
            <i className="su-ic"><Ico name="deal" size={13} /></i>
            <b>{c.deal}</b>
            <span className="su-tabs"><span>{c.inv}<i>2</i></span><span className="on">{c.tab}</span></span>
          </div>
          <div className="su-body">{deal(S, true)}</div>
          {t > 26600 && <div className="su-body su-ov" style={{ opacity: 1 - back }}>{deal(S0, false)}</div>}
          <div className="su-note" style={{ opacity: note, transform: `translateY(${((1 - note) * -8).toFixed(1)}px)` }}>
            <i><Ico name="bell" size={13} /></i>
            <span><b>{c.nTitle}</b><em>{c.nMsg(dExp)}</em></span>
          </div>
        </div>

        <div className="su-card">
          <div className="su-v su-list">
            <div className="su-lh">
              <i className="su-ic o"><Ico name="list" size={14} /></i>
              <span><b>{c.lTitle}</b><em>{c.lSub}</em></span>
              <span className="su-btn pri"><Ico name="plus" size={12} w={2} />{c.lNew}</span>
            </div>
            <div className="su-ltabs">{c.lTabs.map((x, i) => <span key={x} className={i === 0 ? 'on' : ''}>{x}</span>)}</div>
            <div className="su-lg">
              <div className="su-lr h">{c.lCols.map((h) => <span key={h}>{h}</span>)}</div>
              <div className={`su-lr new${pr(3700, 3980)}`} style={{ '--su-rk': rowK.toFixed(3), opacity: rowK } as CSSProperties}>
                {listRow('PR-0004', c.rTitle, 3, c.deal, 1, dNeed)}
              </div>
              <div className="su-lr">{listRow('PR-0003', c.others[0][0], 2, c.others[0][1], 1, day('12', 'd', lang))}</div>
              <div className="su-lr">{listRow('PR-0002', c.others[1][0], 4, c.others[1][1], 2, day('02', 'd', lang))}</div>
              <div className="su-lr">{listRow('PR-0001', c.others[2][0], 1, c.others[2][1], 2, day('28', 'n', lang))}</div>
            </div>
          </div>

          <div className="su-v su-req" style={{ opacity: reqV }}>
            <div className="su-hd">
              <span className="su-ht"><b>PR-0004 · {c.rTitle}</b><i className={`su-bd r${chosen ? 3 : 2}`}>{c.rs[chosen ? 3 : 2]}</i></span>
              <span className="su-btn">{c.close}</span>
              <em>{c.dealLbl}: <u>{c.deal}</u> · {c.needed}: {dNeed}</em>
            </div>
            <div className="su-qh"><b>{c.quotes}</b><span className={`su-btn pri sm${pr(5300, 5600)}`}><Ico name="plus" size={11} w={2} />{c.addQuote}</span></div>
            <div className="su-q">
              <span className="su-th">{c.item}</span>
              <span className="su-th r">{c.qty}</span>
              {SUPPLIERS.map((s, i) => <span key={s} className={`su-th r sp${i === 2 ? ' c3' : ''}`}><span className="su-in"><b>{s}</b><em>{c.days(DAYS[i])}</em></span></span>)}
              {c.items.map((name, r) => (
                <div key={name} className="su-qr">
                  <span className="su-nm">{name}<em> · {c.unit}</em></span>
                  <span className="r">{QTY}</span>
                  {QUOTES.map((q, i) => <span key={i} className={`r su-pc${best(r) === i ? ' best' : ''}${i === 2 ? ' c3' : ''}`}><span className="su-in">{money(q[r], lang)}<small>{'\u00a0'}AZN</small></span></span>)}
                </div>
              ))}
              <div className="su-qr tot">
                <span className="su-qt">{c.quoteTotal}</span>
                <span />
                {QUOTES.map((q, i) => (
                  <span key={i} className={`r su-to${i === 2 ? ' c3' : ''}`}>
                    <span className="su-in">
                      <b>{money(q.reduce((s, v) => s + v * QTY, 0), lang)}<small>{'\u00a0'}AZN</small></b>
                      <span>{i === 0 && chosen ? <i className="su-ch"><Ico name="check" size={11} w={2.4} />{c.chosen}</i> : <i className={`su-btn sm${i === 0 ? ` pri${pr(7500, 7800)}` : ''}`}>{c.makeOrder}</i>}</span>
                    </span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="su-v su-po" style={{ opacity: poV }}>
            <div className="su-hd">
              <span className="su-ht"><b>PO-0007 · Nur Mebel</b><i className={`su-bd o${S.ord || 1}`}>{c.os[S.ord || 1]}</i>{poLate && <i className="su-late">{c.late}</i>}</span>
              <span className="su-bs">
                {S.ord <= 1 && <><i className={`su-btn pri${pr(11600, 11900)}`}>{c.approve}</i><i className="su-btn">{c.reject}</i></>}
                {S.ord === 2 && <i className={`su-btn pri${pr(14000, 14300)}`}>{c.send}</i>}
                {S.ord === 3 && <><i className={`su-btn${pr(18300, 18600)}`}>{c.transit}</i><i className="su-btn pri">{c.receive}</i></>}
                {S.ord === 4 && <><i className="su-btn pri">{c.receive}</i><i className="su-btn">{c.move}</i></>}
                <i className="su-btn"><Ico name="down" size={11} />PDF</i>
              </span>
              <em>{c.dealLbl}: <u>{c.deal}</u> · <u>PR-0004</u> · {c.expected}: {dExp} · <strong>{c.total}: {money(COST, lang, true)}</strong></em>
            </div>
            <div className="su-it">
              {[c.item, c.qty, c.price, c.amount, c.received].map((h, i) => <span key={h} className={`su-th${i ? ' r' : ''}`}>{h}</span>)}
              {c.items.map((name, r) => (
                <div key={name} className="su-ir">
                  <span className="su-nm">{name}<em> · {c.unit}</em></span>
                  <span className="r">{QTY}</span>
                  <span className="r">{money(QUOTES[0][r], lang)}</span>
                  <span className="r">{money(QUOTES[0][r] * QTY, lang)}</span>
                  <span className="r su-mu">0 / {QTY}</span>
                </div>
              ))}
            </div>
            <div className="su-two">
              <div className="su-ap">
                <b>{c.approvals}</b>
                <em>{c.hint}</em>
                <p className={step1 ? 'ok' : ''}><span>1. {c.roles[0]}</span><i>{step1 ? `${c.approved} · ${day('25', 'n', lang)}` : c.waiting}</i></p>
                <p className={step2 ? 'ok' : ''}><span>2. {c.roles[1]}</span><i>{step2 ? `${c.approved} · ${day('26', 'n', lang)}` : c.waiting}</i></p>
              </div>
              <div className="su-hi">
                <b>{c.history}</b>
                {shown.map(([d, text], i) => <p key={text} className={i === 0 ? 'new' : ''}><span>{d}</span><i>{text}</i></p>)}
              </div>
            </div>
            <div className="su-toast" style={{ opacity: toast, transform: `translateY(${((1 - toast) * 10).toFixed(1)}px)` }}>
              <i><Ico name="check" size={11} w={2.4} /></i><b>{c.mailed}</b><span><Ico name="mail" size={12} />PO-0007.pdf</span>
            </div>
            <div className="su-dim" style={{ opacity: dlg }} />
            <div className="su-dlg" style={{ opacity: dlg, transform: `translate(-50%,${((1 - dlg) * 10).toFixed(1)}px)` }}>
              <b>{c.sendTitle}</b>
              <p className="su-ck"><i><Ico name="check" size={10} w={2.6} /></i>{c.mailPdf}</p>
              <p className="su-fd"><span>{c.pdfLang}</span><i>{c.langName}<Ico name="chev" size={12} /></i></p>
              <p className="su-pdf"><i><Ico name="file" size={18} w={1.4} /></i><span><b>PO-0007.pdf</b><em>{c.pdfTitle} · Nur Mebel</em></span></p>
              <p className="su-df"><i className="su-btn">{c.cancel}</i><i className={`su-btn pri${pr(15800, 16100)}`}>{c.send}</i></p>
            </div>
          </div>
        </div>
      </div>
      <SceneFoot lang={lang} steps={c.steps} step={step} stopped={stopped} toggle={toggle} />
    </div>
  );
}
