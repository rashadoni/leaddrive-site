/**
 * One small looping picture per module of the home page index: what the module does, in miniature.
 * Owner, 2026-12-05: «сделай их интерактивными… мини-анимации, которые давали понять, о чём этот модуль».
 *
 * Rules (modules.css has the keyframes):
 * - viewBox 240×150, drawn with made-up names and figures; no words that need translating.
 * - The markup is the FINISHED picture. `s1`…`s6` make a part arrive in turn, `u2`…`u5` show a part only
 *   until that turn; with animation off (reduced motion) the finished picture is what stays.
 * - The base of every picture stands still: a board with deals, a feed with conversations. Only the new
 *   thing arrives, so a tile caught at any moment of its loop is not half empty.
 * - Keys are PRODUCT_LINEUP.live; scripts/check-lineup.mjs fails the build when a module has no picture.
 */
import type { ReactNode } from 'react';

const INK = '#14181f', MU = '#8a93a0', LINE = '#e1e4e9', OR = '#f65316', OK = '#1d7a55', BLUE = '#2f6fde', RED = '#d6453d';

const Card = (p: { x: number; y: number; w: number; h: number; stroke?: string; fill?: string; r?: number; className?: string }) => (
  <rect x={p.x} y={p.y} width={p.w} height={p.h} rx={p.r ?? 6} fill={p.fill ?? '#fff'} stroke={p.stroke ?? LINE} className={p.className} />
);
const Tick = ({ x, y, s = 1, c = OK, className }: { x: number; y: number; s?: number; c?: string; className?: string }) => (
  <g className={className}><circle cx={x} cy={y} r={7 * s} fill={c} /><path d={`M${x - 3 * s} ${y}l${2.2 * s} ${2.4 * s} ${4 * s}-${4.6 * s}`} fill="none" stroke="#fff" strokeWidth={1.6 * s} strokeLinecap="round" strokeLinejoin="round" /></g>
);
const Svg = ({ children }: { children: ReactNode }) => <svg className="mm" viewBox="0 0 240 150" aria-hidden="true" focusable="false">{children}</svg>;

/** A deal card of the sales board. */
const Deal = ({ x, y, name, sum }: { x: number; y: number; name: string; sum: string }) => (
  <g><Card x={x} y={y} w={64} h={24} r={5} /><text x={x + 6} y={y + 10}>{name}</text><text x={x + 6} y={y + 19} className="mu">{sum}</text></g>
);

export const MINI: Record<string, ReactNode> = {
  // Sales: a deal walks the pipeline and lands in «won»; the plan bar grows.
  satis: <Svg>
    {[14, 88, 162].map((x, i) => <g key={x}><text x={x + 1} y={17} className="mu">{['10%', '40%', '100%'][i]}</text><rect x={x} y={21} width={64} height={2.5} rx={1.2} fill={i === 2 ? OK : '#cdd2d9'} /></g>)}
    <Deal x={14} y={30} name="«Xəzər»" sum="3 400" /><Deal x={14} y={58} name="«Qala»" sum="2 800" />
    <Deal x={88} y={30} name="«Abşeron»" sum="12 800" />
    <Deal x={162} y={30} name="«Sahil»" sum="9 650" />
    <g className="mm-deal">
      <rect x={162} y={58} width={64} height={24} rx={5} fill="#fff" stroke={OR} strokeWidth={1.4} />
      <rect x={162} y={58} width={64} height={24} rx={5} fill="#f0f8f3" stroke={OK} strokeWidth={1.4} className="mm-won" />
      <text x={168} y={68}>«Dəmir»</text><text x={168} y={77} className="mu">6 726</text>
    </g>
    <text x={226} y={100} textAnchor="end" fill={OK} className="s5 ok">+6 726</text>
    <rect x={14} y={124} width={212} height={7} rx={3.5} fill="#dfe3e8" />
    <rect x={14} y={124} width={115} height={7} rx={3.5} fill={OK} className="mm-plan" />
    <text x={14} y={143} className="mu">25 650 → 32 376</text>
  </Svg>,

  // Purchasing: the deal asks suppliers, the best quote wins, the margin is known.
  techizat: <Svg>
    <Card x={12} y={40} w={70} h={58} />
    <path d="M30 62l17-8 17 8v18l-17 8-17-8zM30 62l17 8 17-8M47 70v18" fill="none" stroke={INK} strokeWidth={1.5} strokeLinejoin="round" />
    <text x={47} y={52} textAnchor="middle" className="mu">12 ×</text>
    <path d="M86 69h22" stroke={MU} strokeWidth={1.5} strokeDasharray="3 3" className="mm-dash" /><path d="M105 65l5 4-5 4" fill="none" stroke={MU} strokeWidth={1.5} strokeLinecap="round" />
    {[['A', '4 480', ''], ['B', '3 950', 's2'], ['C', '4 200', '']].map(([n, p, c], i) => <g key={n} className={c}>
      <Card x={116} y={22 + i * 32} w={112} h={26} r={6} />
      <circle cx={130} cy={35 + i * 32} r={7} fill="#eef0f3" /><text x={130} y={38 + i * 32} textAnchor="middle">{n}</text>
      <text x={220} y={38 + i * 32} textAnchor="end">{p}</text>
    </g>)}
    <rect x={116} y={54} width={112} height={26} rx={6} fill="none" stroke={OK} strokeWidth={1.6} className="s4" />
    <Tick x={150} y={67} s={0.8} className="s4" />
    <g className="s5"><rect x={150} y={120} width={78} height={20} rx={10} fill={OK} /><text x={189} y={133.5} textAnchor="middle" fill="#fff" className="wh">+18% ▲</text></g>
  </Svg>,

  // Contracts: the document fills in, gets signed and sealed.
  muqavile: <Svg>
    <path d="M70 12h74l26 26v100H70z" fill="#fff" stroke={LINE} /><path d="M144 12v26h26" fill="#f4f5f7" stroke={LINE} />
    <text x={82} y={32}>№ 2026-014</text>
    {[46, 76, 86].map((y) => <rect key={y} x={82} y={y} width={y === 86 ? 52 : 76} height={2.4} rx={1.2} fill="#d5d9df" />)}
    <rect x={82} y={54} width={76} height={13} rx={3} fill="#fff4ee" stroke="#ffd2bd" /><text x={86} y={63.5}>VÖEN 1500****41</text>
    <rect x={82} y={94} width={50} height={13} rx={3} fill="#fff4ee" stroke="#ffd2bd" /><text x={86} y={103.5} className="s1">12 000 AZN</text>
    <path d="M84 126c6-12 10-12 12-2s8-14 13-6 6 6 12-2 8 6 16 2" fill="none" stroke={BLUE} strokeWidth={1.8} strokeLinecap="round" pathLength={1} className="mm-sign" />
    <rect x={82} y={130} width={60} height={1} fill="#c9ced6" />
    <g className="s5"><circle cx={176} cy={112} r={17} fill="#fff" stroke={OK} strokeWidth={1.6} /><circle cx={176} cy={112} r={12.5} fill={OK} /><path d="M170 112l4.4 4.6 8-9" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" /></g>
    <g className="s2"><rect x={14} y={58} width={46} height={30} rx={8} fill="#25d366" /><text x={37} y={72} textAnchor="middle" fill="#fff" className="wh">4 8 2 1</text><rect x={22} y={77} width={30} height={2} rx={1} fill="#ffffff90" /></g>
  </Svg>,

  // Bookings: the client picks a free slot, the reminder goes out.
  gorus: <Svg>
    <Card x={22} y={14} w={150} h={122} r={8} />
    {['8', '9', '10', '11', '12'].map((d, i) => <text key={d} x={45 + i * 26} y={30} textAnchor="middle" className="mu">{d}</text>)}
    {[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4].map((c) => {
      const busy = [[0, 0], [0, 2], [1, 1], [1, 4], [2, 0], [2, 2], [3, 1], [3, 3], [0, 4], [2, 4]].some(([a, b]) => a === r && b === c);
      return <rect key={`${r}${c}`} x={34 + c * 26} y={38 + r * 23} width={22} height={18} rx={4} fill={busy ? '#e6e9ed' : '#fff'} stroke={busy ? '#e6e9ed' : '#d5dae0'} />;
    }))}
    <g className="s2"><rect x={112} y={61} width={22} height={18} rx={4} fill={OR} /><text x={123} y={73} textAnchor="middle" fill="#fff" className="wh sm">11:00</text></g>
    <g className="s1"><circle cx={123} cy={70} r={15} fill="none" stroke={OR} strokeWidth={1.4} className="mm-ring" /></g>
    <g>
      <rect x={160} y={30} width={66} height={44} rx={10} fill="#fff" stroke={LINE} />
      <path d="M180 52c0-6 3-9 7-9s7 3 7 9l2 4h-18zM184 58a3 3 0 0 0 6 0" fill="none" stroke={INK} strokeWidth={1.5} strokeLinejoin="round" className="mm-bell" />
      <text x={212} y={50} textAnchor="middle">−1 h</text><text x={212} y={62} textAnchor="middle" fill={OK} className="ok s4">✓</text>
    </g>
    <g className="s5"><rect x={160} y={86} width={66} height={24} rx={12} fill="#25d366" /><text x={193} y={101.5} textAnchor="middle" fill="#fff" className="wh">11:00 ✓</text></g>
  </Svg>,

  // Finance: the invoice is paid by card, the debt goes to zero.
  maliyye: <Svg>
    <Card x={16} y={18} w={128} h={114} r={8} />
    <text x={28} y={36}>INV-0148</text><text x={28} y={47} className="mu">«Nümunə Servis»</text>
    <text x={28} y={72} className="big">320,00</text><text x={103} y={72} className="mu">AZN</text>
    <rect x={28} y={84} width={104} height={6} rx={3} fill="#e6e9ed" /><rect x={28} y={84} width={104} height={6} rx={3} fill={OR} className="mm-debt" />
    <text x={28} y={112} fill={OR} className="u4 orr">● 320</text><text x={28} y={112} fill={OK} className="s4 ok">✓ 0,00</text>
    <text x={132} y={112} textAnchor="end" className="mu s5">+320 ★</text>
    <g className="mm-bank">
      <rect x={128} y={48} width={98} height={62} rx={9} fill={INK} />
      <rect x={140} y={62} width={18} height={13} rx={3} fill="#e9c46a" /><text x={140} y={96} fill="#fff" className="wh">•••• 4417</text>
      <circle cx={206} cy={66} r={7} fill="#ffffff40" /><circle cx={214} cy={66} r={7} fill="#ffffff40" />
    </g>
  </Svg>,

  // Loyalty: points are added by themselves, the tier ring fills; at the till — QR.
  loyalliq: <Svg>
    <circle cx={74} cy={72} r={44} fill="#fff" stroke={LINE} />
    <circle cx={74} cy={72} r={36} fill="none" stroke="#e6e9ed" strokeWidth={7} />
    <circle cx={74} cy={72} r={36} fill="none" stroke={OR} strokeWidth={7} strokeLinecap="round" pathLength={100} strokeDasharray="78 100" transform="rotate(-90 74 72)" className="mm-tier" />
    <text x={74} y={70} textAnchor="middle" className="big">1 640</text><text x={74} y={84} textAnchor="middle" className="mu">★ ★ ☆</text>
    <text x={74} y={20} textAnchor="middle" fill={OK} className="mm-float ok">+320</text>
    <Card x={142} y={28} w={84} h={96} r={8} />
    {[0, 1, 2, 3, 4, 5].map((r) => [0, 1, 2, 3, 4, 5].map((c) => ((r * 7 + c * 5 + (r % 2) * c) % 3 !== 1 || (r < 2 && c < 2) || (r < 2 && c > 3) || (r > 3 && c < 2)) && <rect key={`${r}${c}`} x={154 + c * 10} y={38 + r * 10} width={8} height={8} rx={1.5} fill={INK} />))}
    <rect x={148} y={36} width={72} height={2.5} rx={1.2} fill={OR} className="mm-scan" />
    <text x={184} y={115} textAnchor="middle" fill={OK} className="s5 ok">✓ QR</text>
  </Svg>,

  // Omnichannel: four channels fall into one feed, AI answers.
  omni: <Svg>
    {[[24, '#25d366'], [56, 'url(#mm-ig)'], [88, '#0a7cff'], [120, '#2aabee']].map(([y, f], i) => <g key={i}>
      <path d={`M36 ${y}C70 ${y} 70 ${52 + i * 22} 104 ${52 + i * 22}`} fill="none" stroke="#d5dae0" strokeWidth={1.3} strokeDasharray="3 3" className="mm-dash" />
      <circle cx={24} cy={Number(y)} r={12} fill={String(f)} />
    </g>)}
    <defs><linearGradient id="mm-ig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#f9ce34" /><stop offset=".5" stopColor="#ee2a7b" /><stop offset="1" stopColor="#6228d7" /></linearGradient></defs>
    <path d="M19 26.5l1.2-3.6a5.6 5.6 0 1 1 2.2 2.2z" fill="none" stroke="#fff" strokeWidth={1.5} strokeLinejoin="round" />
    <rect x={18.5} y={50.5} width={11} height={11} rx={3.2} fill="none" stroke="#fff" strokeWidth={1.5} /><circle cx={24} cy={56} r={2.6} fill="none" stroke="#fff" strokeWidth={1.5} />
    <path d="M17.5 91l4-5 3 2.6 4-4.6-3.6 6-3-2.6z" fill="#fff" stroke="#fff" strokeWidth={1} strokeLinejoin="round" />
    <path d="M17.5 120l13-5.4-2.4 11-3.8-3-2 2.2-.6-3.6z" fill="#fff" />
    <Card x={104} y={14} w={124} h={122} r={8} />
    {[['Aysel H.', '#25d366', ''], ['Murad Q.', '#ee2a7b', ''], ['Kamilə R.', '#0a7cff', ''], ['Elnur T.', '#2aabee', 's2']].map(([n, c, k], i) => <g key={n} className={k}>
      <circle cx={118} cy={33 + i * 24} r={7} fill="#eef0f3" /><circle cx={123} cy={38 + i * 24} r={3.2} fill={c} stroke="#fff" strokeWidth={1} />
      <text x={131} y={32 + i * 24}>{n}</text><text x={131} y={41 + i * 24} className="mu sm">{['10:31 ✓✓', '10:36 ✓✓', '10:40 ✓✓', '10:44'][i]}</text>
      {i < 3 && <rect x={112} y={45 + i * 24} width={108} height={0.8} fill="#eef0f3" />}
    </g>)}
    <g className="s5"><rect x={176} y={110} width={46} height={18} rx={9} fill={OR} /><text x={199} y={122.5} textAnchor="middle" fill="#fff" className="wh">AI ✓</text></g>
  </Svg>,

  // AI call centre: the caller speaks, the operator writes the order down.
  zeng: <Svg>
    <circle cx={40} cy={75} r={30} fill="none" stroke={OK} strokeWidth={1.2} className="mm-pulse" />
    <circle cx={40} cy={75} r={22} fill={INK} />
    <path d="M32 67c1 8 7 14 15 15l3-4-5-3-2 2c-2-1-4-3-5-5l2-2-3-5z" fill="#fff" />
    {Array.from({ length: 11 }, (_, i) => <rect key={i} x={76 + i * 6.4} y={75 - [9, 15, 7, 19, 12, 22, 9, 16, 6, 13, 8][i] / 2} width={3.2} height={[9, 15, 7, 19, 12, 22, 9, 16, 6, 13, 8][i]} rx={1.6} fill={OK} className="mm-wave" style={{ animationDelay: `${-i * 0.13}s` }} />)}
    <Card x={152} y={22} w={76} h={106} r={8} />
    <text x={160} y={38}>TS-1284</text><text x={220} y={38} textAnchor="end" fill={OR} className="orr">AI</text>
    {[['Çay × 20', ''], ['Su × 10', 's2'], ['+1 ★', 's4']].map(([t, c], i) => <g key={t} className={c}><rect x={160} y={46 + i * 20} width={60} height={15} rx={4} fill={i === 2 ? '#fff4ee' : '#f4f5f7'} /><text x={165} y={56.5 + i * 20} fill={i === 2 ? OR : INK} className={i === 2 ? 'orr' : ''}>{t}</text></g>)}
    <text x={160} y={121} className="s5 big2">129,60</text>
    <Tick x={212} y={117} s={0.85} className="s6" />
  </Svg>,

  // Service desk: a ticket with a deadline is answered in time and closed.
  destek: <Svg>
    <Card x={16} y={18} w={148} h={114} r={8} />
    <text x={28} y={36}>#2291</text><text x={152} y={36} textAnchor="end" fill={OR} className="u5 orr">●</text><text x={152} y={36} textAnchor="end" fill={OK} className="s5 ok">✓</text>
    <rect x={28} y={46} width={70} height={22} rx={8} fill="#f1f3f5" /><text x={38} y={60}>Wi-Fi  ✕</text>
    <g className="s1"><rect x={82} y={76} width={70} height={22} rx={8} fill={INK} /><text x={92} y={90} fill="#fff" className="wh">Wi-Fi  ✓</text></g>
    <g className="s3"><rect x={28} y={106} width={62} height={16} rx={8} fill="#eaf5ef" /><text x={59} y={117} textAnchor="middle" fill={OK} className="ok">★ ★ ★ ★ ★</text></g>
    <circle cx={196} cy={62} r={26} fill="#fff" stroke={LINE} />
    <circle cx={196} cy={62} r={20} fill="none" stroke="#e6e9ed" strokeWidth={5} />
    <circle cx={196} cy={62} r={20} fill="none" stroke={OR} strokeWidth={5} strokeLinecap="round" pathLength={100} strokeDasharray="100 100" transform="rotate(-90 196 62)" className="mm-sla" />
    <text x={196} y={65.5} textAnchor="middle">SLA</text>
    <g className="s5"><rect x={170} y={100} width={52} height={20} rx={10} fill={OK} /><text x={196} y={113.5} textAnchor="middle" fill="#fff" className="wh">0:42 ✓</text></g>
  </Svg>,

  // Brand monitoring: the radar finds mentions and sorts them by tone.
  brend: <Svg>
    {[52, 36, 20].map((r) => <circle key={r} cx={78} cy={75} r={r} fill={r === 52 ? '#fff' : 'none'} stroke={LINE} />)}
    <path d="M26 75h104M78 23v104" stroke="#eef0f3" />
    <path d="M78 75L78 23A52 52 0 0 1 126 55z" fill={OR} opacity={0.16} className="mm-sweep" style={{ transformOrigin: '78px 75px', transformBox: 'view-box' }} />
    <circle cx={78} cy={75} r={3} fill={INK} />
    {[[100, 52, OK, ''], [56, 98, MU, ''], [104, 96, RED, 's2'], [52, 50, OK, 's5']].map(([x, y, c, k]) => <g key={`${x}${y}`} className={String(k)}><circle cx={Number(x)} cy={Number(y)} r={8} fill={String(c)} opacity={0.18} className="mm-ping" /><circle cx={Number(x)} cy={Number(y)} r={3.6} fill={String(c)} /></g>)}
    <g><Card x={146} y={22} w={82} h={46} r={8} /><circle cx={160} cy={36} r={6} fill="url(#mm-ig2)" /><text x={170} y={39}>@leyla.m</text><text x={154} y={58} fill={OK} className="ok">★ ★ ★ ★ ★</text></g>
    <g className="s3"><Card x={146} y={78} w={82} h={46} r={8} /><circle cx={160} cy={92} r={6} fill="#1877f2" /><text x={170} y={95}>«Nur Market»</text><text x={154} y={114} fill={RED} className="red">★ ★ ☆ ☆ ☆</text></g>
    <defs><linearGradient id="mm-ig2" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#f9ce34" /><stop offset=".5" stopColor="#ee2a7b" /><stop offset="1" stopColor="#6228d7" /></linearGradient></defs>
  </Svg>,

  // Marketing: a broadcast goes out; delivered, opened and clicked are counted.
  marketinq: <Svg>
    <g className="mm-fly"><rect x={18} y={54} width={52} height={38} rx={6} fill="#fff" stroke={INK} strokeWidth={1.5} /><path d="M19 57l25 19 25-19" fill="none" stroke={INK} strokeWidth={1.5} strokeLinejoin="round" /></g>
    <circle cx={66} cy={52} r={9} fill="#25d366" stroke="#fff" strokeWidth={2} /><path d="M62.2 54.6l.9-2.8a4.2 4.2 0 1 1 1.7 1.7z" fill="none" stroke="#fff" strokeWidth={1.2} strokeLinejoin="round" />
    {[0, 1, 2].map((i) => <path key={i} d={`M78 ${66 + i * 7}h${14 - i * 3}`} stroke={MU} strokeWidth={1.5} strokeLinecap="round" className="mm-dash" strokeDasharray="3 3" />)}
    {[['3 860', 122, INK, ''], ['1 912', 62, OK, 'mm-g2'], ['604', 22, OR, 'mm-g3']].map(([n, w, c, k], i) => <g key={String(n)}>
      <rect x={104} y={30 + i * 34} width={122} height={12} rx={6} fill="#e6e9ed" />
      <rect x={104} y={30 + i * 34} width={Number(w)} height={12} rx={6} fill={String(c)} className={String(k)} />
      <text x={104} y={25 + i * 34} className={['', 's2', 's4'][i]}>{n}</text><text x={226} y={25 + i * 34} textAnchor="end" className={`mu ${['', 's2', 's4'][i]}`}>{['100%', '49,5%', '15,6%'][i]}</text>
    </g>)}
    <text x={104} y={133} className="mu s6">NPS 72</text><Tick x={150} y={130} s={0.7} className="s6" />
  </Svg>,

  // Tasks: «My tasks» get ticked off, a task lands on its day in the calendar.
  lovhe: <Svg>
    <Card x={14} y={16} w={112} h={118} r={8} />
    {[['«Dəniz Otel»', 's1'], ['«Nur Market»', 's2'], ['«Kaspi L.»', 's3'], ['Sabinə H.', '']].map(([n, k], i) => <g key={n}>
      <rect x={24} y={28 + i * 26} width={14} height={14} rx={4} fill="#fff" stroke={i < 3 ? OK : '#c3c9d1'} strokeWidth={1.4} />
      {i < 3 && <g className={k}><rect x={24} y={28 + i * 26} width={14} height={14} rx={4} fill={OK} /><path d={`M27.5 ${35 + i * 26}l2.6 2.8 5-5.6`} fill="none" stroke="#fff" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" /></g>}
      <text x={45} y={38 + i * 26} className={i < 3 ? 'mu' : ''}>{n}</text>
      {i < 3 && <rect x={45} y={35 + i * 26} width={62} height={1} fill={MU} className={k} />}
    </g>)}
    <Card x={136} y={16} w={92} h={118} r={8} />
    {['B.e', 'Ç.a', 'Ç', 'C.a', 'C'].map((d, i) => <text key={d} x={147 + i * 17.6} y={31} textAnchor="middle" className="mu sm">{i + 8}</text>)}
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={140.5 + i * 17.6} y={36} width={13} height={90} rx={4} fill="#f4f5f7" />)}
    <rect x={140.5} y={42} width={13} height={22} rx={3} fill="#cfd8e6" /><rect x={158.1} y={58} width={13} height={30} rx={3} fill="#cfe6d9" /><rect x={193.3} y={46} width={13} height={18} rx={3} fill="#e6dccf" /><rect x={210.9} y={74} width={13} height={26} rx={3} fill="#cfd8e6" />
    <rect x={175.7} y={70} width={13} height={28} rx={3} fill={OR} className="mm-drop" />
  </Svg>,

  // Field sales: the agent drives the route, checks in at the point and takes a photo.
  sahe: <Svg>
    <rect x={12} y={12} width={216} height={126} rx={10} fill="#e9efe6" />
    <path d="M12 52h216M12 98h216M68 12v126M132 12v126M190 12v126" stroke="#fff" strokeWidth={5} />
    <path d="M12 118c40-6 60 14 90 20" fill="none" stroke="#cfe0ee" strokeWidth={10} />
    <path d="M36 98H68V52H132V98H190V52" fill="none" stroke="#f4b79c" strokeWidth={3} strokeDasharray="5 5" strokeLinejoin="round" />
    <path d="M36 98H68V52H132V98H190V52" fill="none" stroke={OR} strokeWidth={3.4} strokeLinejoin="round" strokeLinecap="round" pathLength={1} className="mm-route" />
    {[[68, 52, 's2'], [132, 98, 's4']].map(([x, y, k], i) => <g key={i}><circle cx={Number(x)} cy={Number(y)} r={8} fill="#fff" stroke={OR} strokeWidth={1.6} /><text x={Number(x)} y={Number(y) + 3} textAnchor="middle" fill={OR} className="orr">{i + 1}</text><Tick x={Number(x)} y={Number(y)} s={1.15} className={String(k)} /></g>)}
    <circle cx={190} cy={52} r={8} fill="#fff" stroke={OR} strokeWidth={1.6} /><text x={190} y={55} textAnchor="middle" fill={OR} className="orr">3</text>
    <circle cx={190} cy={52} r={16} fill="none" stroke={OK} strokeWidth={1.3} strokeDasharray="3 3" className="s5" />
    <g className="mm-agent"><circle cx={190} cy={52} r={9} fill={INK} stroke="#fff" strokeWidth={2} /><text x={190} y={55} textAnchor="middle" fill="#fff" className="wh sm">ER</text></g>
    <g className="s6"><rect x={150} y={72} width={44} height={36} rx={5} fill="#fff" stroke={LINE} />{[0, 1, 2, 3].map((i) => <rect key={i} x={155 + i * 9} y={78} width={6} height={18} rx={2} fill={[OR, '#e9c46a', BLUE, OK][i]} />)}<text x={172} y={104.5} textAnchor="middle" className="mu sm">GPS ✓</text></g>
  </Svg>,

  // Time tracking: arrivals are marked, the timesheet fills in day by day.
  tabel: <Svg>
    <Card x={14} y={16} w={150} h={118} r={8} />
    {['8', '9', '10', '11', '12'].map((d, i) => <text key={d} x={67 + i * 19} y={32} textAnchor="middle" className="mu sm">{d}</text>)}
    {['AK', 'MƏ', 'ER', 'SH'].map((n, r) => <g key={n}>
      <circle cx={34} cy={49 + r * 22} r={8} fill={['#e4dcf6', '#d9e7fb', '#dcefe4', '#f6e3d5'][r]} /><text x={34} y={52 + r * 22} textAnchor="middle" className="sm">{n}</text>
      {[0, 1, 2, 3, 4].map((c) => {
        const late = r === 1 && c === 2, off = r === 3 && c > 2;
        return <g key={c}><rect x={59 + c * 19} y={41 + r * 22} width={16} height={16} rx={4} fill="#f1f3f5" /><rect x={59 + c * 19} y={41 + r * 22} width={16} height={16} rx={4} fill={off ? '#cfd8e6' : late ? '#ffd9c7' : '#cfe9db'} className={['', '', '', 's2', 's4'][c]} />{late && <text x={67 + c * 19} y={52 + r * 22} textAnchor="middle" fill={OR} className="orr sm">+12</text>}</g>;
      })}
    </g>)}
    <circle cx={198} cy={52} r={24} fill="#fff" stroke={LINE} /><circle cx={198} cy={52} r={18} fill="none" stroke={INK} strokeWidth={1.5} />
    <path d="M198 52V40" stroke={INK} strokeWidth={2} strokeLinecap="round" className="mm-hand" style={{ transformOrigin: '198px 52px', transformBox: 'view-box' }} /><path d="M198 52h8" stroke={OR} strokeWidth={2} strokeLinecap="round" /><circle cx={198} cy={52} r={2} fill={INK} />
    <g className="s1"><rect x={172} y={92} width={52} height={20} rx={10} fill={OK} /><text x={198} y={105.5} textAnchor="middle" fill="#fff" className="wh">09:00 ✓</text></g>
    <text x={198} y={128} textAnchor="middle" className="mu s6">168 h</text>
  </Svg>,

  // Analytics: the bars grow, the forecast continues the line, the ranking gets its winner.
  analitika: <Svg>
    <Card x={14} y={16} w={136} h={118} r={8} />
    <path d="M26 118h112" stroke={LINE} />
    {[34, 52, 44, 70, 60].map((h, i) => <rect key={i} x={30 + i * 21} y={118 - h} width={13} height={h} rx={3} fill={i === 3 ? OR : '#c9d1dc'} className="mm-bar" style={{ animationDelay: `calc(var(--mm-d, 0s) + ${i * 0.12}s)`, transformOrigin: 'center bottom' }} />)}
    <path d="M36 88L57 70 78 78 99 50" fill="none" stroke={INK} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="mm-line" />
    <path d="M99 50L120 58 138 34" fill="none" stroke={INK} strokeWidth={1.8} strokeLinecap="round" strokeDasharray="3 4" className="s4" />
    <text x={26} y={32} className="s4">+18%</text>
    {[['2', 44, '#c9d1dc', '', 'MƏ'], ['1', 62, OR, 's5', 'AK'], ['3', 30, '#e0c9a6', '', 'ER']].map(([n, h, c, k, who], i) => <g key={String(n)} className={String(k)}>
      <rect x={160 + i * 24} y={124 - Number(h)} width={20} height={Number(h)} rx={4} fill={String(c)} />
      <text x={170 + i * 24} y={120} textAnchor="middle" fill={i === 1 ? '#fff' : INK} className={i === 1 ? 'wh' : ''}>{n}</text>
      <circle cx={170 + i * 24} cy={112 - Number(h)} r={8} fill="#fff" stroke={LINE} /><text x={170 + i * 24} y={115 - Number(h)} textAnchor="middle" className="sm">{who}</text>
    </g>)}
    <text x={194} y={30} textAnchor="middle" fill={OR} className="s6 orr">★ KPI</text>
  </Svg>,

  // Visitor analytics: the camera counts who came through the door.
  ziyaretci: <Svg>
    <rect x={14} y={14} width={140} height={122} rx={10} fill="#fff" stroke={LINE} />
    <path d="M14 80h44M110 80h44" stroke={INK} strokeWidth={4} strokeLinecap="round" /><path d="M58 80h52" stroke={OR} strokeWidth={2} strokeDasharray="4 4" className="mm-dash" />
    <path d="M84 30L52 80h64z" fill={BLUE} opacity={0.1} />
    <rect x={74} y={20} width={20} height={12} rx={4} fill={INK} /><circle cx={84} cy={32} r={4} fill={INK} /><circle cx={84} cy={32} r={1.6} fill="#7fd0ff" />
    {[[62, 'mm-w1', '#5b8def'], [106, 'mm-w2', '#e58f5a'], [84, 'mm-w3', '#57a67b']].map(([x, k, c]) => <g key={String(k)} className={String(k)}><circle cx={Number(x)} cy={104} r={7.5} fill={String(c)} /><circle cx={Number(x)} cy={104} r={3} fill="#ffffffc0" /></g>)}
    <Card x={166} y={26} w={62} h={52} r={8} />
    <text x={197} y={58} textAnchor="middle" className="big u2">126</text><text x={197} y={58} textAnchor="middle" className="big mm-c2">127</text><text x={197} y={58} textAnchor="middle" className="big mm-c3">128</text><text x={197} y={58} textAnchor="middle" className="big s5">129</text>
    <text x={197} y={70} textAnchor="middle" fill={OK} className="ok sm">▲ 12%</text>
    {[10, 16, 24, 30, 20, 14].map((h, i) => <rect key={i} x={170 + i * 9.6} y={124 - h} width={6.4} height={h} rx={2} fill={i === 3 ? OR : '#c9d1dc'} />)}
  </Svg>,

  // Price monitoring: a competitor drops the price overnight; in the morning you know.
  qiymet: <Svg>
    <Card x={14} y={16} w={140} h={118} r={8} />
    {[44, 70, 96].map((y) => <path key={y} d={`M26 ${y}h116`} stroke="#eef0f3" />)}
    <path d="M26 62L50 60 74 63 98 61 122 62 142 61" fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M26 48L50 50 74 47 98 49 110 52 122 84 142 86" fill="none" stroke={BLUE} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="mm-line2" />
    <g className="s4"><circle cx={122} cy={84} r={9} fill={RED} opacity={0.16} className="mm-ping" /><circle cx={122} cy={84} r={4} fill={RED} /><rect x={86} y={96} width={48} height={18} rx={9} fill={RED} /><text x={110} y={108.5} textAnchor="middle" fill="#fff" className="wh">−7% ▼</text></g>
    <text x={26} y={32}>4,80</text><text x={142} y={32} textAnchor="end" fill={BLUE} className="blu u4">4,95</text><text x={142} y={32} textAnchor="end" fill={RED} className="red s4">4,60</text>
    <g><Card x={166} y={34} w={62} h={76} r={8} /><rect x={176} y={46} width={42} height={30} rx={4} fill="#fff" stroke={INK} strokeWidth={1.4} /><path d="M177 48l20 14 20-14" fill="none" stroke={INK} strokeWidth={1.4} strokeLinejoin="round" /><rect x={176} y={86} width={42} height={14} rx={4} fill="#e3f1e8" /><text x={197} y={96.5} textAnchor="middle" fill={OK} className="ok sm">XLSX</text></g>
    <text x={197} y={126} textAnchor="middle" className="mu s5">08:00</text>
  </Svg>,

  // Procurement: request → tender → contract → payment.
  satinalma: <Svg>
    <rect x={38} y={44} width={164} height={4} rx={2} fill="#dfe3e8" /><rect x={38} y={44} width={164} height={4} rx={2} fill={OK} className="mm-flow" />
    {[0, 1, 2, 3].map((i) => <g key={i}>
      <circle cx={38 + i * 54.6} cy={46} r={15} fill="#fff" stroke="#c9ced6" strokeWidth={1.5} />
      <circle cx={38 + i * 54.6} cy={46} r={15} fill="#eaf5ef" stroke={OK} strokeWidth={1.6} className={['', 's3', 's5', 's6'][i]} />
    </g>)}
    <path d="M32 39h9l3 3v11H32zM35 46h6M35 49.5h4" fill="none" stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />
    <path d="M87 42l6 6M90 39l6 6-3 3-6-6zM91 47l-6 7M96 54h8" fill="none" stroke={INK} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M141 39h9l3 3v11h-12zM143 50c2-4 3-4 4-1s2-3 4-1" fill="none" stroke={INK} strokeWidth={1.4} strokeLinejoin="round" strokeLinecap="round" />
    <rect x={193} y={40} width={18} height={12} rx={2.5} fill="none" stroke={INK} strokeWidth={1.4} /><path d="M193 44.5h18" stroke={INK} strokeWidth={1.6} />
    {[['A', 58, ''], ['B', 44, ''], ['C', 34, 's3']].map(([n, w, k], i) => <g key={String(n)} className={String(k)}>
      <text x={60} y={86 + i * 18}>{n}</text><rect x={72} y={78 + i * 18} width={Number(w)} height={11} rx={5.5} fill={i === 2 ? OK : '#c9d1dc'} />
      <text x={78 + Number(w)} y={87 + i * 18} fill={i === 2 ? OK : MU} className={i === 2 ? 'ok' : 'mu'}>{['48 200', '45 900', '43 750 ✓'][i]}</text>
    </g>)}
    <g className="s6"><rect x={168} y={104} width={60} height={20} rx={10} fill={OK} /><text x={198} y={117.5} textAnchor="middle" fill="#fff" className="wh">43 750 ✓</text></g>
  </Svg>,
};
