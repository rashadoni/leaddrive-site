'use client';

import type { Lang } from '@/lib/product-map';
import { SceneFoot } from './SceneFoot';
import { ease, span, useSceneClock } from './useSceneClock';

/**
 * Sales, live: a lead from the website form becomes a deal and travels the pipeline board.
 * Moving it to «Proposal» hits the stage rule (the amount is required), so the manager builds a quote
 * from the catalogue, enters the amount and the card goes through; the quote is sent, the customer opens
 * it, it is accepted, the deal is won and the month's plan bar and the weighted forecast fill up.
 * Stage rules are the real rule types (required field, min value, completed task); the quote statuses are
 * the real ones (draft, sent, viewed, accepted). All names and figures are made up.
 */

type Card = { n: string; who: string; a: number; o: string };
const COLS: Card[][] = [
  [{ n: '«Xəzər Logistik»', who: 'Samir Q.', a: 3400, o: 'TM' }, { n: '«Nur Market»', who: 'Lalə H.', a: 1950, o: 'NA' }],
  [{ n: '«Abşeron Tikinti»', who: 'Orxan B.', a: 12800, o: 'TM' }, { n: '«Gəncə Mebel»', who: 'Səbinə R.', a: 4200, o: 'NA' }],
  [{ n: '«Bakı Print»', who: 'Elnur S.', a: 9600, o: 'TM' }],
  [{ n: '«Sahil Otel»', who: 'Aynur K.', a: 25650, o: 'NA' }],
];
const PROB = [10, 40, 70, 100];
const SLOT = [2, 2, 1, 1];
const AMOUNT = 6726;
const PLAN = 40000;
const LINES: { q: number; p: number }[] = [{ q: 12, p: 260 }, { q: 1, p: 980 }, { q: 1, p: 1900 }];

const T = {
  az: { title: 'Sövdələşmələr', pipe: 'Əsas satış xətti', month: 'Dekabr planı', fact: 'Fakt', fc: 'Proqnoz', stages: ['Kvalifikasiya', 'Təklif', 'Danışıqlar', 'Qazanıldı'], lead: 'Yeni lid · sayt forması', need: '12 kamera quraşdırılması', route: 'Bölgü qaydası: Bakı → Nigar A.', qual: 'Qiymətləndirildi ✓', conv: 'Sövdələşməyə çevir', rule: '«Təklif» mərhələsinin qaydası: məbləğ tələb olunur', ruleOk: 'Qayda ödənildi ✓ məbləğ təklifdən yazıldı', amt: 'Məbləğ', viewed: 'təklifə baxıb', q: 'Kommersiya təklifi', to: 'Kimə', cat: 'Mövqelər kataloqdan', items: ['IP kamera 4 MP', 'Videoqeydiyyatçı, 16 kanal', 'Quraşdırma və sazlama'], unit: 'əd.', sub: 'Cəmi', disc: 'Endirim 5%', vat: 'ƏDV 18%', total: 'Yekun', st: ['Qaralama', 'Göndərildi · e-poçt, PDF', 'Müştəri açdı · 14:32', 'Qəbul edildi ✓'], send: 'Göndər', made: 'Sövdələşmə yaradıldı · Nigar A.', steps: ['Lid', 'Mərhələ qaydası', 'Təklif', 'Qazanıldı'], label: 'Canlı nümunə: satış boru xətti, kommersiya təklifi və ay planı' },
  ru: { title: 'Сделки', pipe: 'Основная воронка', month: 'План на декабрь', fact: 'Факт', fc: 'Прогноз', stages: ['Квалификация', 'Предложение', 'Переговоры', 'Выиграна'], lead: 'Новый лид · форма сайта', need: 'Установка 12 камер', route: 'Правило распределения: Баку → Nigar A.', qual: 'Квалифицирован ✓', conv: 'Превратить в сделку', rule: 'Правило стадии «Предложение»: нужна сумма', ruleOk: 'Правило выполнено ✓ сумма внесена из КП', amt: 'Сумма', viewed: 'открыл КП', q: 'Коммерческое предложение', to: 'Кому', cat: 'Позиции из каталога', items: ['IP-камера 4 Мп', 'Видеорегистратор, 16 каналов', 'Монтаж и настройка'], unit: 'шт.', sub: 'Итого', disc: 'Скидка 5%', vat: 'НДС 18%', total: 'К оплате', st: ['Черновик', 'Отправлено · e-mail, PDF', 'Клиент открыл · 14:32', 'Принято ✓'], send: 'Отправить', made: 'Сделка создана · Nigar A.', steps: ['Лид', 'Правило стадии', 'КП', 'Выиграна'], label: 'Живой пример: воронка продаж, коммерческое предложение и план месяца' },
  en: { title: 'Deals', pipe: 'Main pipeline', month: 'December plan', fact: 'Won', fc: 'Forecast', stages: ['Qualification', 'Proposal', 'Negotiation', 'Won'], lead: 'New lead · website form', need: 'Install 12 cameras', route: 'Assignment rule: Baku → Nigar A.', qual: 'Qualified ✓', conv: 'Convert to deal', rule: '«Proposal» stage rule: the amount is required', ruleOk: 'Rule met ✓ amount entered from the quote', amt: 'Amount', viewed: 'opened quote', q: 'Quote', to: 'To', cat: 'Items from the catalogue', items: ['IP camera 4 MP', 'Video recorder, 16 channels', 'Installation and setup'], unit: 'pcs', sub: 'Subtotal', disc: 'Discount 5%', vat: 'VAT 18%', total: 'Total', st: ['Draft', 'Sent · e-mail, PDF', 'Opened by customer · 14:32', 'Accepted ✓'], send: 'Send', made: 'Deal created · Nigar A.', steps: ['Lead', 'Stage rule', 'Quote', 'Won'], label: 'Live sample: the sales pipeline, a quote and the month’s plan' },
} as const;

const fmt = (v: number, lang: Lang, dec = false) => {
  const [i, d] = Math.abs(v).toFixed(dec ? 2 : 0).split('.');
  const g = i.replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'en' ? ',' : ' ');
  return (v < 0 ? '−' : '') + g + (dec ? (lang === 'en' ? '.' : ',') + d : '');
};
const money = (v: number, lang: Lang, dec = false) => `${fmt(v, lang, dec)}  AZN`;

const TOTAL = 27000;
const STILL = 24400;
// The new deal's column on the board, fractional while it moves: [from ms, to ms, from column, to column].
const KEYS: [number, number, number, number][] = [[4400, 5300, 0, 1], [5600, 6200, 1, 0], [10000, 11000, 0, 1], [15400, 16600, 1, 2], [19200, 20400, 2, 3]];

export function SalesScene({ lang }: { lang: Lang; variant?: string }) {
  const { ref, t, stopped, toggle, bind } = useSceneClock(TOTAL, STILL);
  const c = T[lang];

  let x = 0;
  for (const [a, b, from, to] of KEYS) if (t >= a) x = from + (to - from) * ease(span(t, a, b));
  const lo = Math.min(3, Math.floor(x));
  const hi = Math.min(3, lo + 1);
  const slot = SLOT[lo] + (SLOT[hi] - SLOT[lo]) * (x - lo);
  const probAt = PROB[lo] + (PROB[hi] - PROB[lo]) * (x - lo);
  const dragging = KEYS.some(([a, b]) => t > a && t < b);
  const onBoard = t >= 3300;
  const blocked = t >= 5300 && t < 6300;
  const amountK = span(t, 8800, 9600);
  const amountKnown = amountK >= 1;
  const typed = Math.round(amountK * 4);
  const won = t >= 20400;
  const wonK = ease(span(t, 20400, 22000));

  const staticWon = COLS[3].reduce((s, d) => s + d.a, 0);
  const staticOpen = COLS.slice(0, 3).reduce((s, cards, i) => s + cards.reduce((q, d) => q + d.a, 0) * PROB[i] / 100, 0);
  const fact = staticWon + AMOUNT * wonK;
  const forecast = staticWon + staticOpen + (amountKnown ? AMOUNT * probAt / 100 : 0);
  const col = Math.round(x);
  const colSum = (i: number) => COLS[i].reduce((s, d) => s + d.a, 0) + (onBoard && amountKnown && col === i ? AMOUNT : 0);
  const colN = (i: number) => COLS[i].length + (onBoard && col === i ? 1 : 0);

  const docOn = t >= 6400;
  const totalsOn = t >= 8200;
  const st = t >= 18400 ? 3 : t >= 14400 ? 2 : t >= 11900 ? 1 : 0;
  const step = t < 4400 ? 0 : t < 6400 ? 1 : t < 19200 ? 2 : 3;
  const subtotal = LINES.reduce((s, l) => s + l.q * l.p, 0);
  const ruleOn = t >= 5300 && t < 11800;
  const toast = t >= 300 && t < 6300;

  return (
    <div className="ls" ref={ref} {...bind}>
      <div className="sa" role="img" aria-label={c.label}>
        <div className="sa-win">
          <div className="sa-h">
            <span className="sa-t">{c.title}</span><span className="sa-pipe">{c.pipe}</span>
            <span className="sa-ppl"><i>NA</i><i>TM</i></span>
          </div>
          <div className="sa-plan">
            <div className="sa-pl"><b>{c.month}</b><span>{money(PLAN, lang)}</span></div>
            <div className="sa-bar"><i className="sa-fc" style={{ width: `${Math.min(100, forecast / PLAN * 100)}%` }} /><i className="sa-fa" style={{ width: `${Math.min(100, fact / PLAN * 100)}%` }} /></div>
            <div className="sa-pn">
              <span><i className="sa-dot g" />{c.fact} <b className={won && wonK < 1 ? 'up' : ''}>{money(Math.round(fact), lang)}</b> · {Math.round(fact / PLAN * 100)}%</span>
              <span><i className="sa-dot l" />{c.fc} <b>{money(Math.round(forecast), lang)}</b></span>
            </div>
          </div>
          <div className="sa-lanes">
            {c.stages.map((s, i) => (
              <div key={s} className={`sa-lane ${i === 3 ? 'sa-won' : ''} ${blocked && i === 1 ? 'sa-no' : ''}`}>
                <div className="sa-lh"><b>{s}</b><span>{colN(i)} · {money(colSum(i), lang)}</span><em>{PROB[i]}%</em></div>
              </div>
            ))}
            {COLS.map((cards, i) => cards.map((d, k) => (
              <div key={d.n} className={`sa-card ${i === 3 ? 'won' : ''}`} style={{ left: `calc(${i * 25}% + 5px)`, top: `calc(var(--sa-head) + var(--sa-pitch) * ${k})` }}>
                <div className="sa-cn">{d.n}</div>
                <div className="sa-cr"><span>{d.who}</span><b>{money(d.a, lang)}</b></div>
              </div>
            )))}
            {onBoard && (
              <div className={`sa-card sa-me ${dragging ? 'drag' : ''} ${blocked ? 'bad' : ''} ${won ? 'won' : ''} ${t < 3900 ? 'new' : ''}`} style={{ left: `calc(${x * 25}% + 5px)`, top: `calc(var(--sa-head) + var(--sa-pitch) * ${slot})` }}>
                <div className="sa-cn">«Dəmir Usta» MMC</div>
                <div className="sa-cr">
                  <span>{st >= 2 && !won ? <em className="sa-seen">{c.viewed}</em> : 'Rauf H.'}</span>
                  {amountK > 0 ? <b>{money(+String(AMOUNT).slice(0, typed) || 0, lang)}{amountK < 1 && <i className="sa-caret" />}</b> : <b className="sa-miss">{c.amt} —</b>}
                </div>
              </div>
            )}
            <div className={`sa-rule ${ruleOn ? 'on' : ''} ${amountKnown ? 'ok' : ''}`} aria-hidden={!ruleOn}>{amountKnown ? c.ruleOk : c.rule}</div>
          </div>
        </div>

        <div className={`sa-lead ${toast ? 'on' : ''}`} aria-hidden={!toast}>
          <div className="sa-lt">{c.lead}</div>
          <div className="sa-ln">Rauf H. · «Dəmir Usta» MMC</div>
          <div className="sa-lm">+994 50 *** ** 47 · {c.need}</div>
          <div className="sa-lf">
            <span className={t >= 1200 ? 'on' : ''}>{c.route}</span>
            <span className={`ok ${t >= 1900 ? 'on' : ''}`}>{c.qual}</span>
          </div>
          {t < 2900 ? <div className={`sa-btn ${t > 2600 && t < 2850 ? 'press' : ''}`}>{c.conv}</div> : <div className="sa-made">{c.made}</div>}
        </div>

        <div className={`sa-doc ${docOn ? 'on' : ''}`} aria-hidden={!docOn}>
          <div className="sa-dh"><i>MS</i><div><b>«Mühafizə Sistemləri» MMC</b><span>Bakı, Nəsimi r. · VÖEN 1500****41</span></div></div>
          <div className="sa-dt">{c.q}<span>№ TK-2026-0142 · 04.12.2026</span></div>
          <div className="sa-to">{c.to}: <b>«Dəmir Usta» MMC</b>, Rauf H.</div>
          <div className="sa-cat">{c.cat}</div>
          <div className="sa-rows">
            {LINES.map((l, i) => (
              <div key={i} className={t >= 6900 + i * 400 ? 'on' : ''}><span>{c.items[i]}</span><em>{l.q} {c.unit} × {fmt(l.p, lang)}</em><b>{fmt(l.q * l.p, lang, true)}</b></div>
            ))}
          </div>
          <div className={`sa-sum ${totalsOn ? 'on' : ''}`}>
            <div><span>{c.sub}</span><b>{fmt(subtotal, lang, true)}</b></div>
            <div><span>{c.disc}</span><b>{fmt(-subtotal * 0.05, lang, true)}</b></div>
            <div><span>{c.vat}</span><b>{fmt(subtotal * 0.95 * 0.18, lang, true)}</b></div>
            <div className="sa-tot"><span>{c.total}</span><b>{money(AMOUNT, lang, true)}</b></div>
          </div>
          <div className="sa-df">
            <span className={`sa-st s${st}`}>{c.st[st]}</span>
            {st === 0 && <span className={`sa-send ${t > 11650 && t < 11900 ? 'press' : ''} ${totalsOn ? '' : 'off'}`}>{c.send}</span>}
          </div>
        </div>
      </div>
      <SceneFoot lang={lang} steps={c.steps} step={step} stopped={stopped} toggle={toggle} />
    </div>
  );
}
