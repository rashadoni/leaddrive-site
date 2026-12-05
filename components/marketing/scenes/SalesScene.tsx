'use client';

import type { Lang } from '@/lib/product-map';
import { SceneFoot } from './SceneFoot';
import { ease, span, useSceneClock } from './useSceneClock';

/**
 * Sales, live: a request from the website form becomes a lead, the lead becomes a deal on a busy pipeline
 * board, and the deal travels it. Moving it to «Proposal» hits the stage rule (the amount is required), so
 * the manager builds a quote from the catalogue, the amount comes into the deal and the card goes through;
 * the quote is sent, the customer opens it, accepts it, the deal is won and the month's plan fills up.
 * The board is a working day already in progress: every column holds deals from the start, the new deal
 * lands on top of a column and the others make room. The record pane under the board and the sheet on the
 * right never cover the board. Stage rules and quote statuses are the real ones. Names and figures are made up.
 */

type Card = { n: string; who: string; a: number };
const COLS: Card[][] = [
  [{ n: '«Xəzər Logistik»', who: 'Samir Q.', a: 3400 }, { n: '«Nur Market»', who: 'Lalə H.', a: 1950 }, { n: '«Qala Fitness»', who: 'Elçin M.', a: 2800 }, { n: '«Bahar Klinika»', who: 'Günel T.', a: 5300 }, { n: '«Ağ Şəhər Kafe»', who: 'Rüstəm A.', a: 1600 }],
  [{ n: '«Abşeron Tikinti»', who: 'Orxan B.', a: 12800 }, { n: '«Gəncə Mebel»', who: 'Səbinə R.', a: 4200 }, { n: '«Şirvan Aqro»', who: 'Vüqar N.', a: 7500 }, { n: '«Lənkəran Çay»', who: 'Fidan İ.', a: 3900 }],
  [{ n: '«Bakı Print»', who: 'Elnur S.', a: 9600 }, { n: '«Kür Enerji»', who: 'Ramil Ə.', a: 6300 }, { n: '«Yaşıl Ev»', who: 'Nərmin C.', a: 4750 }, { n: '«Atlas Turizm»', who: 'Kənan Z.', a: 3200 }],
  [{ n: '«Sahil Otel»', who: 'Aynur K.', a: 9650 }, { n: '«Neft Servis»', who: 'Tural H.', a: 8400 }, { n: '«Dalğa Market»', who: 'Leyla M.', a: 4100 }, { n: '«Ulduz Mebel»', who: 'Zaur P.', a: 3500 }],
];
const PROB = [10, 40, 70, 100];
const VIS = 4;
const AMOUNT = 6726;
const PLAN = 60000;
const LINES: { q: number; p: number }[] = [{ q: 12, p: 260 }, { q: 1, p: 980 }, { q: 1, p: 1900 }];
const PHONE = '+994 50 *** ** 47';

const T = {
  az: { title: 'Sövdələşmələr', pipe: 'Əsas satış xətti', month: 'Dekabr planı', fact: 'Fakt', fc: 'Proqnoz', stages: ['Kvalifikasiya', 'Təklif', 'Danışıqlar', 'Qazanıldı'], noAmt: 'məbləğ yoxdur', viewed: 'təklifə baxıb', lead: 'Yeni lid · sayt forması', lf: ['Telefon', 'Sorğu', 'Məsul', 'Status', 'Şəhər'], need: '12 kamera quraşdırılması', owner: 'Nigar A. · qayda «Bakı»', stNew: 'Yeni', stQual: 'Qiymətləndirildi ✓', conv: 'Sövdələşməyə çevir', deal: 'Sövdələşmə', df: ['Kontakt', 'Məsul', 'Məbləğ', 'Mənbə'], src: 'Sayt forması · Web-to-Lead', req: 'tələb olunur', fromQ: 'təklifdən', ev: ['Sövdələşmə yaradıldı · Nigar A.', '«Təklif» mərhələsinin qaydası: məbləğ tələb olunur', 'Qayda ödənildi ✓ məbləğ təklifdən yazıldı', 'Təklif göndərildi · e-poçt, PDF', 'Müştəri təklifi açdı · 14:32', 'Müştəri təklifi qəbul etdi ✓', 'Qazanıldı ✓ · Dekabr planına +'], form: { h: 'Qiymət sorğusu', f: ['Ad', 'Şirkət', 'Telefon', 'Şəhər', 'Nə lazımdır'], city: 'Bakı', sent: 'Sorğu göndərildi ✓ · 09:12' }, q: 'Kommersiya təklifi', to: 'Kimə', items: ['IP kamera 4 MP', 'Videoqeydiyyatçı, 16 kanal', 'Quraşdırma və sazlama'], unit: 'əd.', sub: 'Cəmi', disc: 'Endirim 5%', vat: 'ƏDV 18%', total: 'Yekun', st: ['Qaralama', 'Göndərildi · e-poçt, PDF', 'Müştəri açdı · 14:32', 'Qəbul edildi ✓'], send: 'Göndər', steps: ['Lid', 'Mərhələ qaydası', 'Təklif', 'Qazanıldı'], label: 'Canlı nümunə: saytdan gələn lid, satış boru xətti, kommersiya təklifi və ay planı' },
  ru: { title: 'Сделки', pipe: 'Основная воронка', month: 'План на декабрь', fact: 'Факт', fc: 'Прогноз', stages: ['Квалификация', 'Предложение', 'Переговоры', 'Выиграна'], noAmt: 'нет суммы', viewed: 'открыл КП', lead: 'Новый лид · форма сайта', lf: ['Телефон', 'Запрос', 'Ответств.', 'Статус', 'Город'], need: 'Установка 12 камер', owner: 'Nigar A. · правило «Баку»', stNew: 'Новый', stQual: 'Квалифицирован ✓', conv: 'Превратить в сделку', deal: 'Сделка', df: ['Контакт', 'Ответств.', 'Сумма', 'Источник'], src: 'Форма сайта · Web-to-Lead', req: 'обязательна', fromQ: 'из КП', ev: ['Сделка создана · Nigar A.', 'Правило стадии «Предложение»: нужна сумма', 'Правило выполнено ✓ сумма внесена из КП', 'КП отправлено · e-mail, PDF', 'Клиент открыл КП · 14:32', 'Клиент принял КП ✓', 'Выиграна ✓ · в план декабря +'], form: { h: 'Запрос цены', f: ['Имя', 'Компания', 'Телефон', 'Город', 'Что нужно'], city: 'Баку', sent: 'Запрос отправлен ✓ · 09:12' }, q: 'Коммерческое предложение', to: 'Кому', items: ['IP-камера 4 Мп', 'Видеорегистратор, 16 каналов', 'Монтаж и настройка'], unit: 'шт.', sub: 'Итого', disc: 'Скидка 5%', vat: 'НДС 18%', total: 'К оплате', st: ['Черновик', 'Отправлено · e-mail, PDF', 'Клиент открыл · 14:32', 'Принято ✓'], send: 'Отправить', steps: ['Лид', 'Правило стадии', 'КП', 'Выиграна'], label: 'Живой пример: лид с сайта, воронка продаж, коммерческое предложение и план месяца' },
  en: { title: 'Deals', pipe: 'Main pipeline', month: 'December plan', fact: 'Won', fc: 'Forecast', stages: ['Qualification', 'Proposal', 'Negotiation', 'Won'], noAmt: 'no amount', viewed: 'viewed', lead: 'New lead · website form', lf: ['Phone', 'Request', 'Owner', 'Status', 'City'], need: 'Install 12 cameras', owner: 'Nigar A. · rule «Baku»', stNew: 'New', stQual: 'Qualified ✓', conv: 'Convert to deal', deal: 'Deal', df: ['Contact', 'Owner', 'Amount', 'Source'], src: 'Website form · Web-to-Lead', req: 'required', fromQ: 'from the quote', ev: ['Deal created · Nigar A.', '«Proposal» stage rule: the amount is required', 'Rule met ✓ amount entered from the quote', 'Quote sent · e-mail, PDF', 'Customer opened the quote · 14:32', 'Customer accepted the quote ✓', 'Won ✓ · December plan +'], form: { h: 'Request a quote', f: ['Name', 'Company', 'Phone', 'City', 'What you need'], city: 'Baku', sent: 'Request sent ✓ · 09:12' }, q: 'Quote', to: 'To', items: ['IP camera 4 MP', 'Video recorder, 16 channels', 'Installation and setup'], unit: 'pcs', sub: 'Subtotal', disc: 'Discount 5%', vat: 'VAT 18%', total: 'Total', st: ['Draft', 'Sent · e-mail, PDF', 'Opened by customer · 14:32', 'Accepted ✓'], send: 'Send', steps: ['Lead', 'Stage rule', 'Quote', 'Won'], label: 'Live sample: a lead from the website, the sales pipeline, a quote and the month’s plan' },
} as const;

const fmt = (v: number, lang: Lang, dec = false) => {
  const [i, d] = Math.abs(v).toFixed(dec ? 2 : 0).split('.');
  const g = i.replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'en' ? ',' : ' ');
  return (v < 0 ? '−' : '') + g + (dec ? (lang === 'en' ? '.' : ',') + d : '');
};
const money = (v: number, lang: Lang, dec = false) => `${fmt(v, lang, dec)} AZN`;
const sum = (cards: Card[]) => cards.reduce((s, d) => s + d.a, 0);

const TOTAL = 27000;
const STILL = 24400;
// The new deal's column on the board, fractional while it moves: [from ms, to ms, from column, to column].
const KEYS: [number, number, number, number][] = [[4400, 5300, 0, 1], [5600, 6200, 1, 0], [10000, 11000, 0, 1], [15400, 16600, 1, 2], [19200, 20400, 2, 3]];
// What the deal record says, from when: created, the rule refuses, the rule is met, sent, opened, accepted, won.
const EV: [number, 'ok' | 'err' | 'info'][] = [[3000, 'ok'], [5300, 'err'], [9600, 'ok'], [11900, 'info'], [14400, 'info'], [18400, 'ok'], [20400, 'ok']];

export function SalesScene({ lang }: { lang: Lang; variant?: string }) {
  const { ref, t, stopped, toggle, bind } = useSceneClock(TOTAL, STILL);
  const c = T[lang];

  let x = 0;
  for (const [a, b, from, to] of KEYS) if (t >= a) x = from + (to - from) * ease(span(t, a, b));
  // The column makes room first, then the new card lands in it; a column clears its top slot as soon as the
  // dragged card comes near, so the card never lies over a neighbour's text.
  const pres = ease(span(t, 3150, 3550));
  const room = (i: number) => ease(span(t, 3000, 3400)) * Math.max(0, Math.min(1, (1 - Math.abs(x - i)) * 4));
  const dragging = KEYS.some(([a, b]) => t > a && t < b);
  const blocked = t >= 5300 && t < 6300;
  const home = t < 6200 ? 0 : Math.round(x);
  const amountK = span(t, 8800, 9600);
  const amountKnown = amountK >= 1;
  const typed = money(+String(AMOUNT).slice(0, Math.round(amountK * 4)) || 0, lang);
  const won = t >= 20400;
  const wonK = ease(span(t, 20400, 22000));

  const staticWon = sum(COLS[3]);
  const staticOpen = COLS.slice(0, 3).reduce((s, cards, i) => s + sum(cards) * PROB[i] / 100, 0);
  const fact = staticWon + AMOUNT * wonK;
  const forecast = staticWon + staticOpen + (amountKnown ? AMOUNT * PROB[home] / 100 : 0);
  const has = (i: number) => t >= 3000 && home === i;
  const colSum = (i: number) => sum(COLS[i]) + (has(i) && amountKnown ? AMOUNT : 0);
  const colN = (i: number) => COLS[i].length + (has(i) ? 1 : 0);

  const isDeal = t >= 3000;
  const qual = t >= 1900;
  const docOn = t >= 6400;
  const st = t >= 18400 ? 3 : t >= 14400 ? 2 : t >= 11900 ? 1 : 0;
  const step = t < 4400 ? 0 : t < 6400 ? 1 : t < 19200 ? 2 : 3;
  const subtotal = LINES.reduce((s, l) => s + l.q * l.p, 0);
  let ev = 0;
  EV.forEach(([a], i) => { if (t >= a) ev = i; });
  const evText = ev === 6 ? c.ev[6] + money(AMOUNT, lang) : c.ev[ev];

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
                <div className="sa-lh"><b>{s}</b><span>{colN(i)} · {fmt(colSum(i), lang)}<small> AZN</small></span><em>{PROB[i]}%</em></div>
              </div>
            ))}
            <div className="sa-cards">
              {COLS.map((cards, i) => cards.map((d, k) => {
                const p = k + room(i);
                return (
                  <div key={d.n} className={`sa-card ${i === 3 ? 'won' : ''}`} style={{ left: `calc(${i * 25}% + 5px)`, top: `calc(var(--sa-pitch) * ${p})`, opacity: Math.max(0, Math.min(1, 1 - (p - (VIS - 1)) / 0.55)) }}>
                    <div className="sa-cn">{d.n}</div>
                    <div className="sa-cr"><span>{d.who}</span><b>{money(d.a, lang)}</b></div>
                  </div>
                );
              }))}
              {pres > 0 && (
                <div className={`sa-card sa-me ${dragging ? 'drag' : ''} ${blocked ? 'bad' : ''} ${won ? 'won' : ''}`} style={{ left: `calc(${x * 25}% + 5px)`, top: 0, opacity: pres, transform: `scale(${0.8 + 0.2 * pres}) rotate(${dragging ? -2 : 0}deg)` }}>
                  <div className="sa-cn">«Dəmir Usta» MMC</div>
                  <div className="sa-cr">
                    <span>{st >= 2 && !won ? <em className="sa-seen">{c.viewed}</em> : 'Rauf H.'}</span>
                    {amountK > 0 ? <b>{typed}{amountK < 1 && <i className="sa-caret" />}</b> : <b className="sa-miss">{c.noAmt}</b>}
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="sa-pane">
            <div className={`sa-rec ${isDeal ? '' : 'on'}`} aria-hidden={isDeal}>
              <div className="sa-rh"><span className="sa-tag">{c.lead}</span><span>09:12</span></div>
              <div className="sa-rn">Rauf H. · «Dəmir Usta» MMC</div>
              <div className="sa-kv">
                <div><span>{c.lf[0]}</span><b>{PHONE}</b></div>
                <div><span>{c.lf[4]}</span><b>{c.form.city}</b></div>
                <div><span>{c.lf[1]}</span><b>{c.need}</b></div>
                <div><span>{c.lf[2]}</span><b>{c.owner}</b></div>
                <div><span>{c.lf[3]}</span><b className={qual ? 'ok' : 'nw'}>{qual ? c.stQual : c.stNew}</b></div>
              </div>
              <div className={`sa-btn ${t > 2600 && t < 2850 ? 'press' : ''}`}>{c.conv}</div>
            </div>
            <div className={`sa-rec sa-deal ${isDeal ? 'on' : ''}`} aria-hidden={!isDeal}>
              <div className="sa-rh"><span className="sa-tag d">{c.deal}</span><span className={won ? 'ok' : ''}>{c.stages[home]} · {PROB[home]}%</span></div>
              <div className="sa-rn">«Dəmir Usta» MMC</div>
              <div className="sa-track">{PROB.map((_, i) => <i key={i} className={i <= home ? (won ? 'w' : 'd') : ''} />)}</div>
              <div className="sa-kv">
                <div><span>{c.df[0]}</span><b>Rauf H. · {PHONE}</b></div>
                <div><span>{c.df[1]}</span><b>Nigar A.</b></div>
                <div><span>{c.df[3]}</span><b>{c.src}</b></div>
                <div><span>{c.df[2]}</span>{amountK > 0 ? <b>{typed}{amountK < 1 ? <i className="sa-caret" /> : <em> · {c.fromQ}</em>}</b> : <b className="sa-miss">{c.req}</b>}</div>
              </div>
              <div className={`sa-ev ${EV[ev][1]}`}>{evText}</div>
            </div>
          </div>
        </div>

        <div className={`sa-form ${t < 6900 ? 'on' : ''}`} aria-hidden={t >= 6900}>
          <div className="sa-url"><i /><i /><i /><span>muhafize.az/sorgu</span></div>
          <div className="sa-fb">
            <div className="sa-fh"><i>MS</i>{c.form.h}</div>
            <div className="sa-fg">
              <div>{c.form.f[0]}<span>Rauf H.</span></div>
              <div>{c.form.f[1]}<span>«Dəmir Usta» MMC</span></div>
              <div>{c.form.f[2]}<span>{PHONE}</span></div>
              <div>{c.form.f[3]}<span>{c.form.city}</span></div>
              <div className="sa-wide">{c.form.f[4]}<span>{c.need}</span></div>
            </div>
            <div className="sa-fs">{c.form.sent}</div>
          </div>
        </div>

        <div className={`sa-doc ${docOn ? 'on' : ''}`} aria-hidden={!docOn}>
          <div className="sa-dh"><i>MS</i><b>«Mühafizə Sistemləri» MMC</b><span>VÖEN 1500****41</span></div>
          <div className="sa-dt">{c.q}<span>№ TK-2026-0142 · 05.12.2026</span></div>
          <div className="sa-to">{c.to}: <b>«Dəmir Usta» MMC</b>, Rauf H.</div>
          <div className="sa-rows">
            {LINES.map((l, i) => (
              <div key={i} className={t >= 6900 + i * 450 && t < 7500 + i * 450 ? 'hot' : ''}><span>{c.items[i]}</span><em>{l.q} {c.unit} × {fmt(l.p, lang)}</em><b>{fmt(l.q * l.p, lang, true)}</b></div>
            ))}
          </div>
          <div className="sa-sum">
            <div><span>{c.sub}</span><b>{fmt(subtotal, lang, true)}</b></div>
            <div><span>{c.disc}</span><b>{fmt(-subtotal * 0.05, lang, true)}</b></div>
            <div><span>{c.vat}</span><b>{fmt(subtotal * 0.95 * 0.18, lang, true)}</b></div>
          </div>
          <div className={`sa-tot ${t >= 8400 && t < 9700 ? 'hot' : ''}`}><span>{c.total}</span><b>{money(AMOUNT, lang, true)}</b></div>
          <div className="sa-df">
            <span className={`sa-st s${st}`}>{c.st[st]}</span>
            {st === 0 && <span className={`sa-send ${t > 11650 && t < 11900 ? 'press' : ''}`}>{c.send}</span>}
          </div>
        </div>
      </div>
      <SceneFoot lang={lang} steps={c.steps} step={step} stopped={stopped} toggle={toggle} />
    </div>
  );
}
