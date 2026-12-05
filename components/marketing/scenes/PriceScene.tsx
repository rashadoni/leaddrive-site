'use client';

import type { Lang } from '@/lib/product-map';
import { SceneFoot } from './SceneFoot';
import { ease, span, useSceneClock } from './useSceneClock';

/**
 * Price monitoring, live. Night: a competitor's site drops the price of a product. The nightly run reads the
 * three sites, the number travels into the comparison table, the difference turns red (a competitor is
 * cheaper) and the row rises to the top (sorted by difference). 09:00: the Excel file with the same rows
 * arrives by e-mail. Then the row is opened: who is cheaper and the 30-day trend per site. Then the category
 * index. Labels are the product's own strings; the spread is (max − min) / max, as the product counts it.
 * Nothing is changed on the customer's site, no sales figures, Azerbaijani sites only.
 */

const T = {
  az: { brand: 'Qiymət monitorinqi', nav: ['Müqayisə', 'Kateqoriya', 'İcralar'], ok: 'Uğurlu', run: 'İcra olunur', you: 'siz', date: '5 dekabr', h: 'Qiymət müqayisəsi', only: 'Yalnız fərqlənənlər', xl: 'Excel faylını endir', th: ['Ad', 'Fərq'], oos: 'stokda yoxdur', legend: 'Yaşıl — ən aşağı, qırmızı — ən yüksək qiymət.', extra: 'Saytlarda tapılıb, amma müqayisədə yoxdur — 37', cheaper: 'reqib-a.az sizin-magaza.az-dan 12.1% ucuzdur', show: '30 günlük trendi göstər', hide: 'Trendi gizlət', flat: 'sabit', hB: 'Kateqoriyalar üzrə müqayisə', kp: [['Ucuz olduğunuz kateqoriyalar', 'indeks < 100'], ['Orta indeks', '<100 — bazardan ucuzsunuz'], ['Bütün aktiv SKU', 'Saytlar: 3']], thB: ['Kateqoriya', 'SKU', 'İndeks', '% ucuz'], lab: ['Bazardan ucuzsunuz', 'Bazardan bahasınız', 'Bazarla paritet'], sheets: ['Fərqli qiymətlər', 'Bütün müqayisə', 'Məlumat'], xh: ['Məhsul', 'Brend', 'Ən ucuz', 'Fərq, AZN', 'Fərq, %'], file: 'qiymet-ferqleri.xlsx', steps: ['Gecə icrası', 'Excel 09:00', 'Müqayisə', 'Trend', 'İndeks'], label: 'Canlı nümunə: gecə saytlardan qiymətlər yığılır, səhər müqayisə cədvəli və Excel faylı hazırdır' },
  ru: { brand: 'Мониторинг цен', nav: ['Сравнение', 'Категории', 'Прогоны'], ok: 'Успешно', run: 'Выполняется', you: 'вы', date: '5 декабря', h: 'Сравнение цен', only: 'Только с различием', xl: 'Скачать Excel', th: ['Название', 'Разница'], oos: 'нет в наличии', legend: 'Зелёным — самая низкая цена, красным — самая высокая.', extra: 'Найдено на сайтах, но не в сравнении — 37', cheaper: 'reqib-a.az дешевле sizin-magaza.az на 12.1%', show: 'Показать тренд за 30 дней', hide: 'Скрыть тренд', flat: 'стабильно', hB: 'Сравнение по категориям', kp: [['Категорий где вы дешевле', 'индекс < 100'], ['Средний индекс', '<100 — вы дешевле рынка'], ['Все активные SKU', 'Сайты: 3']], thB: ['Категория', 'SKU', 'Индекс', '% дешевле'], lab: ['Вы дешевле рынка', 'Вы дороже рынка', 'Паритет с рынком'], sheets: ['Разные цены', 'Всё сравнение', 'О файле'], xh: ['Товар', 'Бренд', 'Дешевле всего', 'Разница, AZN', 'Разница, %'], file: 'raznye-ceny.xlsx', steps: ['Ночной сбор', 'Excel в 09:00', 'Сравнение', 'Тренд', 'Индекс'], label: 'Живой пример: ночью цены собираются с сайтов, утром готовы таблица сравнения и файл Excel' },
  en: { brand: 'Price Monitor', nav: ['Comparison', 'Categories', 'Runs'], ok: 'Successful', run: 'Running', you: 'you', date: '5 December', h: 'Price comparison', only: 'With difference only', xl: 'Download Excel', th: ['Name', 'Spread'], oos: 'out of stock', legend: 'Green — lowest price, red — highest.', extra: 'Found on the sites, not in the comparison — 37', cheaper: 'reqib-a.az is 12.1% cheaper than sizin-magaza.az', show: 'Show 30-day trend', hide: 'Hide trend', flat: 'stable', hB: 'Category comparison', kp: [['Categories where you\'re cheaper', 'index < 100'], ['Average index', '<100 = you\'re below market'], ['All active SKUs', 'Sites: 3']], thB: ['Category', 'SKU', 'Index', '% cheaper'], lab: ['You\'re below market', 'You\'re above market', 'At market parity'], sheets: ['Price differences', 'Full comparison', 'About'], xh: ['Product', 'Brand', 'Cheapest', 'Difference, AZN', 'Difference, %'], file: 'price-differences.xlsx', steps: ['Night run', 'Excel 09:00', 'Comparison', 'Trend', 'Index'], label: 'Live sample: prices are collected from the sites at night; the comparison table and the Excel file are ready in the morning' },
} as const;

const SITES = ['sizin-magaza.az', 'reqib-a.az', 'reqib-b.az'];
type Row = { n: string; b: string; p: number[]; oos?: number; init: number; fin: number };
const ROWS: Row[] = [
  { n: 'Uşaq şampunu 300 ml', b: 'Bala Care', p: [12.4, 12.1, 12.4], init: 4, fin: 0 },
  { n: 'Günəş kremi SPF 50', b: 'Solara', p: [18.9, 17.5, 19.4], init: 0, fin: 1 },
  { n: 'Yaş salfet №72', b: 'Pambıq', p: [3.1, 3.4, 3.25], init: 1, fin: 2 },
  { n: 'Diş pastası 100 ml', b: 'Mirvari', p: [4.2, 4.6, 4.5], oos: 2, init: 2, fin: 3 },
  { n: 'Vitamin C 1000 mq №20', b: 'Günvit', p: [7.8, 7.8, 8.1], init: 3, fin: 4 },
];
const NEW = 10.9; // what reqib-a.az charges for the shampoo after tonight
const CATS: [string, number, number, number][] = [['Uşaq baxımı', 412, 97, 61], ['Ağız gigiyenası', 236, 104, 38], ['Günəşdən qoruma', 148, 100, 50], ['Vitaminlər', 655, 95, 66], ['Şəxsi gigiyena', 389, 102, 44]];
// 30 days of the shampoo per site: [day, price] steps.
const TREND: [number, number][][] = [[[0, 12.4]], [[0, 13.2], [11, 12.1], [29, NEW]], [[0, 12.9], [20, 12.4]]];

const TOTAL = 27000;
const STILL = 17500;
const CHANGE = 1000;
const RUN = 2200;
const SCAN = 900;
const FLY = 600;
const READ = RUN + SCAN + 500;
const DONE = RUN + SCAN * 3 + 100;
const DAY = 7000;
const SEL = 12000;
const OPEN = 14500;
const CATP = 19500;
const RESET = 25900;
const BACK = 26700;

const stat = (r: Row, p: number[]) => {
  const live = p.filter((_, i) => i !== r.oos);
  const lo = Math.min(...live);
  const hi = Math.max(...live);
  return { lo, hi, pct: ((hi - lo) / hi) * 100, up: p[0] > lo };
};
const sy = (v: number) => (20 - ((v - 10.4) / 3.2) * 18).toFixed(1);
const path = (s: [number, number][]) => s.map(([d, v], i) => (i ? `H${((d / 29) * 100).toFixed(1)}V${sy(v)}` : `M0 ${sy(v)}`)).join('') + 'H100';

export function PriceScene({ lang }: { lang: Lang; variant?: string }) {
  const { ref, t, stopped, toggle, bind } = useSceneClock(TOTAL, STILL);
  const c = T[lang];
  const pr = (v: number) => (lang === 'en' ? v.toFixed(2) : v.toFixed(2).replace('.', ','));
  const u = t >= RESET ? 0 : t; // the table and the sites start over while they are out of sight

  const night = 1 - ease(span(t, DAY, DAY + 1600)) + ease(span(t, RESET, RESET + 1000));
  const mins = (130 + Math.round(410 * span(t, DAY, DAY + 1600)) + Math.round(1030 * span(t, RESET, RESET + 1000))) % 1440;
  const clock = `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60 - (mins % 10)).padStart(2, '0')}`;
  const mail = ease(span(t, DAY + 1300, DAY + 2000)) * (1 - ease(span(t, RESET, RESET + 600)));

  const changed = u >= CHANGE;
  const flash = changed ? 1 - span(u, CHANGE, CHANGE + 800) : 0;
  const running = u >= RUN && u < DONE;
  const scan = running ? Math.min(2, Math.floor((u - RUN) / SCAN)) : -1;
  const read = u < RUN ? 0 : Math.min(3, Math.floor((u - RUN) / SCAN));
  const got = u >= READ + FLY; // the new price is in the table
  const cellHit = got ? 1 - span(u, READ + FLY, READ + FLY + 900) : 0;
  const sort = ease(span(u, DONE + 400, DONE + 1200));
  const strip = ease(span(u, SEL, SEL + 400));
  const open = ease(span(u, OPEN, OPEN + 600));
  const draw = span(u, OPEN + 500, OPEN + 1900);
  const page = t >= CATP && t < BACK ? 1 : 0;
  const grow = ease(span(t, CATP + 200, CATP + 1000));
  const step = t < DAY ? 0 : t < SEL ? 1 : t < OPEN ? 2 : t < CATP ? 3 : t < BACK ? 4 : 0;
  const fly = u >= READ && u < READ + FLY ? ease(span(u, READ, READ + FLY)) : -1;

  const price = (v: number, s: ReturnType<typeof stat>, off?: boolean, hit?: boolean) => (
    <span className={`pz-c ${off ? 'off' : v === s.lo ? 'lo' : v === s.hi ? 'hi' : ''} ${hit ? 'hit' : ''}`}><b>{pr(v)}</b><i> ₼</i>{off && <small>{c.oos}</small>}</span>
  );
  const xrows = ROWS.slice(0, 3).map((r) => ({ r, p: r.fin ? r.p : [r.p[0], NEW, r.p[2]] }));

  return (
    <div className="ls" ref={ref} {...bind}>
      <div className="pz" role="img" aria-label={c.label}>
        <div className="pz-band">
          <i className="pz-day" style={{ opacity: 1 - night }} />
          <div className="pz-top">
            <div className="pz-clock">
              <svg viewBox="0 0 20 20" aria-hidden="true">{night > 0.5 ? <path d="M15.5 12.5A6.5 6.5 0 017.5 4.5a6.5 6.5 0 108 8z" fill="#3b4a66" /> : <g stroke="#e59a12" strokeWidth="1.8" strokeLinecap="round"><circle cx="10" cy="10" r="3.6" fill="#f2b705" stroke="none" /><path d="M10 2v2M10 16v2M2 10h2M16 10h2M4.4 4.4l1.4 1.4M14.2 14.2l1.4 1.4M4.4 15.6l1.4-1.4M14.2 5.8l1.4-1.4" /></g>}</svg>
              <b>{clock}</b><span>{c.date}</span>
            </div>
          </div>
          <div className="pz-stage">
            <div className="pz-sites">
              {SITES.map((s, i) => (
                <div key={s} className={`pz-site ${scan === i ? 'scan' : ''}`} style={i === 1 && flash > 0 ? { boxShadow: `0 0 0 ${(flash * 4).toFixed(1)}px #f6531655` } : undefined}>
                  <div className="pz-url"><i />{s}{i === 0 && <em>{c.you}</em>}</div>
                  <p>{ROWS[0].n}</p>
                  <span>{ROWS[0].b}</span>
                  <div className="pz-pr">
                    <b className={i === 1 && changed ? 'new' : ''}>{pr(i === 1 ? (changed ? NEW : 12.1) : 12.4)} ₼</b>
                    {i === 1 && changed && <s>{pr(12.1)} ₼</s>}
                  </div>
                  {scan === i && <u style={{ left: `${(((u - RUN) % SCAN) / SCAN) * 100}%` }} />}
                  {read > i && <svg className="pz-ok" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="8" fill="#15803d" /><path d="M4.5 8.2l2.3 2.3 4.7-5" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                </div>
              ))}
            </div>
            <div className="pz-mail" style={{ transform: `translateX(${((1 - mail) * 103).toFixed(1)}%)` }} aria-hidden={mail < 0.5}>
              <div className="pz-mh"><i>X</i><b>{c.file}</b><span><svg viewBox="0 0 20 16" aria-hidden="true"><path d="M2 2h16v12H2zM2 3l8 6 8-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /></svg>09:00</span></div>
              <div className="pz-grid pz-gh"><span>{c.xh[0]}</span><span>{c.xh[1]}</span>{SITES.map((s) => <span key={s}>{s}, AZN</span>)}<span>{c.xh[2]}</span><span>{c.xh[3]}</span><span>{c.xh[4]}</span></div>
              {xrows.map(({ r, p }, i) => {
                const s = stat(r, p);
                return (
                  <div key={r.n} className={`pz-grid ${i === 0 && mail === 1 && t < SEL ? 'first' : ''}`}>
                    <span>{r.n}</span><span>{r.b}</span>
                    {p.map((v, j) => <span key={j} className={v === s.lo ? 'lo' : v === s.hi ? 'hi' : ''}>{pr(v)}</span>)}
                    <span>{SITES[p.indexOf(s.lo)]}</span><span>{pr(s.hi - s.lo)}</span><span>{s.pct.toFixed(1)}</span>
                  </div>
                );
              })}
              <div className="pz-tabs">{c.sheets.map((x, i) => <span key={x} className={i ? '' : 'on'}>{x}</span>)}</div>
            </div>
          </div>
        </div>

        <div className="pz-win">
          <div className="pz-bar">
            <div className="pz-brand"><i><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 11.5V4a1 1 0 011-1h7.5L18 9.5 10.5 17z" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" /><circle cx="7.2" cy="7.2" r="1.4" fill="#fff" /></svg></i><b>{c.brand}</b></div>
            <div className="pz-nav">{c.nav.map((x, i) => <span key={x} className={`${i === page ? 'on' : ''} ${(i === 1 && t > CATP - 300 && t < CATP) || (i === 0 && t > BACK - 300 && t < BACK) ? 'press' : ''}`}>{x}</span>)}</div>
            <span className={`pz-run ${running ? 'go' : 'ok'}`}><i />#{t < RUN ? 214 : 215} · 02:10 · {running ? c.run : c.ok}</span>
          </div>
          <div className="pz-body">
            <div className={`pz-page ${page === 0 ? 'on' : ''}`}>
              <div className="pz-head"><h3>{c.h}</h3><span className="pz-chk"><i />{c.only}</span><span className="pz-btn">{c.xl}</span></div>
              <div className="pz-tr pz-th"><span>{c.th[0]}</span>{SITES.map((s, i) => <span key={s}><em>{s}</em><em>{i ? s.slice(0, 7) : c.you}</em>{i === 0 && <small>{c.you}</small>}</span>)}<span>{c.th[1]}</span></div>
              <div className="pz-rows">
                {ROWS.map((r) => {
                  const p = r.fin === 0 && got ? [r.p[0], NEW, r.p[2]] : r.p;
                  const s = stat(r, p);
                  const pos = r.init + (r.fin - r.init) * sort;
                  const me = r.fin === 0;
                  return (
                    <div key={r.n} className={`pz-tr ${me && (cellHit > 0 || strip > 0) ? 'sel' : ''}`} style={{ transform: `translateY(calc(var(--pz-rh) * ${pos.toFixed(3)} + var(--pz-sh) * ${(me ? 0 : strip).toFixed(3)} + (var(--pz-ph) - var(--pz-sh)) * ${(me ? 0 : open).toFixed(3)}))`, zIndex: me ? 2 : 1 }}>
                      <span><b>{r.n}</b><small>{r.b}</small></span>
                      {p.map((v, j) => <span key={j}>{price(v, s, r.oos === j, me && j === 1 && cellHit > 0)}</span>)}
                      <span><em className={s.up ? 'up' : 'dn'}>{s.up ? '▲' : '▼'} {s.pct.toFixed(1)}%</em></span>
                    </div>
                  );
                })}
                <div className="pz-exp" style={{ height: `calc(var(--pz-sh) * ${strip.toFixed(3)} + (var(--pz-ph) - var(--pz-sh)) * ${open.toFixed(3)})` }}>
                  <div className="pz-say"><b><i />{c.cheaper}</b><span className={u > OPEN - 300 && u < OPEN ? 'press' : ''}>{open > 0.5 ? c.hide : c.show}</span></div>
                  {TREND.map((s, i) => {
                    const first = s[0][1];
                    const last = s[s.length - 1][1];
                    const d = ((last - first) / first) * 100;
                    return (
                      <div key={i} className="pz-spark">
                        <span>{SITES[i]}</span>
                        <svg viewBox="0 -2 100 26" preserveAspectRatio="none" aria-hidden="true"><path d={path(s)} fill="none" stroke={i === 1 ? '#b91c1c' : i ? '#5b6470' : '#14181f'} strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" /><rect x={draw * 100} y="-2" width={100 - draw * 100} height="26" fill="#f8f9fb" /><path d="M0 23H100" stroke="#dfe3e8" strokeWidth="1" vectorEffect="non-scaling-stroke" /></svg>
                        <b>{pr(last)} ₼</b>
                        <em className={d < 0 ? 'dn' : ''}>{d ? `−${Math.abs(d).toFixed(1)}%` : `${c.flat} ${pr(last)}`}</em>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="pz-foot"><span>{c.legend}</span><span>{c.extra}</span></div>
            </div>

            <div className={`pz-page ${page === 1 ? 'on' : ''}`}>
              <div className="pz-head"><h3>{c.hB}</h3></div>
              <div className="pz-kpis">
                {c.kp.map(([k, hint], i) => <div key={k}><span>{k}</span><b className={i === 1 ? 'dn' : ''}>{i === 0 ? '5 / 9' : i === 1 ? '98.6' : lang === 'en' ? '4,812' : '4 812'}</b><small>{hint}</small></div>)}
              </div>
              <div className="pz-cr pz-th"><span>{c.thB[0]}</span><span>{c.thB[1]}</span><span>{c.thB[2]}</span><span /><span>{c.thB[3]}</span></div>
              {CATS.map(([n, sku, idx, cheap]) => (
                <div key={n} className="pz-cr">
                  <span><b>{n}</b></span><span>{sku}</span>
                  <span className={`pz-ix ${idx < 100 ? 'dn' : idx > 100 ? 'up' : ''}`}><b>{idx}</b><i><u style={idx < 100 ? { right: '50%', width: `${(100 - idx) * 8 * grow}%` } : { left: '50%', width: `${(idx - 100) * 8 * grow}%` }} /></i></span>
                  <span className={idx < 100 ? 'dn' : idx > 100 ? 'up' : ''}>{c.lab[idx < 100 ? 0 : idx > 100 ? 1 : 2]}</span>
                  <span>{cheap}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {fly >= 0 && <span className="pz-fly" style={{ ['--k' as string]: fly.toFixed(3), opacity: Math.min(1, fly * 8, (1 - fly) * 6) }}>{pr(NEW)} ₼</span>}
      </div>
      <SceneFoot lang={lang} steps={c.steps} step={step} stopped={stopped} toggle={toggle} />
    </div>
  );
}
