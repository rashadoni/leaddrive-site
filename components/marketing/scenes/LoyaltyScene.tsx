'use client';

import type { Lang } from '@/lib/product-map';
import { SceneFoot } from './SceneFoot';
import { ease, span, useSceneClock } from './useSceneClock';

/**
 * Loyalty, live: the cashier screen («Loyallıq kassası», /loyalty/pos) next to the customer's phone with
 * the loyalty card from the customer portal.
 * The cashier scans the card's QR, the member is found with the current points and tier, the purchase amount
 * gives the suggested points by the real formula (base points × tier bonus), «Yaz» writes them and the lifetime
 * total lifts the member to the next tier. The phone shows the new balance and tier (no push: cashier awards
 * send none). Then «Son əməliyyatlar» gets a row that nobody typed (points for a paid invoice come by
 * themselves when the company switched auto-earn on) and the customer spends points on a reward: the balance
 * drops, the tier stays, because the tier follows lifetime points. Names and figures are made up.
 */

// A QR-looking matrix, the same on the server and in the browser.
let seed = 23;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const QR = (() => {
  const N = 21;
  let d = '';
  const eye = (r: number, c: number) => { const m = Math.max(Math.abs(r - 3), Math.abs(c - 3)); return m <= 3 ? m !== 2 : null; };
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    const zone = r < 8 && c < 8 ? eye(r, c) : r < 8 && c > 12 ? eye(r, c - 14) : r > 12 && c < 8 ? eye(r - 14, c) : undefined;
    const on = zone === undefined ? rnd() < 0.5 : zone === null ? false : zone;
    if (on) d += `M${c} ${r}h1v1h-1z`;
  }
  return d;
})();

type TierKey = 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
const TIERS: { k: TierKey; n: number }[] = [{ k: 'bronze', n: 412 }, { k: 'silver', n: 164 }, { k: 'gold', n: 37 }, { k: 'platinum', n: 11 }, { k: 'diamond', n: 2 }];
const MEMBERS = TIERS.reduce((s, x) => s + x.n, 0);
const NO = 'A1B2C3D4';
const START = 9940;
const EARN = 110;
const COST = 500;

type Tx = { ty: 'earn' | 'redeem'; who: string; why: 'pos' | 'inv' | 'deal' | 'r0' | 'r1'; no?: string; d: number; ago: number; auto?: boolean };
const OLD: Tx[] = [
  { ty: 'earn', who: 'Kamran H.', why: 'pos', d: 46, ago: 3 },
  { ty: 'earn', who: '«Kaspi Tikinti»', why: 'inv', no: '0181', d: 1250, ago: 12, auto: true },
  { ty: 'redeem', who: 'Nazrin Ə.', why: 'r1', d: -1500, ago: 25 },
  { ty: 'earn', who: 'Nazrin Ə.', why: 'pos', d: 100, ago: 26 },
  { ty: 'earn', who: '«Nur Mebel»', why: 'deal', d: 3200, ago: 48, auto: true },
  { ty: 'earn', who: 'Rauf S.', why: 'pos', d: 64, ago: 52 },
  { ty: 'redeem', who: 'Leyla Q.', why: 'r0', d: -COST, ago: 57 },
];
const NEW: Tx[] = [
  { ty: 'redeem', who: 'Aysel M.', why: 'r0', d: -COST, ago: 0 },
  { ty: 'earn', who: '«Sahil Otel»', why: 'inv', no: '0184', d: 240, ago: 0, auto: true },
  { ty: 'earn', who: 'Aysel M.', why: 'pos', d: EARN, ago: 0 },
];

const T = {
  az: { title: 'Loyallıq kassası', sub: 'Üzvün kartını skan edib kassada xal yazın.', scan: 'Kamera ilə skan et', stop: 'Skanı dayandır', manual: 'Və ya üzv nömrəsini daxil edin', ph: 'məs. A1B2C3D4', find: 'Tap', pts: 'xal', cur: 'Cari xallar', tier: 'Səviyyə', amount: 'Alış məbləği', sug: 'Təklif olunan xal', formula: (a: string, b: string, m: string, p: string) => `${a} AZN alış = ${b} baza xalı × ${m} səviyyə bonusu = ${p} xal`, award: 'Yaz', next: 'Növbəti üzv', done: 'Xal yazıldı', doneB: (a: string, p: string) => `${a} xal yazıldı. Balans indi ${p} xaldır.`, up: (x: string) => `Səviyyə yeniləndi: ${x}.`, tiers: ['Bürünc', 'Gümüş', 'Qızıl', 'Platin', 'Almaz'], dist: 'Səviyyə paylanması', mem: 'üzv', recent: 'Son əməliyyatlar', ty: { earn: 'Qazanma', redeem: 'İstifadə' }, why: { pos: 'Kassa alışı', inv: (n: string) => `Faktura № ${n} ödənildi`, deal: 'Sövdələşmə qazanıldı' }, auto: 'avtomatik', now: 'indi', min: 'dəq', portal: 'Loyallıq', prog: 'Loyallıq kartı', num: 'Kart №', xal: 'Xal', bal: 'Balansınız', points: 'xal', life: 'ümumi', toNext: (p: string, x: string) => `${x} səviyyəsinə ${p} xal qalıb`, spend: 'Xallarınızı xərcləyin', get: 'Al', got: (n: string) => `«${n}» alındı`, rw: ['Pulsuz qəhvə', '10% endirim', 'Pulsuz çay'], steps: ['QR skan', 'Alış', 'Xal yazıldı', 'Avtomatik xal', 'Mükafat'], label: 'Canlı nümunə: loyallıq kassası və müştərinin telefonunda loyallıq kartı' },
  ru: { title: 'Касса лояльности', sub: 'Отсканируйте карту участника, чтобы начислить баллы на кассе.', scan: 'Сканировать камерой', stop: 'Остановить скан', manual: 'Или введите номер участника', ph: 'напр. A1B2C3D4', find: 'Найти', pts: 'балл.', cur: 'Текущие баллы', tier: 'Уровень', amount: 'Сумма покупки', sug: 'Рекомендуемые баллы', formula: (a: string, b: string, m: string, p: string) => `Покупка ${a} AZN = ${b} базовых балл. × ${m} бонус уровня = ${p} балл.`, award: 'Начислить', next: 'Следующий участник', done: 'Баллы начислены', doneB: (a: string, p: string) => `Начислено ${a} балл. Баланс теперь ${p} балл.`, up: (x: string) => `Уровень обновлён: ${x}.`, tiers: ['Бронза', 'Серебро', 'Золото', 'Платина', 'Бриллиант'], dist: 'Распределение по уровням', mem: 'участников', recent: 'Последние транзакции', ty: { earn: 'Начисление', redeem: 'Списание' }, why: { pos: 'Покупка на кассе', inv: (n: string) => `Счёт № ${n} оплачен`, deal: 'Сделка выиграна' }, auto: 'автоматически', now: 'сейчас', min: 'мин', portal: 'Лояльность', prog: 'Карта лояльности', num: 'Карта №', xal: 'Баллы', bal: 'Ваш баланс', points: 'баллов', life: 'за всё время', toNext: (p: string, x: string) => `${p} баллов до уровня ${x}`, spend: 'Потратьте баллы', get: 'Получить', got: (n: string) => `«${n}» получено`, rw: ['Бесплатный кофе', 'Скидка 10%', 'Чай в подарок'], steps: ['Скан QR', 'Покупка', 'Баллы', 'Автоматически', 'Награда'], label: 'Живой пример: касса лояльности и карта лояльности на телефоне клиента' },
  en: { title: 'Loyalty POS', sub: 'Scan a member’s card to award points at the counter.', scan: 'Scan with camera', stop: 'Stop scanning', manual: 'Or enter the member number', ph: 'e.g. A1B2C3D4', find: 'Find', pts: 'pts', cur: 'Current points', tier: 'Tier', amount: 'Purchase amount', sug: 'Suggested points', formula: (a: string, b: string, m: string, p: string) => `${a} AZN purchase = ${b} base pts × ${m} tier bonus = ${p} pts`, award: 'Award', next: 'Next member', done: 'Points awarded', doneB: (a: string, p: string) => `Awarded ${a} pts. Balance is now ${p} pts.`, up: (x: string) => `Tier updated to ${x}.`, tiers: ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond'], dist: 'Tier distribution', mem: 'members', recent: 'Recent transactions', ty: { earn: 'Earn', redeem: 'Redeem' }, why: { pos: 'Counter purchase', inv: (n: string) => `Invoice No. ${n} paid`, deal: 'Deal won' }, auto: 'automatic', now: 'now', min: 'min', portal: 'Loyalty', prog: 'Loyalty card', num: 'Card no.', xal: 'Points', bal: 'Your balance', points: 'points', life: 'lifetime', toNext: (p: string, x: string) => `${p} points to ${x}`, spend: 'Spend your points', get: 'Redeem', got: (n: string) => `Redeemed “${n}”`, rw: ['Free coffee', '10% off', 'Free tea'], steps: ['QR scan', 'Purchase', 'Points', 'Automatic', 'Reward'], label: 'Live sample: the loyalty counter screen and the loyalty card on the customer’s phone' },
} as const;

const RW_COST = [COST, 1500, 300];
const RW_ORDER = [0, 2, 1];
const BONUS = ['1.0', '1.1', '1.25', '1.5', '2.0'];
const TOTAL = 22000;
const STILL = 9600;

const Ico = ({ d, s = 14 }: { d: string; s?: number }) => <svg viewBox="0 0 24 24" width={s} height={s} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const I = {
  scan: 'M3 7V5a2 2 0 012-2h2M17 3h2a2 2 0 012 2v2M21 17v2a2 2 0 01-2 2h-2M7 21H5a2 2 0 01-2-2v-2M7 12h10',
  cam: 'M14.5 4h-5L7 7H4a2 2 0 00-2 2v9a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2h-3zM12 16a3 3 0 100-6 3 3 0 000 6z',
  gift: 'M20 12v9H4v-9M2 7h20v5H2zM12 21V7M12 7H7.5a2.5 2.5 0 110-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 100-5C13 2 12 7 12 7z',
  next: 'M3 12a9 9 0 019-9 9.75 9.75 0 016.74 2.74L21 8M21 3v5h-5M21 12a9 9 0 01-9 9 9.75 9.75 0 01-6.74-2.74L3 16M8 16H3v5',
  x: 'M18 6L6 18M6 6l12 12',
  act: 'M22 12h-4l-3 9L9 3l-3 9H2',
  crown: 'M2 18h20M4 15l-2-9 6 4 4-7 4 7 6-4-2 9z',
  ok: 'M5 12.5l4.5 4.5L19 7.5',
};

export function LoyaltyScene({ lang }: { lang: Lang; variant?: string }) {
  const { ref, t, stopped, toggle, bind } = useSceneClock(TOTAL, STILL);
  const c = T[lang];
  const num = (v: number) => Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'en' ? ',' : ' ');

  // The cashier screen: idle → camera → member → points written → next member.
  const back = ease(span(t, TOTAL - 700, TOTAL));
  const pos = t < 1100 || t >= 11300 ? 'idle' : t < 3000 ? 'scan' : 'member';
  const k1 = ease(span(t, 1100, 1500));
  const k2 = ease(span(t, 3000, 3450));
  const k3 = ease(span(t, 7400, 7800));
  const k4 = ease(span(t, 11300, 11800));
  const height = `calc(var(--ly-h0) + (var(--ly-h1) - var(--ly-h0)) * ${k1.toFixed(3)} + (var(--ly-h2) - var(--ly-h1)) * ${k2.toFixed(3)} + (var(--ly-h3) - var(--ly-h2)) * ${k3.toFixed(3)} - (var(--ly-h3) - var(--ly-h0)) * ${k4.toFixed(3)})`;
  const inView = ease(span(t, 1250, 2000));
  const found = t >= 2600;
  const typed = t < 3900 ? '' : t < 4200 ? '1' : t < 4500 ? '10' : '100';
  const amount = Number(typed || 0);
  const sug = Math.round(amount * 1.1);
  const written = t >= 7400;
  const posBal = START + EARN * ease(span(t, 7400, 8100));

  // The customer's phone: the card, the balance and the tier follow what the cashier wrote.
  const lift = ease(span(t, 450, 1000)) * (1 - ease(span(t, 2900, 3400)));
  const earnK = ease(span(t, 7700, 8500));
  const spendK = ease(span(t, 15650, 16450));
  const life = START + EARN * earnK * (1 - back);
  const bal = START + EARN * earnK - COST * spendK + (COST - EARN) * back;
  const gold = t >= 8250 && t < TOTAL - 350;
  const fill = gold ? 3 : Math.min(100, ((life - 1000) / 9000) * 100);
  const msg = ease(span(t, 15650, 16000)) * (1 - back);
  const grow = [ease(span(t, 17000, 17450)) * (1 - back), ease(span(t, 13200, 13650)) * (1 - back), (written ? 1 : 0) * (1 - back)];
  const fresh = [t >= 17000 && t < 18600, t >= 13200 && t < 14800, t >= 11300 && t < 12900];
  const tierName = (g: boolean) => c.tiers[g ? 2 : 1];
  const step = t < 3000 ? 0 : t < 7150 ? 1 : t < 11050 ? 2 : t < 15000 ? 3 : 4;
  const why = (x: Tx) => (x.why === 'inv' ? c.why.inv(x.no ?? '') : x.why === 'r0' ? c.rw[0] : x.why === 'r1' ? c.rw[1] : c.why[x.why]);

  const row = (x: Tx, i: number, g = 1, hot = false) => (
    <div key={i} className={`ly-row ${hot ? 'hot' : ''}`} style={g < 1 ? { height: `calc(var(--ly-row) * ${g.toFixed(3)})`, opacity: g } : undefined}>
      <span className={`ly-ty ${x.ty}`}>{c.ty[x.ty]}</span>
      <span className="ly-who"><b>{x.who}{x.auto && <i>{c.auto}</i>}</b><em>{why(x)}</em></span>
      <span className="ly-dl"><b className={x.d > 0 ? 'up' : 'dn'}>{x.d > 0 ? '+' : '−'}{num(Math.abs(x.d))}</b><em>{x.ago ? `${x.ago} ${c.min}` : c.now}</em></span>
    </div>
  );

  return (
    <div className="ls" ref={ref} {...bind}>
      <div className="ly" role="img" aria-label={c.label}>
        <div className="ly-win">
          <div className="ly-h"><i><Ico d={I.scan} s={17} /></i><div><b>{c.title}</b><span>{c.sub}</span></div></div>
          <div className="ly-b">
            <div className="ly-pos" style={{ height }}>
              <div className={`ly-pane ly-idle ${pos === 'idle' ? 'on' : ''}`}>
                <div className={`ly-btn ${t > 850 && t < 1100 ? 'press' : ''}`}><Ico d={I.cam} s={16} />{c.scan}</div>
                <label>{c.manual}</label>
                <div className="ly-find"><span className="ly-in ph">{c.ph}</span><span className="ly-fb">{c.find}</span></div>
              </div>
              <div className={`ly-pane ly-scan ${pos === 'scan' ? 'on' : ''}`}>
                <div className="ly-video">
                  <svg viewBox="0 0 376 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                    <defs>
                      <linearGradient id="ly-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2b3138" /><stop offset=".62" stopColor="#3a424b" /><stop offset=".63" stopColor="#6b5a48" /><stop offset="1" stopColor="#8a7358" /></linearGradient>
                      <linearGradient id="ly-cardg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#0d4f6c" /><stop offset="1" stopColor="#1a86a6" /></linearGradient>
                    </defs>
                    <rect width="376" height="150" fill="url(#ly-bg)" />
                    <g opacity=".5"><circle cx="46" cy="34" r="16" fill="#f2b705" opacity=".35" /><circle cx="92" cy="22" r="10" fill="#fff" opacity=".2" /><circle cx="318" cy="30" r="20" fill="#f65316" opacity=".25" /><circle cx="352" cy="62" r="9" fill="#fff" opacity=".2" /><rect x="20" y="60" width="54" height="34" rx="4" fill="#1d232a" opacity=".6" /><rect x="296" y="64" width="62" height="30" rx="4" fill="#1d232a" opacity=".6" /></g>
                    <g transform={`translate(188 ${(84 + (1 - inView) * 130).toFixed(1)}) rotate(${(-5 + inView * 2).toFixed(2)})`}>
                      <rect x="-64" y="-66" width="128" height="230" rx="16" fill="#0c0e11" />
                      <rect x="-58" y="-60" width="116" height="220" rx="11" fill="#eef1f4" />
                      <rect x="-52" y="-52" width="104" height="96" rx="9" fill="url(#ly-cardg)" />
                      <rect x="-45" y="-45" width="38" height="4" rx="2" fill="#fff" opacity=".6" /><rect x="-45" y="-36" width="30" height="6" rx="3" fill="#fff" />
                      <rect x="-45" y="24" width="34" height="5" rx="2.5" fill="#fff" opacity=".8" />
                      <g transform="translate(-2 -46)"><rect x="-4" y="-4" width="58" height="58" rx="5" fill="#fff" /><g transform="scale(2.38)"><path d={QR} fill="#14181f" /></g></g>
                      <rect x="-52" y="52" width="104" height="60" rx="9" fill="#fff" />
                    </g>
                    <g fill="none" stroke={found ? '#3ddc84' : '#fff'} strokeWidth="3" strokeLinecap="round" opacity={found ? 1 : 0.55 + 0.45 * inView}><path d="M176 44v-10h10M236 34h10v10M246 96v10h-10M186 106h-10v-10" /></g>
                    {!found && <rect x="178" y={(38 + (((t - 1100) % 900) / 900) * 62).toFixed(1)} width="66" height="2" rx="1" fill="#3ddc84" opacity={inView} />}
                  </svg>
                  <span className={`ly-hit ${found ? 'on' : ''}`}><Ico d={I.ok} s={12} />{NO}</span>
                </div>
                <div className="ly-ob"><Ico d={I.x} s={13} />{c.stop}</div>
              </div>
              <div className={`ly-pane ly-mem ${pos === 'member' ? 'on' : ''}`}>
                <div className="ly-mh"><div><b>Aysel M.</b><span>{num(posBal)} {c.pts} · {tierName(written)}</span></div><i><Ico d={I.x} s={14} /></i></div>
                <div className="ly-ok" style={{ maxHeight: `calc(var(--ly-ok) * ${k3.toFixed(3)})`, opacity: k3, marginBottom: `${(k3 * 14).toFixed(1)}px` }}>
                  <i><Ico d={I.ok} s={15} /></i><div><b>{c.done}</b><span>{c.doneB(num(EARN), num(START + EARN))}</span><em>{c.up(c.tiers[2])}</em></div>
                </div>
                <div className="ly-grid">
                  <div><span>{c.cur}</span><b>{num(posBal)} {c.pts}</b></div>
                  <div><span>{c.tier}</span><b className={`ly-tn ${written ? 'gold' : 'silver'}`}>{tierName(written)}</b></div>
                </div>
                <div className="ly-f"><label>{c.amount}</label><div className={`ly-in ${t >= 3700 && t < 4900 ? 'act' : ''} ${typed ? '' : 'ph'}`}>{typed || '100.00'}</div></div>
                <div className={`ly-sug ${sug === EARN && t < 5600 ? 'pop' : ''}`}>
                  <div><span>{c.sug}</span><b>{num(sug)} {c.pts}</b></div>
                  <p>{c.formula(num(amount), num(amount), '1.1', num(sug))}</p>
                </div>
                <div className={`ly-btn ${typed === '100' ? '' : 'dis'} ${t > 7150 && t < 7400 ? 'press' : ''}`}><Ico d={I.gift} s={15} />{c.award}</div>
                <div className={`ly-ob ${t > 11050 && t < 11300 ? 'press' : ''}`}><Ico d={I.next} s={13} />{c.next}</div>
              </div>
            </div>
            <div className="ly-tx">
              <div className="ly-sh"><Ico d={I.act} s={14} />{c.recent}</div>
              {NEW.map((x, i) => (grow[i] > 0 ? row(x, i, grow[i], fresh[i]) : null))}
              {OLD.map((x, i) => row(x, i + 3))}
            </div>
            <div className="ly-dist">
              <div className="ly-sh"><Ico d={I.crown} s={14} />{c.dist}<em>{MEMBERS} {c.mem}</em></div>
              <div className="ly-bar">{TIERS.map((x) => <i key={x.k} className={x.k} style={{ flexGrow: x.n + (gold ? (x.k === 'gold' ? 1 : x.k === 'silver' ? -1 : 0) : 0) }} />)}</div>
              <div className="ly-leg">{TIERS.map((x, i) => <span key={x.k} className={`${x.k} ${gold && x.k === 'gold' && t >= 11300 && t < 13400 ? 'hot' : ''}`}>{c.tiers[i]} <b>{x.n + (gold ? (x.k === 'gold' ? 1 : x.k === 'silver' ? -1 : 0) : 0)}</b></span>)}</div>
            </div>
          </div>
        </div>

        <div className="ly-tiers">
          <div className="ly-sh"><Ico d={I.crown} s={14} />{c.dist}</div>
          {TIERS.map((x, i) => { const n = x.n + (gold ? (x.k === 'gold' ? 1 : x.k === 'silver' ? -1 : 0) : 0); return (
            <div key={x.k} className={x.k}><b>{c.tiers[i]}</b><span>{n}</span><i><u style={{ width: `${Math.max(4, (n / TIERS[0].n) * 100).toFixed(1)}%` }} /></i><em>×{BONUS[i]} · {Math.round((n / MEMBERS) * 100) || '<1'}%</em></div>
          ); })}
        </div>

        <div className="ly-ph" style={{ transform: `translateY(${(-9 * lift).toFixed(1)}px)` }}><div className="ly-scr">
          <div className="ly-sb"><span>12:41</span><span>▲ ▮▮▮ 82%</span></div>
          <div className="ly-top"><i>DK</i><div><b>Dalğa Kafe</b><span>{c.portal}</span></div></div>
          <div className="ly-card">
            <div className="ly-cl"><span>{c.prog}</span><b>Aysel M.</b><em>{tierName(gold)}</em></div>
            <div className={`ly-qr ${pos === 'scan' && !found ? 'ring' : ''}`}><svg viewBox="-1 -1 23 23" aria-hidden="true"><path d={QR} fill="#14181f" /></svg></div>
            <div className="ly-cf"><div><span>{c.num}</span><b>{NO}</b></div><div><span>{c.xal}</span><b>{num(bal)}</b></div></div>
          </div>
          <div className="ly-bal">
            <div className="ly-br"><span>{c.bal}</span><i className={gold ? 'gold' : 'silver'}>{tierName(gold)}</i></div>
            <b>{num(bal)}</b><em>{c.points} · {num(life)} {c.life}</em>
            <div className="ly-pb"><i className={gold ? 'gold' : 'silver'} style={{ width: `${fill.toFixed(1)}%` }} /></div>
            <p>{gold ? c.toNext(num(50000 - life), c.tiers[3]) : c.toNext(num(Math.max(0, 10000 - life)), c.tiers[2])}</p>
          </div>
          <div className="ly-rw">
            <h4><Ico d={I.gift} s={13} />{c.spend}</h4>
            <div className="ly-msg" style={{ maxHeight: `${(msg * 24).toFixed(1)}px`, opacity: msg, marginBottom: `${(msg * 5).toFixed(1)}px` }}><Ico d={I.ok} s={12} />{c.got(c.rw[0])}</div>
            {RW_ORDER.map((i) => (
              <div key={i} className="ly-rr"><div><b>{c.rw[i]}</b><span>{num(RW_COST[i])} {c.points}</span></div><span className={`ly-al ${i === 0 && t > 15400 && t < 15650 ? 'press' : ''}`}>{c.get}</span></div>
            ))}
          </div>
        </div></div>
      </div>
      <SceneFoot lang={lang} steps={c.steps} step={step} stopped={stopped} toggle={toggle} />
    </div>
  );
}
