'use client';

import type { CSSProperties } from 'react';
import type { Lang } from '@/lib/product-map';
import { SceneFoot } from './SceneFoot';
import { ease, span, useSceneClock } from './useSceneClock';

/**
 * Analytics, live: the KPI Arena, the Da Vinci assistant and the report builder in one loop.
 * A won deal reaches the Arena: the seller's orb grows and turns from amber to green (size and colour both
 * come from KPI %, as in the product). The orb is opened: rank, status, % of the KPI target, the 30-day
 * trend, deal value and quota. Da Vinci is asked which deals are at risk and answers from CRM data. Then
 * the window goes to the report builder: object, columns, chart type, the preview draws bars, Excel export.
 * Labels are the product's own (`leaderboard.*`, `reportBuilder.*`, the Da Vinci panel). Data is made up.
 */

type Orb = { n: string; p: number; x: number; y: number; ph: number };
const ORBS: Orb[] = [
  { n: 'Nazrin Ə.', p: 96, x: 70, y: 112, ph: 0.4 },
  { n: 'Leyla T.', p: 64, x: 170, y: 86, ph: 2.1 },
  { n: 'Kamran H.', p: 118, x: 300, y: 118, ph: 3.3 },
  { n: 'Aysel M.', p: 85, x: 128, y: 228, ph: 1.2 },
  { n: 'Rauf S.', p: 91, x: 346, y: 266, ph: 4.4 },
  { n: 'Elvin Q.', p: 78, x: 242, y: 300, ph: 5.2 },
  { n: 'Tural B.', p: 41, x: 44, y: 304, ph: 2.8 },
];
const HERO = 3;
const QUOTA = 96000;
const DEAL = 18400;
const WON: [string, number, string][] = [['«Sahil Otel»', DEAL, '05.12'], ['«Kaspi Tikinti»', 26000, '28.11'], ['«Elm Lab»', 14600, '24.11'], ['«Bakı Print»', 13000, '19.11'], ['«Səma Market»', 11000, '14.11'], ['«Günəş Kafe»', 9400, '11.11'], ['«Zirvə Tur»', 7600, '03.11']];
const TREND = [84, 83, 85, 82, 84, 86, 85, 85, 104];
const PIPE = [12, 164000, 7, 139500, 4, 98300] as const;
const TOP: [string, number][] = [['«Kaspi Tikinti»', 86400], ['«Sahil Otel»', 61200], ['«Elm Lab»', 38900]];
const RISK: [string, number][] = [['«Nur Mebel»', 42000], ['«Bakı Print»', 18500], ['«Dəmir Usta»', 9800]];
const DEALS: [string, number, number][] = [['Sahil Otel', 3, 18400], ['Kaspi Tikinti', 0, 42000], ['Nur Mebel', 1, 42000], ['Elm Lab', 2, 31200], ['Bakı Print', 1, 18500], ['Dəmir Usta', 0, 9800], ['Çay evi', 0, 12600], ['Səma Market', 3, 15000], ['Günəş Kafe', 2, 24700], ['Xəzər Servis', 1, 27400], ['Zirvə Tur', 0, 21300]];
const REC = 27;
const BARS = [164000, 139500, 98300, 84400];
const BAR_C = ['#6366f1', '#06b6d4', '#f59e0b', '#10b981'];

const T = {
  az: {
    tabs: ['KPI Arena', 'Hesabat konstruktoru'], dep: ['Satış', 'Sahə agentləri', 'Dəstək', 'Layihələr', 'Tapşırıqlar'], per: ['Gün', 'Həftə', 'Ay', 'Rüb', 'İl'], view: ['Qabarcıqlar', 'Siyahı'],
    leg: 'Rəng + ölçü = KPI %', hint: 'daha böyük = 100%-ə yaxın', st: ['Üstələyir', 'Qrafikdə', 'Geri qalır', 'Risk altında', 'Kritik'], won: 'Sövdələşmə qazanıldı', of: 'KPI hədəfindən', att: 'Kvota icrası', tr: 'son 30 gün', m: ['Sövdə məbləği', 'Kvota', 'İcra'], items: 'Bağlanmış sövdələr',
    ask: 'Da Vinci-dan soruş...', think: 'Düşünür...', q: ['Proses axınını ümumiləşdir', 'Gəlirə görə ən yaxşı müştərilər', 'Hansı sövdələşmələr risk altındadır?'],
    q0: 'Bu həftə neçə lid gəlib?', a0: 'Bu həftə 34 yeni lid: WhatsApp — 21, sayt — 9, zəng — 4.',
    a1: 'Açıq sövdələşmələr: 23, cəmi 401 800 AZN.', stages: ['Təklif', 'Danışıqlar', 'Müqavilə', 'Qazanıldı'], a2: 'Bu rüb gəlirə görə ilk üçlük, AZN:', a3: 'Risk altında 3 sövdələşmə:', why: ['16 gündür fəaliyyət yoxdur', 'bağlanma tarixi keçib: 28.11', '12 gündür fəaliyyət yoxdur'],
    ent: 'Obyekt', deals: 'Sövdələşmələr', cols: 'Sütunlar', sel: 'seçilib', f: ['Sövdələşmə adı', 'Məbləğ', 'Mərhələ', 'Ehtimal', 'Təyin edilib'], fl: 'Filtrlər', add: 'Əlavə et', flt: ['Böyükdür', '50'], grp: 'Qruplaşdırma', ct: 'Qrafik növü', charts: ['Cədvəl', 'Sütun qrafik', 'Xətt qrafik', 'Dairə qrafik', 'Sahə qrafik'],
    exp: 'İxrac', save: 'Hesabatı saxla', tot: 'Ümumi qeydlər', pv: 'Önbaxış', dt: 'Məlumat cədvəli', rows: 'sətir', expT: 'Hesabatı ixrac et', csv: 'Vergüllə ayrılmış dəyərlər', xlsx: 'XLSX cədvəli', done: 'Excel (XLSX) · yükləndi',
    steps: ['KPI Arena', 'KPI detalı', 'Da Vinci', 'Hesabat', 'Excel'], label: 'Canlı nümunə: KPI Arena, Da Vinci köməkçisi və hesabat konstruktoru',
  },
  ru: {
    tabs: ['KPI-арена', 'Конструктор отчётов'], dep: ['Продажи', 'Полевые агенты', 'Поддержка', 'Проекты', 'Задачи'], per: ['День', 'Неделя', 'Месяц', 'Квартал', 'Год'], view: ['Пузыри', 'Список'],
    leg: 'Цвет + размер = % KPI', hint: 'больше = ближе к 100%', st: ['Перевыполняет', 'В графике', 'Отстаёт', 'Под угрозой', 'Критично'], won: 'Сделка выиграна', of: 'от KPI-цели', att: 'Выполнение квоты', tr: 'за 30 дней', m: ['Сумма сделок', 'Квота', 'Выполнение'], items: 'Закрытые сделки',
    ask: 'Спросить Da Vinci...', think: 'Думает...', q: ['Сводка по воронке продаж', 'Топ клиенты по выручке', 'Какие сделки под угрозой?'],
    q0: 'Сколько лидов за неделю?', a0: 'За неделю 34 новых лида: WhatsApp — 21, сайт — 9, звонки — 4.',
    a1: 'Открытых сделок: 23 на 401 800 AZN.', stages: ['Оценка', 'Переговоры', 'Договор', 'Выиграна'], a2: 'Топ-3 по выручке за квартал, AZN:', a3: 'Под угрозой 3 сделки:', why: ['16 дней без активности', 'дата закрытия прошла: 28.11', '12 дней без активности'],
    ent: 'Сущность', deals: 'Сделки', cols: 'Колонки', sel: 'выбрано', f: ['Название сделки', 'Сумма', 'Этап', 'Вероятность', 'Назначено'], fl: 'Фильтры', add: 'Добавить', flt: ['Больше', '50'], grp: 'Группировка', ct: 'Тип графика', charts: ['Таблица', 'Столбчатая', 'Линейная', 'Круговая', 'Площадная'],
    exp: 'Экспорт', save: 'Сохранить отчёт', tot: 'Всего записей', pv: 'Предпросмотр', dt: 'Таблица данных', rows: 'строк', expT: 'Экспорт отчёта', csv: 'Значения, разделённые запятыми', xlsx: 'Таблица XLSX', done: 'Excel (XLSX) · скачан',
    steps: ['KPI-арена', 'Разбор KPI', 'Da Vinci', 'Отчёт', 'Excel'], label: 'Живой пример: KPI-арена, помощник Da Vinci и конструктор отчётов',
  },
  en: {
    tabs: ['KPI Arena', 'Report Builder'], dep: ['Sales', 'Route & Field', 'Support', 'Projects', 'Tasks'], per: ['Day', 'Week', 'Month', 'Quarter', 'Year'], view: ['Bubbles', 'List'],
    leg: 'Colour + size = KPI %', hint: 'bigger = closer to 100%', st: ['Exceeding', 'On track', 'Behind', 'At risk', 'Critical'], won: 'Deal won', of: 'of KPI target', att: 'Quota attainment', tr: 'last 30 days', m: ['Won value', 'Quota', 'Attainment'], items: 'Closed deals',
    ask: 'Ask Da Vinci...', think: 'Thinking...', q: ['Summarize my sales pipeline', 'Top clients by revenue', 'Which deals are at risk?'],
    q0: 'How many leads this week?', a0: '34 new leads this week: WhatsApp 21, website 9, calls 4.',
    a1: 'Open deals: 23, 401,800 AZN in total.', stages: ['Proposal', 'Negotiation', 'Contract', 'Won'], a2: 'Top three by revenue this quarter, AZN:', a3: '3 deals are at risk:', why: ['no activity for 16 days', 'close date passed: 28 Nov', 'no activity for 12 days'],
    ent: 'Entity', deals: 'Deals', cols: 'Columns', sel: 'selected', f: ['Deal Name', 'Value', 'Stage', 'Probability', 'Assigned To'], fl: 'Filters', add: 'Add', flt: ['Greater Than', '50'], grp: 'Group By', ct: 'Chart Type', charts: ['Table', 'Bar Chart', 'Line Chart', 'Pie Chart', 'Area Chart'],
    exp: 'Export', save: 'Save Report', tot: 'Total Records', pv: 'Preview', dt: 'Data Table', rows: 'rows', expT: 'Export Report', csv: 'Comma-separated values', xlsx: 'XLSX spreadsheet', done: 'Excel (XLSX) · downloaded',
    steps: ['KPI Arena', 'KPI detail', 'Da Vinci', 'Report', 'Excel'], label: 'Live sample: the KPI Arena, the Da Vinci assistant and the report builder',
  },
} as const;

const num = (v: number, lang: Lang) => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'en' ? ',' : ' ');
// The product's own scale: critical → red, at risk → orange, behind → amber, on track → green, exceeding → deep green.
const hue = (p: number) => Math.round(p >= 110 ? Math.min(150, 130 + (p - 110) * 0.4) : p >= 90 ? 100 + ((p - 90) / 20) * 30 : p >= 70 ? 42 + ((p - 70) / 20) * 20 : p >= 50 ? 22 + ((p - 50) / 20) * 20 : (p / 50) * 22);
const radius = (p: number) => 18 + 40 * (Math.min(110, p) / 110) ** 1.5;
const status = (p: number) => (p >= 110 ? 0 : p >= 90 ? 1 : p >= 70 ? 2 : p >= 50 ? 3 : 4);
const ST_C = ['hsl(150 75% 45%)', 'hsl(110 70% 45%)', 'hsl(45 80% 50%)', 'hsl(25 85% 52%)', 'hsl(0 80% 52%)'];
const GLYPH = ['M3 7.5l3-3 3 3M3 4.5l3-3 3 3', 'M2 6.5l2.6 2.6L10 3.5', 'M2.5 6h7', 'M2.5 4.5L6 8l3.5-3.5', 'M3 3l6 6M9 3l-6 6'];
const Glyph = ({ s }: { s: number }) => <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true"><path d={GLYPH[s]} fill="none" stroke={ST_C[s]} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const ICON = {
  cup: 'M4 2h8v3a4 4 0 01-8 0zM4 3H2v1a2 2 0 002 2M12 3h2v1a2 2 0 01-2 2M8 9v3M5.5 14h5M6 12h4',
  bars: 'M2.5 13.5v-5M6.2 13.5v-9M9.9 13.5V7M13.5 13.5V2.5',
  send: 'M14 2L7 9M14 2l-4.5 12L7 9 2 6.5z',
  down: 'M8 2v8M4.5 7L8 10.5 11.5 7M2.5 13.5h11',
  save: 'M3 2.5h8l2.5 2.5v8.5h-10.5zM5.5 2.5v3.5h5M5 13.5V9.5h6v4',
  bot: 'M8 1.5v2M3 4h10v8H3zM1.5 7v2.5M14.5 7v2.5M6 7.2v1.4M10 7.2v1.4M6.2 10.2h3.6',
};
const Ico = ({ d, s = 13 }: { d: string; s?: number }) => <svg viewBox="0 0 16 16" width={s} height={s} aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const Sheet = ({ c }: { c: string }) => <svg viewBox="0 0 24 28" width="24" height="28" aria-hidden="true"><path d="M3 1h12l6 6v20H3z" fill="#fff" stroke={c} strokeWidth="1.6" strokeLinejoin="round" /><path d="M15 1v6h6" fill="none" stroke={c} strokeWidth="1.6" strokeLinejoin="round" /><path d="M7 13h10M7 17h10M7 21h10M12 13v8" stroke={c} strokeWidth="1.4" /></svg>;

const TOTAL = 27200;
const STILL = 16800;
const TAU = Math.PI * 2;

export function AnalyticsScene({ lang }: { lang: Lang; variant?: string }) {
  const { ref, t, stopped, toggle, bind } = useSceneClock(TOTAL, STILL);
  const c = T[lang];

  // Arena: the won deal moves one orb. The Arena is hidden from 18.2 s, so the orb goes back for the next loop unseen.
  const grow = t < 19000 ? ease(span(t, 3000, 4400)) : 0;
  const pct = (i: number) => (i === HERO ? ORBS[i].p + 19 * grow : ORBS[i].p);
  const chip = ease(span(t, 2400, 2800)) * (1 - span(t, 5000, 5400));
  const picked = t >= 5600 && t < 10200;
  const ripple = span(t, 5500, 6000);
  const drawer = ease(span(t, 5800, 6300)) * (1 - ease(span(t, 10000, 10400)));
  const heroPct = pct(HERO);
  const amount = QUOTA * 0.85 + DEAL * grow;
  const rank = 1 + ORBS.filter((o, i) => i !== HERO && o.p > heroPct).length;

  // Da Vinci: the question is typed, sent, thought over and answered line by line.
  const back = 1 - ease(span(t, 26300, 26900));
  const q3 = c.q[2];
  const typed = t < 12700 ? q3.slice(0, Math.round(span(t, 10700, 12500) * q3.length)) : '';
  const asked = ease(span(t, 12700, 13000)) * back;
  const thinking = t >= 12950 && t < 14100;
  const ans = [14100, 14700, 15300, 15900].map((a) => ease(span(t, a, a + 350)) * back);

  // Report builder.
  const build = ease(span(t, 17700, 18200)) * (1 - ease(span(t, 26400, 26900)));
  const cols3 = t >= 19000;
  const bars = t >= 20400;
  const barK = ease(span(t, 20500, 21400));
  const dialog = t >= 22500 && t < 23900;
  const file = ease(span(t, 24000, 24400));
  const step = t < 5400 ? 0 : t < 10400 ? 1 : t < 17600 ? 2 : t < 22300 ? 3 : t < 26400 ? 4 : 0;
  const press = (a: number, b = a + 260) => (t > a && t < b ? ' press' : '');
  const shown = cols3 ? [0, 2, 1] : [0, 2];
  const table = (rows: number, hide = 0) => (
    <div className={`an-tbl ${cols3 ? 'c3' : 'c2'}`}>
      {shown.map((f) => <b key={f} className={f === 1 ? 'r' : ''}>{c.f[f]}</b>)}
      {DEALS.slice(0, rows).map(([n, s, v], k) => shown.map((f) => <span key={n + f} className={f === 1 ? 'r' : ''} style={k === rows - 1 && hide ? { opacity: 1 - hide } : undefined}>{f === 0 ? n : f === 2 ? c.stages[s] : num(v, lang)}</span>))}
    </div>
  );
  const tabs = (on: number) => (
    <div className="an-bar">
      <span className={`${on === 0 ? 'on' : ''}${press(26150, 26450)}`}><Ico d={ICON.cup} />{c.tabs[0]}</span>
      <span className={`${on === 1 ? 'on' : ''}${press(17500, 17800)}`}><Ico d={ICON.bars} />{c.tabs[1]}</span>
    </div>
  );
  const sp = TREND.map((v, i) => `${3 + (i / (TREND.length - 1)) * 78},${27 - ((v - 82) / 22) * 24}`).join(' ');

  return (
    <div className="ls" ref={ref} {...bind}>
      <div className="an" role="img" aria-label={c.label} style={{ '--an-b': build.toFixed(3), '--an-f': file.toFixed(3) } as CSSProperties}>
        <div className="an-win">
          <div className="an-v an-arena">
            {tabs(0)}
            <div className="an-ctl">
              <div className="an-seg an-dep">{c.dep.map((d, i) => <span key={d} className={i === 0 ? 'on' : ''}>{d}</span>)}</div>
              <div className="an-seg">{c.per.map((d, i) => <span key={d} className={i === 2 ? 'on' : ''}>{d}</span>)}</div>
              <div className="an-seg an-vw">{c.view.map((d, i) => <span key={d} className={i === 0 ? 'on' : ''}>{d}</span>)}</div>
            </div>
            <div className="an-cv">
              <svg viewBox="0 0 418 352" aria-hidden="true">
                <defs>
                  {ORBS.map((o, i) => { const h = hue(pct(i)); return (
                    <radialGradient key={o.n} id={`an-g${i}`} cx="40%" cy="38%" r="68%"><stop offset="0" stopColor={`hsl(${h} 80% 48%)`} stopOpacity=".05" /><stop offset=".5" stopColor={`hsl(${h} 85% 46%)`} stopOpacity=".22" /><stop offset=".84" stopColor={`hsl(${h} 92% 52%)`} stopOpacity=".74" /><stop offset="1" stopColor={`hsl(${h} 96% 60%)`} stopOpacity=".96" /></radialGradient>
                  ); })}
                  <radialGradient id="an-sheen" cx="33%" cy="24%" r="60%"><stop offset="0" stopColor="#fff" stopOpacity=".34" /><stop offset=".42" stopColor="#fff" stopOpacity=".07" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
                  <linearGradient id="an-depth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".05" /><stop offset=".55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".3" /></linearGradient>
                </defs>
                {ORBS.map((o, i) => {
                  const p = pct(i); const r = radius(p); const h = hue(p); const sel = i === HERO && picked; const inside = r >= 38;
                  const x = o.x + 3.5 * Math.sin((TAU * 3 * t) / TOTAL + o.ph); const y = o.y + 3 * Math.cos((TAU * 4 * t) / TOTAL + o.ph * 1.7);
                  const ps = Math.max(14, Math.min(22, r / 2.5));
                  return (
                    <g key={o.n} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
                      {i === HERO && grow > 0 && grow < 1 && <circle r={r + 6 + 10 * grow} fill="none" stroke={`hsl(${h} 96% 62%)`} strokeWidth="2" opacity={1 - grow} />}
                      <circle r={r} fill="#03050aa8" /><circle r={r} fill={`url(#an-g${i})`} /><circle r={r} fill="url(#an-depth)" /><circle r={r} fill="url(#an-sheen)" />
                      <ellipse cx={-r * 0.3} cy={-r * 0.42} rx={r * 0.26} ry={r * 0.14} fill="#ffffff8c" />
                      <circle r={r} fill="none" stroke={sel ? '#fff' : `hsl(${h} 75% 60%)`} strokeWidth={sel ? 4 : 2.5} style={{ filter: `drop-shadow(0 0 ${Math.max(4, r * 0.14).toFixed(1)}px hsl(${h} 96% 62% / .95)) drop-shadow(0 0 ${Math.max(12, r * 0.5).toFixed(1)}px hsl(${h} 92% 52% / .55))` }} />
                      {i === HERO && ripple > 0 && ripple < 1 && <circle r={r * (0.3 + 0.9 * ripple)} fill="#fff" opacity={0.3 * (1 - ripple)} />}
                      {inside && <text className="an-on" y={-ps * 0.3} textAnchor="middle" fontSize="13" fontWeight="600">{o.n}</text>}
                      <text className="an-on" y={inside ? ps * 0.68 : ps * 0.36} textAnchor="middle" fontSize={ps} fontWeight="800">{Math.round(p)}%</text>
                      {!inside && <text className="an-on" y={r + 15} textAnchor="middle" fontSize="12.5" fontWeight="600" opacity=".9">{o.n}</text>}
                    </g>
                  );
                })}
              </svg>
              <div className="an-chip" style={{ opacity: chip, transform: `translateY(${((chip - 1) * 10).toFixed(1)}px)` }}><i>✓</i><b>{c.won}</b><span>{num(DEAL, lang)} AZN · Aysel M.</span></div>
            </div>
            <div className="an-leg"><div><b>{c.leg}:</b>{c.st.slice(0, 3).map((s, i) => <span key={s}><Glyph s={i} />{s}</span>)}</div><div>{c.st.slice(3).map((s, i) => <span key={s}><Glyph s={i + 3} />{s}</span>)}<em>· {c.hint}</em></div></div>
            <div className="an-dim" style={{ opacity: drawer }} />
            <div className="an-dr" style={{ transform: `translateX(${((1 - drawer) * 104).toFixed(1)}%)` }}>
              <div className="an-who"><i style={{ borderColor: `hsl(${hue(heroPct)} 75% 60%)`, background: `hsl(${hue(heroPct)} 70% 45%)` }}>AM</i><div><b>Aysel M.</b><span>#{rank} · {c.st[status(heroPct)]}</span></div><em>×</em></div>
              <div className="an-big"><b>{Math.round(heroPct)}%</b><span>{c.of}</span></div>
              <div className="an-att"><b>{c.att}</b><span>{num(amount, lang)} / {num(QUOTA, lang)} AZN</span></div>
              <div className="an-sp"><svg viewBox="0 0 84 30" width="84" height="30" aria-hidden="true"><polyline points={sp} fill="none" stroke="hsl(150 60% 40%)" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" /><circle cx="81" cy="3" r="2.4" fill="hsl(150 60% 40%)" /></svg><span><b>+20</b> · {c.tr}</span></div>
              <dl className="an-dl"><div><dt>{c.m[0]}</dt><dd>{num(amount, lang)} AZN</dd></div><div><dt>{c.m[1]}</dt><dd>{num(QUOTA, lang)} AZN</dd></div><div><dt>{c.m[2]}</dt><dd>{Math.round(heroPct)}%</dd></div></dl>
              <div className="an-it">{c.items} · {WON.length}</div>
              <ul className="an-li">{WON.map(([n, v, d], i) => <li key={n} className={i === 0 ? 'new' : ''}><span>{n}</span><b>{num(v, lang)}</b><em>{d}</em></li>)}</ul>
            </div>
          </div>

          <div className="an-v an-build" style={{ opacity: build, visibility: build > 0 ? 'visible' : 'hidden' }}>
            {tabs(1)}
            <div className="an-bb">
              <div className="an-cfg">
                <section><h4>{c.ent}</h4><div className="an-sl">{c.deals}</div></section>
                <section><h4>{c.cols} <em>({cols3 ? 3 : 2} {c.sel})</em></h4><div className="an-chs">{c.f.map((f, i) => { const on = i === 0 || i === 2 || (i === 1 && cols3); return <span key={f} className={`${on ? 'on' : ''}${i === 1 ? press(18800, 19100) : ''}`}>{on && '✓ '}{f}</span>; })}</div></section>
                <section><h4>{c.fl}<u>+ {c.add}</u></h4><div className="an-ft"><span>{c.f[3]}</span><span>{c.flt[0]}</span><span>{c.flt[1]}</span></div></section>
                <section><h4>{c.grp}</h4><div className="an-sl">{c.f[2]}</div></section>
                <section><h4>{c.ct}</h4><div className="an-cts">{c.charts.map((x, i) => <span key={x} className={`${i === (bars ? 1 : 0) ? 'on' : ''}${i === 1 ? press(20200, 20500) : ''}`}>{x}</span>)}</div></section>
              </div>
              <div className="an-out">
                <div className="an-act"><span className={`an-b${press(22250, 22550)}`}><Ico d={ICON.down} s={12} />{c.exp}</span><span className="an-b pr"><Ico d={ICON.save} s={12} />{c.save}</span></div>
                <div className="an-tl"><div><span>{c.tot}</span><b>{REC}</b></div><div><span>{c.cols}</span><b>{cols3 ? 3 : 2}</b></div></div>
                <div className={`an-pv${bars ? '' : ' t'}`}>
                  <h4><Ico d={ICON.bars} />{c.pv}<em>{c.charts[bars ? 1 : 0]}</em></h4>
                  {bars ? (
                    <>
                      <svg className="an-chart" viewBox="0 0 190 116" aria-hidden="true">
                        {[0, 1, 2, 3].map((g) => <g key={g}><path d={`M32 ${108 - g * 32}H188`} stroke="#eef0f2" /><text x="28" y={111.5 - g * 32} textAnchor="end" fontSize="10" fill="#8a929c">{g * 60}k</text></g>)}
                        {BARS.map((v, i) => { const hh = (v / 180000) * 96 * barK; return <g key={i}><rect x={41 + i * 38} y={108 - hh} width="27" height={hh} rx="3" fill={BAR_C[i]} /><text x={54.5 + i * 38} y={103 - hh} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#14181f" opacity={barK}>{Math.round(v / 1000)}k</text></g>; })}
                      </svg>
                      <div className="an-lg">{c.stages.map((x, i) => <span key={x}><i style={{ background: BAR_C[i] }} />{x}</span>)}</div>
                    </>
                  ) : table(11)}
                </div>
                {bars && <div className="an-pv an-dt"><h4>{c.dt} <em>({REC} {c.rows})</em></h4>{table(3, file)}</div>}
                <div className="an-file"><Sheet c="#2563eb" /><div><b>report.xlsx</b><span>{c.done}</span></div></div>
              </div>
            </div>
            <div className={`an-dlg${dialog ? ' on' : ''}`}><div>
              <h4>{c.expT}</h4>
              <div className="an-fm"><span><Sheet c="#16a34a" /><b>CSV</b><em>{c.csv}</em></span><span className={press(23550, 23900).trim()}><Sheet c="#2563eb" /><b>Excel</b><em>{c.xlsx}</em></span></div>
            </div></div>
          </div>
        </div>

        <div className="an-ai">
          <div className="an-ah"><i><Ico d={ICON.bot} s={15} /></i><b>Da Vinci</b><em>×</em></div>
          <div className="an-th">
            <div className="an-u">{c.q0}</div>
            <div className="an-a">{c.a0}</div>
            <div className="an-u">{c.q[0]}</div>
            <div className="an-a"><p>{c.a1}</p><ul>{[0, 1, 2].map((i) => <li key={i}><b>{c.stages[i]}</b> — {PIPE[i * 2]} · {num(PIPE[i * 2 + 1], lang)}</li>)}</ul></div>
            <div className="an-u">{c.q[1]}</div>
            <div className="an-a"><p>{c.a2}</p><ol>{TOP.map(([n, v]) => <li key={n}><b>{n}</b> — {num(v, lang)}</li>)}</ol></div>
            <div className="an-u an-new" style={{ maxHeight: `${(asked * 60).toFixed(1)}px`, opacity: asked, marginTop: `${((asked - 1) * 8).toFixed(1)}px` }}>{q3}</div>
            {thinking && <div className="an-a an-tk"><i />{c.think}</div>}
            <div className="an-a an-new" style={{ maxHeight: `${(ans.reduce((s, k, i) => s + k * (i ? 58 : 36), 0)).toFixed(1)}px`, opacity: ans[0], marginTop: `${((ans[0] - 1) * 8).toFixed(1)}px`, paddingTop: ans[0] ? undefined : 0, paddingBottom: ans[0] ? undefined : 0 }}>
              <p>{c.a3}</p>
              {RISK.map(([n, v], i) => <div key={n} className="an-rk" style={{ opacity: ans[i + 1] }}><b>{n} · {num(v, lang)} AZN</b><span>{c.why[i]}</span></div>)}
            </div>
          </div>
          <div className="an-in"><div className={typed ? 'act' : ''}>{typed ? <>{typed}<i /></> : <span>{c.ask}</span>}</div><em className={press(12550, 12850).trim()}><Ico d={ICON.send} s={14} /></em></div>
        </div>
      </div>
      <SceneFoot lang={lang} steps={c.steps} step={step} stopped={stopped} toggle={toggle} />
    </div>
  );
}
