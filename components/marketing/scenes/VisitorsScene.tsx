'use client';

import type { Lang } from '@/lib/product-map';
import { SceneFoot } from './SceneFoot';
import { ease, span, useSceneClock } from './useSceneClock';

/**
 * Visitor analytics, live: the entrance camera in the branch next to the customer's cabinet.
 * A person crosses the line drawn across the passage, the mini PC counts it and only the number goes to
 * the cabinet: «entered today» and the bar of the current hour grow. An exit is counted separately and
 * does not add an entry. Then the camera drops: an incident opens, the hour is hatched «no data» (not a
 * zero) and the incident closes by itself when video is back. Then Reports → Locations and the Excel file.
 * Every label is the cabinet's own string (az/ru/en). No faces, no age or gender, nobody is recognised.
 */

const T = {
  az: { brand: ['Ziyarətçi', 'analitikası'], look: 'Baxmaq', nav: ['İcmal', 'Məkanlar', 'Hesabatlar', 'Problemlər'], date: '5 dekabr', upd: 'yeniləndi', h1: 'Bu gün neçə nəfər gəldi', k1: 'Bu gün daxil olub', full: 'məlumat tam', proven: 'vaxtın yoxlanılıb', vsY: 'dünənə', k2: 'Bu günün pik saatı', usual: ['52 daxil olub', 'adətən bu saatda 47'], k3: '{t}-dək gözlənilən', rIn: 'adi hədlərdə', rBelow: 'adidən az', basis: 'keçən 3 eyni həftə günü üzrə', k4: 'Dünən bu saata qədər', byHour: 'Saatlar üzrə girişlər', lg: ['bu gün', 'dünən', 'saat hələ gedir', 'gözlənilən dəhliz'], nodata: 'məlumat yoxdur', blank: 'Boş xana sıfır ziyarət demək deyil.', journal: 'İnsident jurnalı', kinds: ['Kamera video vermir', 'Mini-PK ilə əlaqə yoxdur', 'Video kəsilir'], when: ['bu gün', '2 dekabr', '28 noyabr'], open: 'Açıq', rec: 'Bərpa olunub', ent: 'Giriş 1', pc: 'Mini-PK', counting: 'Sayır', in: 'Daxil olub', out: 'Çıxıb', priv: 'Video filialdan çıxmır, serverə yalnız rəqəmlər göndərilir.', inside: 'içəri', rep: 'Dövr üzrə rəqəmlər', period: 'Son 7 gün', tabs: ['Xülasə', 'Saatlar üzrə', 'Trend', 'Məkanlar'], q: 'Hansı məkan güclüdür — yalnız müqayisə oluna bilən günlər üzrə.', rank: 'Reytinq: gündə orta giriş', rankNote: 'yalnız vaxtın ≥ 95%-i yoxlanılmış günlər', perDay: 'gündə {n}', days: '{n} gün məlumatla', not: 'Reytinqə daxil deyil:', noDays: 'yoxlanılmış gün yoxdur', zero: 'Onlara sıfır qoymuruq.', all: 'Bütün məkanlar', th: ['Yer', 'Məkan', 'Daxil olub', 'Çıxıb', 'Gündə orta', 'Pik saat'], ofN: '{r} / 3', excel: 'Excel yüklə', same: 'Eyni rəqəmlər Excel faylındadır.', fileS: '3 məkan · 7 gün', steps: ['Sayım', 'Kamera susur', 'Bərpa', 'Reytinq', 'Excel'], label: 'Canlı nümunə: girişdəki kamera xətti keçənləri sayır, kabinetə yalnız rəqəmlər gəlir' },
  ru: { brand: ['Анализ', 'посетителей'], look: 'Смотреть', nav: ['Обзор', 'Точки', 'Отчёты', 'Проблемы'], date: '5 декабря', upd: 'обновлено', h1: 'Сколько людей пришло сегодня', k1: 'Вошли сегодня', full: 'данные полные', proven: 'времени проверено', vsY: 'ко вчера', k2: 'Пиковый час сегодня', usual: ['52 вошли', 'обычно в этот час 47'], k3: 'Ожидалось к {t}', rIn: 'в обычных пределах', rBelow: 'меньше обычного', basis: 'по 3 прошлым таким же дням недели', k4: 'Вчера к этому часу', byHour: 'Входы по часам', lg: ['сегодня', 'вчера', 'час ещё идёт', 'ожидаемый коридор'], nodata: 'нет данных', blank: 'Пустая ячейка не означает нулевую посещаемость.', journal: 'Журнал инцидентов', kinds: ['Камера не передаёт видео', 'Нет связи с мини-ПК', 'Видео прерывается'], when: ['сегодня', '2 декабря', '28 ноября'], open: 'Открыт', rec: 'Восстановлен', ent: 'Вход 1', pc: 'Мини-ПК', counting: 'Считает', in: 'Вошли', out: 'Вышли', priv: 'Видео не покидает филиал, на сервер уходят только цифры.', inside: 'внутри', rep: 'Цифры за период', period: 'Последние 7 дней', tabs: ['Сводка', 'По часам', 'Тренд', 'Точки'], q: 'Какая точка сильнее — только по сопоставимым дням.', rank: 'Рейтинг: в среднем за день', rankNote: 'только дни, где проверено ≥ 95% времени', perDay: '{n} в день', days: '{n} дн. с данными', not: 'В рейтинг не вошли:', noDays: 'нет проверенных дней', zero: 'Ноль им не ставим.', all: 'Все точки', th: ['Место', 'Точка', 'Вошли', 'Вышли', 'В среднем за день', 'Пиковый час'], ofN: '{r} из 3', excel: 'Скачать Excel', same: 'Те же цифры — в файле Excel.', fileS: '3 точки · 7 дней', steps: ['Подсчёт', 'Камера молчит', 'Восстановлен', 'Рейтинг', 'Excel'], label: 'Живой пример: камера у входа считает тех, кто пересёк линию, в кабинет уходят только цифры' },
  en: { brand: ['Visitor', 'analytics'], look: 'View', nav: ['Overview', 'Locations', 'Reports', 'Problems'], date: '5 December', upd: 'updated', h1: 'How many people came today', k1: 'Entered today', full: 'data complete', proven: 'of the time verified', vsY: 'vs yesterday', k2: 'Peak hour today', usual: ['52 entered', 'usually 47 in this hour'], k3: 'Expected by {t}', rIn: 'within the usual range', rBelow: 'below usual', basis: 'from 3 past same weekdays', k4: 'Yesterday by this hour', byHour: 'Entries by hour', lg: ['today', 'yesterday', 'hour in progress', 'expected range'], nodata: 'no data', blank: 'Blank cells do not mean zero visitors.', journal: 'Incident journal', kinds: ['Camera sends no video', 'No contact with mini PC', 'Video keeps breaking'], when: ['today', '2 December', '28 November'], open: 'Open', rec: 'Recovered', ent: 'Entrance 1', pc: 'Mini PC', counting: 'Counting', in: 'Entered', out: 'Left', priv: 'Video stays in the branch; only numbers reach the server.', inside: 'inside', rep: 'Figures for a period', period: 'Last 7 days', tabs: ['Summary', 'By hour', 'Trend', 'Locations'], q: 'Which location is stronger — on comparable days only.', rank: 'Ranking: average per day', rankNote: 'only days with ≥ 95% of the time verified', perDay: '{n} per day', days: '{n} days with data', not: 'Not ranked:', noDays: 'no verified days', zero: 'They are not shown as zero.', all: 'All locations', th: ['Place', 'Location', 'Entered', 'Left', 'Average per day', 'Peak hour'], ofN: '{r} of 3', excel: 'Download Excel', same: 'The same figures are in the Excel file.', fileS: '3 locations · 7 days', steps: ['Count', 'Camera down', 'Recovered', 'Ranking', 'Excel'], label: 'Live sample: the entrance camera counts who crosses the line, only numbers reach the cabinet' },
} as const;

const SITE = 'Mərkəz filialı';
const SITES = [
  { n: SITE, avg: 412, d: 6, inn: '2 472', out: '2 455', peak: '12:00–13:00' },
  { n: 'Sahil filialı', avg: 340, d: 7, inn: '2 380', out: '2 371', peak: '18:00–19:00' },
  { n: 'Gənclik filialı', avg: 287, d: 7, inn: '2 009', out: '1 998', peak: '13:00–14:00' },
];
const OLD = [{ k: 1, s: 'Sahil filialı', w: 1, at: '09:12' }, { k: 2, s: 'Gənclik filialı', w: 2, at: '17:40' }];

// The hourly chart, 09:00–20:00: yesterday, the expected corridor, and today up to 14:00.
const YDAY = [26, 38, 41, 49, 46, 39, 35, 31, 37, 44, 33, 21];
const LOW = [22, 32, 36, 43, 41, 34, 30, 27, 32, 38, 28, 17];
const HIGH = [32, 44, 50, 58, 55, 47, 42, 38, 45, 52, 40, 26];
const TODAY = [28, 36, 44, 52, 50];
const TOP = 62;

const TOTAL = 27500;
const STILL = 12900;
const DOWN = 7900;
const BACK = 11600;
const REPORTS = 15000;
const EXCEL = 21000;

// People at the entrance: `out` walks from the shop to the door. A walk that starts near the end of the loop
// continues at its beginning, so the frame is never empty at t = 0.
type Walk = { t0: number; dur: number; lane: number; c: string; h: string; out?: boolean };
const WALKS: Walk[] = [
  { t0: 700, dur: 3000, lane: -0.9, c: '#35507a', h: '#2e2420' },
  { t0: 2700, dur: 3200, lane: 0.9, c: '#8f5d3f', h: '#1f1a17', out: true },
  { t0: 3000, dur: 3000, lane: -0.25, c: '#b98a2e', h: '#4d3626' },
  { t0: 4900, dur: 2900, lane: 0.5, c: '#6f7d8c', h: '#2b2b2b' },
  { t0: 12000, dur: 3000, lane: -0.6, c: '#7a4b6c', h: '#3a2a20' },
  { t0: 13300, dur: 3200, lane: 0.85, c: '#3f6f5e', h: '#1f1a17', out: true },
  { t0: 16200, dur: 3000, lane: 0.2, c: '#35507a', h: '#4d3626' },
  { t0: 19000, dur: 3000, lane: -0.8, c: '#a3553f', h: '#2b2b2b' },
  { t0: 20400, dur: 3200, lane: 0.9, c: '#6f7d8c', h: '#2e2420', out: true },
  { t0: 23400, dur: 3000, lane: -0.35, c: '#b98a2e', h: '#1f1a17' },
  { t0: 26000, dur: 3000, lane: 0.75, c: '#35507a', h: '#3a2a20', out: true },
];
const KX = 0.254; // where along the walk the feet are on the line
const crossAt = (w: Walk) => (w.t0 + w.dur * (w.out ? 1 - KX : KX)) % TOTAL;
const INS = WALKS.filter((w) => !w.out).map(crossAt);
const OUTS = WALKS.filter((w) => w.out).map(crossAt);
const FLY = 650;
const upTo = (list: number[], t: number) => list.filter((x) => x <= t).length;
const pad = (v: number) => String(v).padStart(2, '0');

function Person({ w, k, tt, hit }: { w: Walk; k: number; tt: number; hit: boolean }) {
  const s = 0.5 + 0.85 * k;
  const sw = Math.sin(tt / 150) * 3.2;
  return (
    <g transform={`translate(${(100 + w.lane * k * 46).toFixed(1)} ${(70 + k * 230).toFixed(1)}) scale(${s.toFixed(3)})`}>
      <ellipse cx="0" cy="31" rx="15" ry="5" fill="#1b232c" opacity=".18" />
      <rect x={-8 + sw} y="14" width="7" height="17" rx="3.5" fill="#2c3440" />
      <rect x={1 - sw} y="14" width="7" height="17" rx="3.5" fill="#2c3440" />
      <rect x="-11" y="-8" width="22" height="27" rx="9" fill={w.c} />
      <rect x={-15} y={-5 - sw * 0.5} width="6" height="17" rx="3" fill={w.c} />
      <rect x={9} y={-5 + sw * 0.5} width="6" height="17" rx="3" fill={w.c} />
      <circle cx="0" cy="-16" r="8.5" fill="#e3c4a4" />
      <path d={w.out ? 'M-8.5 -16a8.5 8.5 0 0117 0v2.5a8.5 6 0 01-17 0z' : 'M-8.5 -16a8.5 8.5 0 0117 0a8.5 3 0 00-17 0z'} fill={w.h} />
      <rect className={`va-box ${hit ? (w.out ? 'out' : 'in') : ''}`} x="-18" y="-28" width="36" height="64" rx="5" />
    </g>
  );
}

export function VisitorsScene({ lang }: { lang: Lang; variant?: string }) {
  const { ref, t, stopped, toggle, bind } = useSceneClock(TOTAL, STILL);
  const c = T[lang];
  const sp = lang === 'en' ? ',' : ' ';

  const dark = span(t, DOWN, DOWN + 300) - span(t, BACK, BACK + 300);
  const down = t >= DOWN && t < BACK;
  const roll = span(t, 8600, 11000); // the cabinet's clock runs 14:59 → 15:41 while the camera is silent
  const late = roll > 0;
  const mins = t < DOWN + 400 ? 58 : 59 + Math.round(roll * 42);
  const hm = `${14 + Math.floor(mins / 60)}:${pad(mins % 60)}`;
  const osd = t < BACK ? `14:58:${pad(Math.min(59, 52 + Math.floor(t / 1000)))}` : `15:41:${pad(Math.floor((t - BACK) / 1000) % 60)}`;

  const ins = upTo(INS, t);
  const outs = upTo(OUTS, t);
  const hits = INS.map((x) => x + FLY);
  const landed = upTo(hits, t);
  const entered = 248 + landed;
  const lastHit = Math.max(0, ...hits.filter((x) => x <= t));
  const bump = landed && t < REPORTS ? 1 - span(t, lastHit, lastHit + 600) : 0;
  const lo = Math.round(230 + 26 * roll);
  const hi = Math.round(270 + 28 * roll);
  const yBy = Math.round(236 + 27 * roll);
  const diff = ((entered - yBy) / yBy) * 100;
  const h14 = Math.min(41, 38 + landed);

  const page = t >= REPORTS ? 1 : 0;
  const incident = t >= DOWN + 400;
  const recovered = t >= BACK + 300;
  const rowIn = ease(span(t, DOWN + 400, DOWN + 900));
  const file = ease(span(t, EXCEL + 200, EXCEL + 700)) * (1 - span(t, TOTAL - 800, TOTAL - 200));
  const step = t < DOWN ? 0 : t < BACK ? 1 : t < REPORTS ? 2 : t < EXCEL ? 3 : 4;
  const lineHit = INS.some((x) => t >= x && t < x + 450) ? 'in' : OUTS.some((x) => t >= x && t < x + 450) ? 'out' : '';

  const people = WALKS.flatMap((w) => {
    const tt = t >= w.t0 ? t - w.t0 : t + TOTAL - w.t0;
    if (tt > w.dur) return [];
    const k = w.out ? 1 - tt / w.dur : tt / w.dur;
    const x = crossAt(w);
    const since = t >= x ? t - x : t + TOTAL - x;
    return [{ w, k, tt, hit: since < 600 && (w.out ? k < KX : k > KX) }];
  }).sort((a, b) => a.k - b.k);
  const flights = [
    ...INS.filter((x) => t >= x && t < x + FLY && x < REPORTS - FLY).map((x) => ({ x, kind: 'in' })),
    ...OUTS.filter((x) => t >= x && t < x + FLY).map((x) => ({ x, kind: 'out' })),
  ];
  const quality = (ok: boolean, text: string) => <small className={ok ? 'ok' : 'warn'}><i />{text}</small>;

  return (
    <div className="ls" ref={ref} {...bind}>
      <div className="va" role="img" aria-label={c.label}>
        <div className="va-win">
          <div className="va-side">
            <div className="va-brand"><i><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 15V9M8 15V5M13 15v-4M17 15V7" fill="none" stroke="#80cfcd" strokeWidth="2.2" strokeLinecap="round" /></svg></i><b>{c.brand[0]}<br />{c.brand[1]}</b></div>
            <div className="va-nl">{c.look}</div>
            {c.nav.map((x, i) => (
              <div key={x} className={`va-ni ${(i === 0 && !page) || (i === 2 && page) ? 'on' : ''} ${(i === 2 && t > REPORTS - 300 && t < REPORTS) || (i === 0 && t > TOTAL - 300) ? 'press' : ''}`}>{x}{i === 3 && incident && !recovered && <em>1</em>}</div>
            ))}
          </div>

          <div className="va-main">
            <div className={`va-page ${page === 0 ? 'on' : ''}`}>
              <div className="va-head"><div><p>{SITE} · {c.date} · {c.upd} {hm}</p><h3>{c.h1}</h3></div></div>
              <div className="va-kpis">
                <div className={bump > 0 ? 'hit' : ''}>
                  <span>{c.k1}</span>
                  <b style={{ transform: `scale(${(1 + bump * 0.14).toFixed(3)})` }}>{entered}</b>
                  {late ? quality(false, `${(100 - 4.5 * roll).toFixed(1)}% ${c.proven}`) : quality(true, c.full)}
                  <small className={diff >= 0 ? 'up' : 'dn'}>{diff >= 0 ? '▲ +' : '▼ −'}{Math.abs(diff).toFixed(1)}% · {c.vsY}</small>
                </div>
                <div><span>{c.k2}</span><b className="txt">12:00–13:00</b><small>{c.usual[0]} ·</small><small>{c.usual[1]}</small></div>
                <div><span>{c.k3.replace('{t}', hm)}</span><b className="txt">{lo}–{hi}</b>{quality(entered >= lo, `${entered} · ${entered >= lo ? c.rIn : c.rBelow}`)}<small className="va-basis">{c.basis}</small></div>
                <div><span>{c.k4} {hm}</span><b>{yBy}</b>{quality(true, c.full)}</div>
              </div>
              <div className="va-chart">
                <div className="va-ch"><b>{c.byHour}</b></div>
                <div className="va-lg"><span><i className="t" />{c.lg[0]}</span><span><i className="y" />{c.lg[1]}</span><span><i className="r" />{c.lg[2]}</span><span><i className="b" />{c.lg[3]}</span></div>
                <div className="va-plot">
                  {YDAY.map((y, i) => {
                    const now = late ? i === 6 : i === 5;
                    const v = i < 5 ? TODAY[i] : i === 5 ? h14 : 0;
                    return (
                      <div key={i} className="va-slot">
                        <i className="va-band" style={{ bottom: `${(LOW[i] / TOP) * 100}%`, height: `${((HIGH[i] - LOW[i]) / TOP) * 100}%` }} />
                        <i className="va-y" style={{ height: `${(y / TOP) * 100}%` }} />
                        {v > 0 && <i className={`va-t ${now ? 'run' : ''}`} style={{ height: `${(v / TOP) * 100}%` }}>{(i === 3 || i === 5) && <u>{v}</u>}</i>}
                        {late && i === 6 && <i className="va-gap" style={{ opacity: span(roll, 0.02, 0.2) }}><u>{c.nodata}</u></i>}
                      </div>
                    );
                  })}
                </div>
                <div className="va-xs">{YDAY.map((_, i) => <span key={i} className={(late ? i === 6 : i === 5) ? 'now' : ''}>{pad(9 + i)}</span>)}</div>
                <p className="va-fn">{c.blank}</p>
              </div>
              <div className="va-jr">
                <div className="va-ch"><b>{c.journal}</b></div>
                <div className="va-rows"><div style={{ transform: `translateY(calc(var(--va-row) * ${(rowIn - 1).toFixed(3)}))` }}>
                  <div className={`va-inc ${incident && !recovered ? 'new' : ''}`}><div><b>{c.kinds[0]}</b><span>{SITE} · {c.ent} · {c.when[0]} 14:59</span></div><em className={recovered ? 'rec' : 'open'}>{recovered ? c.rec : c.open}</em></div>
                  {OLD.map((o) => <div key={o.k} className="va-inc"><div><b>{c.kinds[o.k]}</b><span>{o.s} · {c.when[o.w]} {o.at}</span></div><em className="rec">{c.rec}</em></div>)}
                </div></div>
              </div>
            </div>

            <div className={`va-page ${page === 1 ? 'on' : ''}`}>
              <div className="va-head"><div><p>{c.period} · 29.11 – 05.12</p><h3>{c.rep}</h3></div><span className={`va-btn ${t > EXCEL - 300 && t < EXCEL ? 'press' : ''}`}>{c.excel}</span></div>
              <div className="va-tabs">{c.tabs.map((x, i) => <span key={x} className={i === 3 ? 'on' : ''}>{x}</span>)}</div>
              <p className="va-q">{c.q}</p>
              <div className="va-panel">
                <div className="va-ch"><b>{c.rank}</b><span>{c.rankNote}</span></div>
                {SITES.map((s, i) => (
                  <div key={s.n} className="va-rank"><b>{i + 1}</b><span>{s.n}</span><div><i style={{ width: `${(s.avg / SITES[0].avg) * 100}%` }}>{c.perDay.replace('{n}', String(s.avg))}</i></div><em>{c.days.replace('{n}', String(s.d))}</em></div>
                ))}
                <p className="va-out">{c.not} <b>Xəzər filialı</b> — {c.noDays}. {c.zero}</p>
              </div>
              <div className="va-panel">
                <div className="va-ch"><b>{c.all}</b></div>
                <div className="va-tr va-th">{c.th.map((x) => <span key={x}>{x}</span>)}</div>
                {SITES.map((s, i) => <div key={s.n} className="va-tr"><span>{c.ofN.replace('{r}', String(i + 1))}</span><span>{s.n}</span><span>{s.inn.replace(' ', sp)}</span><span>{s.out.replace(' ', sp)}</span><span>{s.avg}</span><span>{s.peak}</span></div>)}
              </div>
              <p className="va-same" style={{ opacity: 1 - file }}>{c.same}</p>
            </div>
          </div>
        </div>

        <div className="va-file" style={{ opacity: file, transform: `translateY(${((1 - file) * 14).toFixed(1)}px)` }} aria-hidden={file < 0.5}>
          <i>XLSX</i><div><b>visitor-report-0512.xlsx</b><span>{c.fileS} · ✓</span></div>
        </div>

        <div className="va-cam">
          <div className="va-vid">
            <svg viewBox="0 0 200 233" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <defs>
                <linearGradient id="va-floor" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#d8d2c6" /><stop offset="1" stopColor="#ece7dd" /></linearGradient>
                <linearGradient id="va-sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#cfe6f5" /><stop offset="1" stopColor="#f3f8fb" /></linearGradient>
                <radialGradient id="va-vig" cx=".5" cy=".5" r=".75"><stop offset=".6" stopColor="#0b1118" stopOpacity="0" /><stop offset="1" stopColor="#0b1118" stopOpacity=".42" /></radialGradient>
              </defs>
              <rect width="200" height="82" fill="#bfc7cf" /><rect y="62" width="200" height="20" fill="#b3bcc5" />
              <rect x="60" y="10" width="80" height="72" fill="url(#va-sky)" /><rect x="66" y="30" width="24" height="30" fill="#c2ccd4" /><rect x="96" y="22" width="40" height="38" fill="#b5c1ca" /><rect x="60" y="58" width="80" height="24" fill="#d2d6d8" /><rect x="60" y="66" width="80" height="2" fill="#bcc2c6" />
              <path d="M58 82V8h84v74" fill="none" stroke="#45505b" strokeWidth="4" /><path d="M58 10 44 17v65h14zM142 10l14 7v65h-14z" fill="#a9cbe0" fillOpacity=".5" stroke="#45505b" strokeWidth="1.5" />
              <rect y="82" width="200" height="174" fill="url(#va-floor)" />
              <g stroke="#cfc8ba" strokeWidth="1">{[-140, -80, -20, 40, 100, 160, 220, 280, 340].map((bx) => <path key={bx} d={`M${(100 + (bx - 100) * 0.23).toFixed(1)} 82L${bx} 256`} />)}{[96, 116, 143, 178, 222].map((y) => <path key={y} d={`M0 ${y}H200`} />)}</g>
              <path d="M62 84h76l5 13H57z" fill="#5d646d" />
              <path d="M0 100l26-8 6 164H0z" fill="#6b5a48" /><path d="M0 100l26-8v10L0 112z" fill="#8a7660" />{[118, 150, 190, 232].map((y, i) => <g key={y}><path d={`M0 ${y + 22}l${27 + i}-${3 - i * 0.5}v4L0 ${y + 27}z`} fill="#4f4235" />{[0, 1, 2].map((j) => <rect key={j} x={1 + j * (8 + i * 0.6)} y={y + 4 - j} width={7 + i * 0.5} height={17} rx="1.5" fill={['#f65316', '#2f6fd6', '#f2b705', '#1d7a55', '#c43b6b'][(i + j * 2) % 5]} />)}</g>)}
              <path d="M200 112l-24-8-6 152h30z" fill="#9aa5b0" /><path d="M200 112l-24-8-2 12 26 9z" fill="#c9d1d8" /><rect x="183" y="92" width="11" height="15" rx="2" fill="#2c3440" />
              <g className={`va-line ${lineHit}`}><path d="M24 150H176" stroke="#fff" strokeWidth="5.5" strokeLinecap="round" /><path className="l" d="M24 150H176" strokeWidth="2.6" strokeLinecap="round" /><circle className="p" cx="24" cy="150" r="4.5" /><circle className="p" cx="176" cy="150" r="4.5" /><path d="M100 153v17" stroke="#fff" strokeWidth="1.6" strokeDasharray="3 2.5" /><circle cx="100" cy="174" r="4" fill="#ffd166" stroke="#fff" strokeWidth="1.5" /></g>
              <g><rect x="108" y="165" width={c.inside.length * 6.3 + 12} height="17" rx="8.5" fill="#0b1e2d" fillOpacity=".78" /><text x="114" y="177.5" fontSize="10.6" fontWeight="700" fill="#fff">{c.inside}</text></g>
              {people.map((p) => <Person key={p.w.t0} {...p} />)}
              <rect width="200" height="256" fill="url(#va-vig)" />
              <g fontSize="10.6" fontWeight="700" fill="#fff" style={{ fontVariantNumeric: 'tabular-nums' }}><rect x="6" y="6" width={c.ent.length * 6.2 + 24} height="18" rx="5" fill="#0b1118" fillOpacity=".62" /><circle cx="15" cy="15" r="3.2" fill="#ff5a4d" /><text x="23" y="19">{c.ent}</text><rect x="6" y="209" width="130" height="18" rx="5" fill="#0b1118" fillOpacity=".62" /><text x="12" y="222">05.12.2026 {osd}</text></g>
              <rect width="200" height="256" fill="#0a0e13" opacity={dark} />
            </svg>
            <div className="va-lost" style={{ opacity: dark }} aria-hidden={!down}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h11a2 2 0 012 2v1.5l5-3v9l-5-3V15a2 2 0 01-2 2H5a2 2 0 01-2-2zM3 3l18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg><b>{c.kinds[0]}</b><span>{SITE} · {c.ent}</span></div>
          </div>
          <div className="va-pc">
            <div className="va-ps">{!down && <b>{c.pc}</b>}<span className={down ? 'bad' : 'ok'}>{down ? c.kinds[0] : c.counting}</span></div>
            <div className="va-cnt"><div><span>{c.in}</span><b>{248 + ins}</b></div><div><span>{c.out}</span><b>{229 + outs}</b></div></div>
            <p>{c.priv}</p>
          </div>
        </div>

        {flights.map((f) => {
          const k = ease(span(t, f.x, f.x + FLY));
          return <span key={f.kind + f.x} className={`va-fly ${f.kind}`} style={{ ['--k' as string]: k.toFixed(3), ['--a' as string]: Math.sin(k * Math.PI).toFixed(3), opacity: Math.min(1, k * 8, (1 - k) * 5) }}>+1</span>;
        })}
      </div>
      <SceneFoot lang={lang} steps={c.steps} step={step} stopped={stopped} toggle={toggle} />
    </div>
  );
}
