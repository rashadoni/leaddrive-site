'use client';

import type { Lang } from '@/lib/product-map';
import { SceneFoot } from './SceneFoot';
import { ease, span, useSceneClock } from './useSceneClock';

/**
 * Field orders, live: the manager's map and the agent's phone running one day side by side.
 * The agent drives stop to stop, the geofence confirms the arrival, the phone takes the shelf photo,
 * the photo lands on the map and in the manager's queue, and the manager accepts it.
 * Owner, 2026-12-04: the page must show the map, the movement, the agents' photos and the mobile app,
 * not a calendar that reads like a task manager. All names, shops and figures are made up.
 */

type Photo = 'shelf' | 'fridge' | 'meter';
type Stop = { p: [number, number]; n: string; a: string; t: string; ph: Photo };

const DAY: Record<'retail' | 'utility', Stop[]> = {
  retail: [
    { p: [60, 150], n: 'Market «Bərəkət»', a: 'Yasamal, Şərifzadə küç.', t: '09:00', ph: 'shelf' },
    { p: [212, 256], n: 'Market «Günəş»', a: 'Nəsimi, Füzuli küç.', t: '09:40', ph: 'shelf' },
    { p: [299, 168], n: 'Kafe «Çay evi»', a: 'Nərimanov, Təbriz küç.', t: '10:30', ph: 'fridge' },
    { p: [362, 300], n: 'Mağaza «Ev üçün»', a: 'Xətai, Babək pr.', t: '11:20', ph: 'shelf' },
    { p: [262, 380], n: 'Market «Səma»', a: 'Xətai, Nobel pr.', t: '12:10', ph: 'fridge' },
  ],
  utility: [
    { p: [60, 150], n: 'Şərifzadə 14, mən. 22', a: 'Yasamal', t: '09:00', ph: 'meter' },
    { p: [212, 256], n: 'Füzuli 61, mən. 8', a: 'Nəsimi', t: '09:40', ph: 'meter' },
    { p: [299, 168], n: 'Təbriz 23, mən. 40', a: 'Nərimanov', t: '10:30', ph: 'meter' },
    { p: [362, 300], n: 'Babək pr. 7, mən. 15', a: 'Xətai', t: '11:20', ph: 'meter' },
    { p: [262, 380], n: 'Nobel pr. 33, mən. 3', a: 'Xətai', t: '12:10', ph: 'meter' },
  ],
};
const WAY: [number, number][][] = [[[166, 150], [169, 256]], [[301, 257]], [[300, 160], [362, 156]], [[363, 378]]];
const KM = ['2.8', '4.1', '6.5', '7.9'];
const MIN = [7, 9, 8, 6];
const GPS = [11, 14, 9, 17];

const T = {
  az: { mt: 'Canlı xəritə', live: 'canlı', vis: 'Vizit', pho: 'Foto', who: [['Elvin R.', 'yolda', 'vizitdə'], ['Kamran Q.', 'vizitdə'], ['Tural M.', 'fasilə · yer yazılmır']], day: 'Cümə, 5 dekabr', today: 'Bu gün', tabs: ['Bu gün', 'Marşrut', 'Müştərilər', 'Mən'], next: 'Növbəti nöqtə', later: 'Sonra', drive: 'Yoldadır', min: 'dəq', sms: ['Müştəriyə keçid getdi:', 'agent yoldadır, ~{m} dəq'], fence: 'Geozonadasınız · {d} m', start: 'Vizitə başla', cam: { shelf: 'Rəf fotosu', fridge: 'Soyuducu fotosu', meter: 'Sayğac fotosu' }, sent: 'Foto göndərildi', sentS: 'GPS ✓ · tarix və vaxt yazıldı', toast: 'Yeni fotohesabat', ok: 'Təsdiqlə', okd: 'Təsdiqləndi ✓', end: 'Gün bitdi · 5/5 vizit', endS: 'Bütün fotolar rəhbərdədir', steps: ['Yolda', 'Geozona', 'Foto', 'Rəhbər görür'], label: 'Canlı nümunə: rəhbərin xəritəsi və agentin telefonu' },
  ru: { mt: 'Живая карта', live: 'онлайн', vis: 'Визиты', pho: 'Фото', who: [['Эльвин Р.', 'в пути', 'на визите'], ['Камран Г.', 'на визите'], ['Турал М.', 'перерыв · место не пишется']], day: 'Пятница, 5 декабря', today: 'Сегодня', tabs: ['Сегодня', 'Маршрут', 'Клиенты', 'Я'], next: 'Следующая точка', later: 'Дальше', drive: 'В пути', min: 'мин', sms: ['Клиенту ушла ссылка:', 'агент едет, ~{m} мин'], fence: 'Вы в геозоне · {d} м', start: 'Начать визит', cam: { shelf: 'Фото полки', fridge: 'Фото холодильника', meter: 'Фото счётчика' }, sent: 'Фото отправлено', sentS: 'GPS ✓ · дата и время записаны', toast: 'Новый фотоотчёт', ok: 'Принять', okd: 'Принято ✓', end: 'День закрыт · 5/5 визитов', endS: 'Все фото у руководителя', steps: ['В пути', 'Геозона', 'Фото', 'Видит руководитель'], label: 'Живой пример: карта руководителя и телефон агента' },
  en: { mt: 'Live map', live: 'live', vis: 'Visits', pho: 'Photos', who: [['Elvin R.', 'on the road', 'on a visit'], ['Kamran G.', 'on a visit'], ['Tural M.', 'on a break · no location kept']], day: 'Friday, 5 December', today: 'Today', tabs: ['Today', 'Route', 'Customers', 'Me'], next: 'Next stop', later: 'Later', drive: 'On the way', min: 'min', sms: ['Customer got a link:', 'your agent is ~{m} min away'], fence: 'Inside the geofence · {d} m', start: 'Start visit', cam: { shelf: 'Shelf photo', fridge: 'Fridge photo', meter: 'Meter photo' }, sent: 'Photo sent', sentS: 'GPS ✓ · date and time stamped', toast: 'New photo report', ok: 'Accept', okd: 'Accepted ✓', end: 'Day closed · 5/5 visits', endS: 'Every photo is with the manager', steps: ['On the way', 'Geofence', 'Photo', 'Manager sees it'], label: 'Live sample: the manager’s map and the agent’s phone' },
} as const;

// Seeded city: the same blocks on the server and in the browser.
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const BLOCKS: { x: number; y: number; w: number; h: number; c: string }[] = [];
for (let gx = 0; gx < 600; gx += 34) for (let gy = 0; gy < 470; gy += 30) { if (rnd() < 0.28) continue; BLOCKS.push({ x: gx + 4 + rnd() * 6, y: gy + 4 + rnd() * 6, w: 16 + rnd() * 12, h: 12 + rnd() * 12, c: rnd() > 0.5 ? '#e7e3da' : '#ebe8e0' }); }
const TREES = Array.from({ length: 26 }, (_, i) => ({ cx: [236, 350][i % 2] + (rnd() - 0.5) * 70, cy: [96, 420][i % 2] + (rnd() - 0.5) * 34, r: 3 + rnd() * 3 }));
const ROADS: [string, number][] = [['M-10 150 C150 146 300 160 610 140', 15], ['M-10 257 C200 254 360 260 610 250', 13], ['M120 380 C220 378 330 382 610 374', 11], ['M166 -10 L172 480', 14], ['M300 -10 C297 150 303 300 300 480', 13], ['M362 -10 C359 150 365 300 363 480', 13], ['M430 -10 L600 300', 10], ['M-10 60 L170 52', 7], ['M-10 320 L300 318', 7], ['M230 -10 L238 480', 6], ['M470 -10 L470 480', 6]];
const SHELF = (() => { const C = ['#f65316', '#2f6fd6', '#f2b705', '#1d7a55', '#c43b6b', '#7a5bd6', '#dedede']; const out: { x: number; y: number; w: number; h: number; c: string }[] = []; [18, 52, 86].forEach((y) => { let x = 8; while (x < 108) { const w = 7 + rnd() * 9; const h = 12 + rnd() * 13; out.push({ x, y: y + 26 - h, w, h, c: C[Math.floor(rnd() * C.length)] }); x += w + 1.6; } }); return out; })();
const BOTTLES = (() => { const C = ['#c8102e', '#f2b705', '#1d7a55', '#2f6fd6', '#ff8a00']; const out: { x: number; y: number; c: string }[] = []; [20, 54, 88].forEach((y) => { for (let x = 24; x < 96; x += 9) out.push({ x, y, c: C[Math.floor(rnd() * C.length)] }); }); return out; })();

/** The photo the agent takes, drawn: a shelf, a drinks fridge or an electricity meter. */
function PhotoArt({ kind }: { kind: Photo }) {
  if (kind === 'meter') return (
    <svg viewBox="0 0 120 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="120" height="120" fill="#cfd5d9" /><rect x="22" y="14" width="76" height="96" rx="8" fill="#f4f5f2" stroke="#9aa3a9" strokeWidth="2" /><rect x="32" y="30" width="56" height="20" rx="3" fill="#1d2a24" /><text x="60" y="45" textAnchor="middle" fontSize="13" fontWeight="700" fill="#9ef0b4" fontFamily="monospace">04 812.6</text><circle cx="60" cy="76" r="14" fill="none" stroke="#9aa3a9" strokeWidth="2" /><path d="M60 76 L69 68" stroke="#c8102e" strokeWidth="2.5" /><rect x="44" y="96" width="32" height="6" rx="2" fill="#d0d5d0" /><rect width="120" height="120" fill="url(#fs-light)" /></svg>
  );
  if (kind === 'fridge') return (
    <svg viewBox="0 0 120 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="120" height="120" fill="#dfe6ea" /><rect x="14" y="6" width="92" height="114" rx="5" fill="#f7f9fa" stroke="#c4ccd2" /><rect x="20" y="12" width="80" height="102" fill="#d9eef7" />{[20, 54, 88].map((y) => <rect key={y} x="20" y={y + 22} width="80" height="3" fill="#aab6bd" />)}{BOTTLES.map((b, i) => <g key={i}><rect x={b.x} y={b.y + 2} width="7" height="20" rx="3" fill={b.c} /><rect x={b.x + 2} y={b.y - 1} width="3" height="4" fill="#333" /></g>)}<rect x="20" y="12" width="80" height="102" fill="url(#fs-glass)" /></svg>
  );
  return (
    <svg viewBox="0 0 120 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="120" height="120" fill="#e9e4da" />{[18, 52, 86].map((y) => <rect key={y} x="4" y={y + 26} width="112" height="5" fill="#8b6f52" />)}{SHELF.map((b, i) => <g key={i}><rect x={b.x} y={b.y} width={b.w} height={b.h} rx="1.5" fill={b.c} /><rect x={b.x + 1.5} y={b.y + 3} width={b.w - 3} height="3" fill="#fff" opacity=".55" /></g>)}<rect width="120" height="120" fill="url(#fs-light)" /></svg>
  );
}

const MAP = (
  <>
    <rect width="600" height="470" fill="#f2f0ea" />
    {BLOCKS.map((b, i) => <g key={i}><rect x={b.x} y={b.y + 2} width={b.w} height={b.h} rx="3" fill="#dcd7cc" /><rect x={b.x} y={b.y} width={b.w} height={b.h} rx="3" fill={b.c} /></g>)}
    <path d="M0 398 C80 402 150 428 196 470 L0 470Z" fill="url(#fs-sea)" />
    <path d="M0 398 C80 402 150 428 196 470" fill="none" stroke="#a9cde0" strokeWidth="2" />
    <ellipse cx="236" cy="96" rx="42" ry="24" fill="#d4e8cf" /><ellipse cx="350" cy="420" rx="40" ry="22" fill="#d4e8cf" />
    {TREES.map((c, i) => <circle key={i} cx={c.cx} cy={c.cy} r={c.r} fill="#b9d9b1" />)}
    <g fill="none" strokeLinecap="round">{ROADS.map(([d, w]) => <path key={d + 'c'} d={d} stroke="#e2ded4" strokeWidth={w + 3} />)}{ROADS.map(([d, w]) => <path key={d} d={d} stroke="#fff" strokeWidth={w} />)}</g>
    <g fontSize="12" fill="#a39f95" fontWeight="700"><text x="18" y="214">Yasamal</text><text x="196" y="214">Nəsimi</text><text x="318" y="122">Nərimanov</text><text x="290" y="336">Xətai</text></g>
    <g fontSize="9" fill="#b3aea3" fontWeight="600"><text x="20" y="142">Şərifzadə küç.</text><text x="182" y="300" transform="rotate(90 182 300)">Füzuli küç.</text><text x="374" y="230" transform="rotate(90 374 230)">Babək pr.</text><text x="210" y="372">Nobel pr.</text></g>
  </>
);

const LEG = 7600;
const DR = 3000;
const LEGS = 4;
const TOTAL = LEG * LEGS + 2600;
const STILL = LEG + 6900;

const minutes = (s: string) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
const hhmm = (v: number) => `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(Math.floor(v % 60)).padStart(2, '0')}`;

export function FieldScene({ lang, variant = 'retail' }: { lang: Lang; variant?: 'retail' | 'utility' }) {
  const { ref, t, stopped, toggle, bind } = useSceneClock(TOTAL, STILL);
  const c = T[lang];
  const S = DAY[variant];

  // The route as one polyline; stop k sits at cumulative length at[k].
  const pts: [number, number][] = [S[0].p];
  WAY.forEach((w, i) => pts.push(...w, S[i + 1].p));
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const at = S.map((s) => cum[pts.indexOf(s.p)]);
  const total = cum[cum.length - 1];
  const pointAt = (len: number): [number, number] => { for (let i = 1; i < pts.length; i++) if (len <= cum[i]) { const k = (len - cum[i - 1]) / (cum[i] - cum[i - 1] || 1); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]; } return pts[pts.length - 1]; };
  const route = 'M' + pts.map((p) => p.join(' ')).join(' L');

  const ending = t >= LEG * LEGS;
  const leg = ending ? LEGS - 1 : Math.floor(t / LEG);
  const e = ending ? LEG : t % LEG;
  const k = ease(span(e, 0, DR));
  const len = at[leg] + (at[leg + 1] - at[leg]) * k;
  const [ax, ay] = pointAt(len);
  const phase = ending ? 'end' : e < DR ? 'drive' : e < 4300 ? 'arrive' : e < 5300 ? 'cam' : 'sent';
  const reached = phase === 'sent' || phase === 'end';
  const doneStops = leg + (reached ? 2 : 1);
  const photos = doneStops - 1;
  const nx = S[leg + 1];
  const clock = e < DR ? minutes(S[leg].t) + (minutes(nx.t) - minutes(S[leg].t) - 2) * k : minutes(nx.t) + Math.floor((e - DR) / 1400);
  const approved = ending || (phase === 'sent' && e > 6650);
  const step = phase === 'drive' ? 0 : phase === 'arrive' ? 1 : phase === 'cam' ? 2 : 3;
  const flash = phase === 'cam' && e > 4780 ? Math.max(0, 1 - (e - 4780) / 450) : 0;
  const rest = (from: number) => S.slice(from);
  const pulse = 20 + 6 * Math.abs(Math.sin(t / 400));
  const fence = 26 + 8 * Math.abs(Math.sin(e / 260));

  return (
    <div className="ls" ref={ref} {...bind}>
      <div className="fs" role="img" aria-label={c.label}>
        <div className="fs-map">
          <div className="fs-mh">
            <span className="fs-t">{c.mt}</span><span className="fs-live">{c.live}</span>
            <span className="fs-kp"><span>{c.vis} <b>{doneStops}/5</b><span className="fs-bar"><i style={{ width: `${doneStops * 20}%` }} /></span></span><span>{c.pho} <b>{photos}</b></span></span>
          </div>
          <div className="fs-mw">
            <svg viewBox="0 0 600 470" preserveAspectRatio="xMinYMid slice" aria-hidden="true">
              <defs>
                <linearGradient id="fs-sea" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#d3e8f2" /><stop offset="1" stopColor="#b4d5e8" /></linearGradient>
                <linearGradient id="fs-light" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".35" /><stop offset="1" stopColor="#000" stopOpacity=".12" /></linearGradient>
                <linearGradient id="fs-glass" x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".55" stopColor="#fff" stopOpacity=".35" /><stop offset=".6" stopColor="#fff" stopOpacity="0" /></linearGradient>
                <filter id="fs-sh" x="-30%" y="-30%" width="160%" height="180%"><feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#14181f" floodOpacity=".25" /></filter>
              </defs>
              {MAP}
              <path d={route} fill="none" stroke="#f6531666" strokeWidth="4" strokeDasharray="2 9" strokeLinecap="round" strokeLinejoin="round" />
              <path d={route} fill="none" stroke="#fff" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${len} ${total}`} />
              <path d={route} fill="none" stroke="#f65316" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${len} ${total}`} />
              <g transform="translate(118 318)"><circle r="22" fill="#6b7bd622" /><circle r="15" fill="#fff" stroke="#6b7bd6" strokeWidth="3" /><text textAnchor="middle" dy="4" fontSize="10" fontWeight="800" fill="#3b4aa8">KQ</text></g>
              {S.map((s, i) => i > 0 && i < doneStops && (
                <g key={'p' + i} transform={`translate(${s.p[0] + (s.p[0] > 340 ? -46 : 14)} ${s.p[1] - 40})`} filter="url(#fs-sh)">
                  <rect x="-2" y="-2" width="34" height="34" rx="7" fill="#fff" /><svg x="0" y="0" width="30" height="30" viewBox="0 0 120 120"><PhotoArt kind={s.ph} /></svg>
                  <path d={s.p[0] > 340 ? 'M18 32 L32 40 L28 32Z' : 'M4 32 L0 40 L12 32Z'} fill="#fff" />
                </g>
              ))}
              {S.map((s, i) => { const d = i < doneStops; return (
                <g key={'s' + i} transform={`translate(${s.p[0]} ${s.p[1]})`} filter="url(#fs-sh)">
                  <circle r="12" fill={d ? '#1d7a55' : '#fff'} stroke={d ? '#1d7a55' : '#f65316'} strokeWidth="3" />
                  <text textAnchor="middle" dy="4.5" fontSize="12" fontWeight="800" fill={d ? '#fff' : '#f65316'}>{d ? '✓' : i + 1}</text>
                </g>
              ); })}
              {phase === 'arrive' && <circle cx={nx.p[0]} cy={nx.p[1]} r={fence} fill="#22b26b18" stroke="#22b26b" strokeWidth="2" strokeDasharray="5 4" />}
              {phase === 'drive' && <g transform={`translate(${nx.p[0]} ${nx.p[1]})`}><rect x="-38" y="-48" width="76" height="24" rx="12" fill="#14181f" /><path d="M-6 -25 L0 -18 L6 -25Z" fill="#14181f" /><text textAnchor="middle" y="-31" fontSize="12" fontWeight="700" fill="#fff">~{MIN[leg]} {c.min}</text></g>}
              <g transform={`translate(${ax} ${ay})`}><circle r={pulse} fill="#14402f22" /><circle r="17" fill="#fff" stroke="#14402f" strokeWidth="3.5" /><text textAnchor="middle" dy="4.5" fontSize="12" fontWeight="800" fill="#14402f">ER</text></g>
            </svg>
            <div className="fs-who">
              <div><i style={{ background: '#1d7a55' }} />{c.who[0][0]} <em>{phase === 'drive' ? c.who[0][1] : c.who[0][2]}</em></div>
              <div><i style={{ background: '#6b7bd6' }} />{c.who[1][0]} <em>{c.who[1][1]}</em></div>
              <div><i style={{ background: '#c4c9cf' }} />{c.who[2][0]} <em>{c.who[2][1]}</em></div>
            </div>
          </div>
        </div>

        <div className={`fs-toast ${phase === 'sent' ? 'on' : ''}`} aria-hidden={phase !== 'sent'}>
          <PhotoArt kind={nx.ph} />
          <div><div className="fs-th">{c.toast}</div><div className="fs-tn">{nx.n}</div><div className="fs-tr"><span className="fs-tg">GPS ✓ {GPS[leg]} m</span><span className={`fs-ok ${approved ? 'done' : ''} ${e > 6500 && e < 6700 ? 'press' : ''}`}>{approved ? c.okd : c.ok}</span></div></div>
        </div>

        <div className="fs-ph"><div className="fs-scr">
          <div className="fs-sb"><span>{hhmm(clock)}</span><span>▲ ▮▮▮ 82%</span></div>
          <div className="fs-ah">
            <div className="fs-d">{c.day}</div><div className="fs-at">{c.today}</div>
            <div className="fs-metro">{S.map((_, i) => <span key={i} className="fs-mi"><i className={i < doneStops ? 'd' : i === leg + 1 ? 'c' : ''} />{i < 4 && <b className={i + 1 < doneStops ? 'd' : ''} />}</span>)}</div>
          </div>
          <div className="fs-body">
            {phase === 'end' ? (
              <div className="fs-card"><div className="fs-lab">{c.end}</div><div className="fs-ad">{c.endS}</div></div>
            ) : phase === 'sent' ? (
              <>
                <div className="fs-card fs-sent"><PhotoArt kind={nx.ph} /><div><div className="fs-nm fs-small">{c.sent}</div><div className="fs-ad">{c.sentS}</div></div></div>
                <div className="fs-card"><div className="fs-lab">{nx.n}</div><div className="fs-ad">{S[leg + 2] ? `${c.next}: ${S[leg + 2].n}` : c.end}</div></div>
                <Rest list={rest(leg + 3)} from={leg + 3} label={c.later} />
              </>
            ) : (
              <>
                <div className="fs-card">
                  <div className="fs-lab">{c.next} · {leg + 2}/5</div><div className="fs-nm">{nx.n}</div><div className="fs-ad">{nx.a}</div>
                  {phase === 'drive' ? (
                    <><div className="fs-km"><span>{c.drive}</span><span>{KM[leg]} km · ~{MIN[leg]} {c.min}</span></div><div className="fs-prog"><i style={{ width: `${k * 100}%` }} /></div></>
                  ) : (
                    <><div className="fs-fence">{c.fence.replace('{d}', String(GPS[leg]))}</div><div className={`fs-btn ${e > 3950 && e < 4250 ? 'press' : ''}`}>{c.start}</div></>
                  )}
                </div>
                {phase === 'drive' && <div className="fs-sms"><span><b>{c.sms[0]}</b><br />{c.sms[1].replace('{m}', String(MIN[leg]))}</span></div>}
                <Rest list={rest(leg + 2)} from={leg + 2} label={c.later} />
              </>
            )}
          </div>
          <div className="fs-tabs">{c.tabs.map((x, i) => <span key={x} className={i ? '' : 'on'}>{x}</span>)}</div>
          <div className={`fs-cam ${phase === 'cam' ? 'on' : ''}`} aria-hidden="true">
            <div className="fs-camt">{c.cam[nx.ph]}</div>
            <div className="fs-vf"><PhotoArt kind={nx.ph} /><div className="fs-grid" /><div className="fs-stamp">{nx.t.slice(0, 3)}{String(+nx.t.slice(3) + 2).padStart(2, '0')} · 40.{409 + leg * 7}° N, 49.{867 + leg * 9}° E</div></div>
            <div className="fs-shut"><i className={e > 4750 && e < 4900 ? 'press' : ''} /></div>
            <div className="fs-flash" style={{ opacity: flash }} />
          </div>
        </div></div>
      </div>
      <SceneFoot lang={lang} steps={c.steps} step={step} stopped={stopped} toggle={toggle} />
    </div>
  );
}

function Rest({ list, from, label }: { list: Stop[]; from: number; label: string }) {
  if (!list.length) return null;
  return (
    <>
      <div className="fs-lab fs-later">{label}</div>
      <div className="fs-list">{list.map((x, i) => <div key={x.n}><i>{from + i + 1}</i><b>{x.n}</b><em>{x.t}</em></div>)}</div>
    </>
  );
}
