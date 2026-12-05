/**
 * One small looping picture per module of the home page index: what the module does, as a little
 * isometric diorama on its own platform.
 * Owner, 2026-12-05: «мини-анимации, которые давали понять, о чём этот модуль», then on the first flat
 * version: «миниатюры какие-то не привлекательные и фон у них неудачный… может без фона… трёхмерно».
 *
 * Rules (modules.css has the keyframes):
 * - The drawing is 240×164, the frame shows its middle (viewBox 28 8 184 150). The ground is a 92×92 square; `pt(x, y, z)` puts a ground point on the screen
 *   (x runs down-right, y down-left, z up). Draw back to front: smaller x + y first.
 * - No coloured backdrop: the picture stands on the white tile. Made-up figures, no words to translate.
 * - The markup is the FINISHED picture. `s1`…`s6` drop a part in turn, `u2`…`u5` show a part only until
 *   that turn; with animation off (reduced motion) the finished picture is what stays.
 * - The base of every picture stands still. Only the new thing arrives, so a tile caught at any moment
 *   of its loop is not half empty.
 * - Never put an animated class on `Top` / `FaceL` / `FaceR`: CSS transform would replace their matrix.
 * - Keys are PRODUCT_LINEUP.live; scripts/check-lineup.mjs fails the build when a module has no picture.
 */
import type { CSSProperties, ReactNode } from 'react';

const C = 0.866, K = 0.5, OX = 120, OY = 48;
const n2 = (v: number) => +v.toFixed(2);
const pt = (x: number, y: number, z = 0): [number, number] => [n2(OX + (x - y) * C), n2(OY + (x + y) * K - z)];
const poly = (a: [number, number][]) => a.map((p) => p.join(',')).join(' ');

type Tone = { t: string; l: string; r: string };
const mix = (a: string, b: string, k: number) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
/** Three faces of one colour: lit top, own colour on the left, shaded right. */
const tone = (c: string): Tone => ({ t: mix(c, '#ffffff', 0.24), l: c, r: mix(c, '#0b0f16', 0.2) });

const INK = '#14181f', ORANGE = '#f65316', GREEN = '#22a672', BLUE = '#3676e8', RED = '#ea4f49', LINE = '#c5cbd4';
const WH: Tone = { t: '#ffffff', l: '#e6e9ef', r: '#d3d8e0' };
const GR: Tone = { t: '#e9ecf1', l: '#d3d8e0', r: '#bfc6d0' };
const PL: Tone = { t: '#e7ebf2', l: '#cdd4de', r: '#b9c2ce' };
const NK: Tone = { t: '#394150', l: '#1c212b', r: '#10141a' };
const OR = tone(ORANGE), GN = tone(GREEN), BL = tone(BLUE);
const YL = tone('#f3b432'), VI = tone('#775fee'), TN = tone('#ddb37c'), LD: Tone = { t: '#dff0e1', l: '#c2dcc7', r: '#abccb2' };

type Part = { className?: string; style?: CSSProperties };

const Box = ({ x, y, z = 0, w, d, h, c, className, style, flat }: { x: number; y: number; z?: number; w: number; d: number; h: number; c: Tone; flat?: boolean } & Part) => (
  <g className={className} style={style} strokeWidth={1.3} strokeLinejoin="round">
    {!flat && z === 0 && h >= 2 && <polygon points={poly([pt(x + 3, y + d), pt(x + w + 3.5, y + d + 3.5), pt(x + w + 3.5, y + 3.5), pt(x + w, y)])} fill={INK} opacity={0.1} stroke="none" />}
    <polygon points={poly([pt(x, y + d, z + h), pt(x + w, y + d, z + h), pt(x + w, y + d, z), pt(x, y + d, z)])} fill={c.l} stroke={c.l} />
    <polygon points={poly([pt(x + w, y, z + h), pt(x + w, y + d, z + h), pt(x + w, y + d, z), pt(x + w, y, z)])} fill={c.r} stroke={c.r} />
    <polygon points={poly([pt(x, y, z + h), pt(x + w, y, z + h), pt(x + w, y + d, z + h), pt(x, y + d, z + h)])} fill={c.t} stroke={c.t} />
  </g>
);

const Cyl = ({ x, y, z = 0, r, h, c, className, style }: { x: number; y: number; z?: number; r: number; h: number; c: Tone } & Part) => {
  const [cx, cy] = pt(x, y, z);
  const rx = n2(r * 1.2247), ry = n2(r * 0.7071);
  return (
    <g className={className} style={style}>
      {z === 0 && <ellipse cx={n2(cx + 2.6)} cy={n2(cy + 3)} rx={rx} ry={ry} fill={INK} opacity={0.1} />}
      <path d={`M${n2(cx - rx)} ${cy - h}V${cy}A${rx} ${ry} 0 0 0 ${n2(cx + rx)} ${cy}V${cy - h}z`} fill={c.l} />
      <path d={`M${n2(cx + rx * 0.2)} ${cy - h}H${n2(cx + rx)}V${cy}A${rx} ${ry} 0 0 1 ${n2(cx + rx * 0.2)} ${n2(cy + ry * 0.98)}z`} fill={c.r} />
      <ellipse cx={cx} cy={cy - h} rx={rx} ry={ry} fill={c.t} />
    </g>
  );
};

/** Draw flat on a horizontal plane: local x runs down-right, local y down-left. */
const Top = ({ x, y, z = 0, children }: { x: number; y: number; z?: number; children: ReactNode }) => {
  const [px, py] = pt(x, y, z);
  return <g transform={`matrix(${C} ${K} ${-C} ${K} ${px} ${py})`}>{children}</g>;
};
/** Draw on the left wall of a box: origin is its top-left corner (x, front y, top z). */
const FaceL = ({ x, y, z, children }: { x: number; y: number; z: number; children: ReactNode }) => {
  const [px, py] = pt(x, y, z);
  return <g transform={`matrix(${C} ${K} 0 1 ${px} ${py})`}>{children}</g>;
};
/** Draw on the right wall of a box: origin is the top of its front edge (right x, front y, top z). */
const FaceR = ({ x, y, z, children }: { x: number; y: number; z: number; children: ReactNode }) => {
  const [px, py] = pt(x, y, z);
  return <g transform={`matrix(${C} ${-K} 0 1 ${px} ${py})`}>{children}</g>;
};

/** A label that faces the viewer. */
const Pill = ({ x, y, w, c, tc = '#fff', children, className, line }: { x: number; y: number; w: number; c: string; tc?: string; children: ReactNode; line?: boolean } & Part) => (
  <g className={className}>
    <rect x={x - w / 2} y={y + 2} width={w} height={16} rx={8} fill={INK} opacity={0.13} />
    <rect x={x - w / 2} y={y} width={w} height={16} rx={8} fill={c} stroke={line ? '#d9dde3' : 'none'} />
    <text x={x} y={y + 11} textAnchor="middle" fill={tc}>{children}</text>
  </g>
);
/** A map pin standing on a ground point. */
const Pin = ({ x, y, z = 0, c, label, className }: { x: number; y: number; z?: number; c: string; label?: string } & Part) => {
  const [px, py] = pt(x, y, z);
  return (
    <g className={className}>
      <ellipse cx={px} cy={py} rx={4} ry={2.3} fill={c} opacity={0.3} />
      <path d={`M${px} ${py}v-10`} stroke={c} strokeWidth={2} strokeLinecap="round" />
      <circle cx={px} cy={py - 15} r={6.4} fill={c} />
      {label ? <text x={px} y={py - 12.4} textAnchor="middle" fill="#fff" className="sm">{label}</text> : <circle cx={px} cy={py - 15} r={2.2} fill="#fff" />}
    </g>
  );
};
/** A person, board-game style. */
const Peg = ({ x, y, z = 0, c, className }: { x: number; y: number; z?: number; c: Tone } & Part) => {
  const [px, py] = pt(x, y, z + 9);
  return (
    <g className={className}>
      <Cyl x={x} y={y} z={z} r={4.2} h={9} c={c} />
      <circle cx={px} cy={py - 5} r={4.8} fill={c.l} /><circle cx={px - 1.5} cy={py - 6.6} r={1.5} fill="#fff" opacity={0.55} />
    </g>
  );
};
/** A box that grows out of the ground: the part below the floor is clipped away. */
const Rise = ({ id, x, y, w, d, h, c, by, delay = 0, className = 'mm-rise' }: { id: string; x: number; y: number; w: number; d: number; h: number; c: Tone; by: number; delay?: number; className?: string }) => {
  const [lx, ly] = pt(x, y + d), [bx, bY] = pt(x + w, y + d), [rx, ry] = pt(x + w, y);
  return (
    <>
      <clipPath id={id}><path d={`M${n2(lx - 1.2)} ${n2(ly + 0.4)}L${bx} ${bY + 1}L${n2(rx + 1.2)} ${n2(ry + 0.4)}V-80H${n2(lx - 1.2)}z`} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <Box x={x} y={y} w={w} d={d} h={h} c={c} className={className} style={{ ['--h' as string]: `${by}px`, animationDelay: `calc(var(--mm-d, 0s) + ${delay}s)` } as CSSProperties} />
      </g>
    </>
  );
};
const later = (s: number): CSSProperties => ({ animationDelay: `calc(var(--mm-d, 0s) + ${s}s)` });

const Svg = ({ children }: { children: ReactNode }) => (
  <svg className="mm" viewBox="28 8 184 150" aria-hidden="true" focusable="false">
    <ellipse cx={120} cy={147} rx={80} ry={10} fill={INK} opacity={0.08} />
    <Box x={-3} y={-3} z={-7} w={98} d={98} h={7} c={PL} flat />
    <Top x={2} y={2}><rect width={88} height={88} rx={3} fill="none" stroke="#fff" strokeWidth={1.3} /></Top>
    {children}
  </svg>
);

const CHANNELS = ['#25d366', '#ee2a7b', '#0a7cff', '#2aabee'];

export const MINI: Record<string, ReactNode> = {
  // Sales: a deal climbs the stages of the pipeline and is won on the top step.
  satis: <Svg>
    <Box x={6} y={26} w={24} d={42} h={8} c={tone('#a9c0f5')} /><Box x={10} y={30} z={8} w={14} d={10} h={3} c={WH} />
    <Box x={34} y={26} w={24} d={42} h={20} c={tone('#7399ef')} /><Box x={38} y={30} z={20} w={14} d={10} h={3} c={WH} />
    <Box x={62} y={26} w={24} d={42} h={32} c={BL} /><Box x={62} y={26} z={32} w={24} d={42} h={3} c={GN} /><Box x={66} y={30} z={35} w={14} d={10} h={3} c={WH} />
    <g className="mm-hop"><Box x={68} y={52} z={35} w={12} d={12} h={8} c={OR} /><Box x={68} y={52} z={35} w={12} d={12} h={8} c={YL} className="mm-won" /></g>
    <Pill x={180} y={26} w={48} c={GREEN} className="s5">+6 726</Pill>
  </Svg>,

  // Purchasing: the deal asks suppliers, the best quote wins, the goods and the margin are known.
  techizat: <Svg>
    {[0, 1, 2].map((i) => <g key={i} className={i === 2 ? 's2' : undefined}>
      <Box x={8} y={10 + i * 26} w={34} d={18} h={5} c={WH} />
      <Top x={8} y={10 + i * 26} z={5}><circle cx={8} cy={9} r={3.6} fill={[BLUE, GREEN, '#f3b432'][i]} /><rect x={15} y={5.5} width={14} height={2.8} rx={1.4} fill={INK} /><rect x={15} y={10.5} width={9} height={2.4} rx={1.2} fill={LINE} /></Top>
      {i === 1 && <g className="s4"><Box x={8} y={36} w={34} d={18} h={8} c={GN} /><Top x={8} y={36} z={8}><path d="M11 9l4 4.4 8-9" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /></Top></g>}
    </g>)}
    <Top x={0} y={0}><path d="M44 45H54" stroke="#aab2bd" strokeWidth={1.8} strokeDasharray="3 3" strokeLinecap="round" className="mm-dash" /></Top>
    <Box x={56} y={30} w={30} d={30} h={24} c={TN} />
    <Top x={56} y={30} z={24}><rect x={12} y={0} width={6} height={30} fill={TN.r} /></Top>
    <FaceL x={56} y={60} z={24}><rect x={12} y={0} width={6} height={9} fill={mix(TN.l, '#0b0f16', 0.16)} /></FaceL>
    <Pill x={180} y={26} w={44} c={GREEN} className="s5">+18%</Pill>
  </Svg>,

  // Contracts: the document fills in, is signed and gets its seal.
  muqavile: <Svg>
    <Box x={66} y={4} w={10} d={24} h={22} c={VI} /><Box x={78} y={4} w={10} d={24} h={22} c={BL} />
    <Box x={8} y={12} w={54} d={74} h={2.5} c={WH} />
    <Top x={8} y={12} z={2.5}>
      <rect x={6} y={7} width={24} height={3.6} rx={1.8} fill={INK} />
      {[16, 22].map((y) => <rect key={y} x={6} y={y} width={42} height={2.2} rx={1.1} fill="#d5d9e0" />)}
      <rect x={6} y={29} width={42} height={9} rx={2} fill="#fff1e9" stroke="#ffc9ae" strokeWidth={0.8} />
      <rect x={9} y={32} width={26} height={3} rx={1.5} fill={ORANGE} className="s1" />
      {[43, 49].map((y) => <rect key={y} x={6} y={y} width={y === 49 ? 30 : 42} height={2.2} rx={1.1} fill="#d5d9e0" />)}
      <path d="M8 66c4-9 7-9 8-2s6-10 9-4 4 4 8-1 6 4 11 1" fill="none" stroke={BLUE} strokeWidth={2} strokeLinecap="round" pathLength={1} className="mm-sign" />
      <rect x={6} y={68} width={30} height={0.9} fill={LINE} />
      <g className="s5"><circle cx={44} cy={62} r={7} fill="none" stroke={GREEN} strokeWidth={1.8} /><path d="M40.6 62l2.6 2.9 4.6-5.4" fill="none" stroke={GREEN} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" /></g>
    </Top>
    <g className="mm-bob"><Cyl x={78} y={62} r={9} h={6} c={GN} /><Cyl x={78} y={62} z={6} r={4.4} h={12} c={NK} /><Cyl x={78} y={62} z={18} r={6} h={4} c={NK} /></g>
    <Pill x={180} y={26} w={48} c="#25d366" className="s2">4 8 2 1</Pill>
  </Svg>,

  // Bookings: the client picks a free slot in the calendar, the reminder goes out.
  gorus: <Svg>
    <Box x={8} y={8} w={76} d={76} h={4} c={WH} /><Box x={8} y={8} z={4} w={76} d={12} h={2.5} c={OR} />
    {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => {
      const busy = [[0, 0], [0, 2], [1, 1], [2, 0], [2, 3], [1, 3]].some(([a, b]) => a === r && b === c);
      const pick = r === 1 && c === 2;
      return <g key={`${r}${c}`}>
        <Box x={13 + c * 17.5} y={26 + r * 18.5} z={4} w={13} d={13} h={2.5} c={busy ? tone('#b9c0cb') : GR} />
        {pick && <g className="s2"><Box x={13 + c * 17.5} y={26 + r * 18.5} z={4} w={13} d={13} h={10} c={OR} /></g>}
      </g>;
    }))}
    <Pill x={180} y={26} w={46} c={GREEN} className="s4">11:00 ✓</Pill>
  </Svg>,

  // Finance: the invoice is paid by card, the debt goes to zero, the money lands.
  maliyye: <Svg>
    <Box x={6} y={22} w={44} d={62} h={2.5} c={WH} />
    <Top x={6} y={22} z={2.5}>
      <rect x={6} y={7} width={20} height={3.6} rx={1.8} fill={INK} /><rect x={6} y={14} width={30} height={2.2} rx={1.1} fill="#d5d9e0" />
      <rect x={6} y={24} width={26} height={7} rx={2} fill={INK} />
      <rect x={6} y={40} width={32} height={5} rx={2.5} fill="#e3e6eb" /><rect x={6} y={40} width={32} height={5} rx={2.5} fill={ORANGE} className="mm-debt fbl" />
      <circle cx={10} cy={53} r={3.4} fill={GREEN} className="mm-c5" /><rect x={16} y={51.6} width={16} height={2.8} rx={1.4} fill={GREEN} className="mm-c5" />
    </Top>
    <Top x={54} y={12}><rect width={34} height={24} rx={3} fill={INK} opacity={0.1} /></Top>
    <g className="mm-tap">
      <Box x={54} y={12} z={12} w={34} d={24} h={2.5} c={NK} />
      <Top x={54} y={12} z={14.5}><rect x={5} y={5} width={8} height={6.5} rx={1.3} fill="#f3b432" /><rect x={5} y={16} width={20} height={2.2} rx={1.1} fill="#fff" opacity={0.55} /></Top>
    </g>
    {[0, 1, 2].map((i) => <Cyl key={i} x={72} y={70} z={i * 4.6} r={9} h={4} c={YL} className={['', 's4', 's5'][i] || undefined} />)}
    <Pill x={180} y={26} w={46} c={GREEN} className="s4">✓ 0,00</Pill>
  </Svg>,

  // Loyalty: the purchase opens the gift, points and coins come by themselves.
  loyalliq: <Svg>
    {[0, 1, 2].map((i) => <Cyl key={i} x={18} y={30} z={i * 4.6} r={8} h={4} c={YL} className={i === 2 ? 's3' : undefined} />)}
    <Box x={36} y={36} w={36} d={36} h={22} c={OR} />
    <FaceL x={36} y={72} z={22}><rect x={15} y={0} width={6} height={22} fill="#f3b432" /></FaceL>
    <FaceR x={72} y={72} z={22}><rect x={15} y={0} width={6} height={22} fill={YL.r} /></FaceR>
    {[0, 1, 2].map((i) => { const [px, py] = pt(54 + (i - 1) * 9, 54 - (i - 1) * 9, 30); return <text key={i} x={px} y={py} textAnchor="middle" fill="#f3b432" className="mm-star" style={{ fontSize: 11, ...later(i * 0.35) }}>★</text>; })}
    <g className="mm-lid">
      <Box x={34} y={34} z={22} w={40} d={40} h={6} c={tone('#ff7a3d')} />
      <FaceL x={34} y={74} z={28}><rect x={17} y={0} width={6} height={6} fill="#f3b432" /></FaceL>
      <FaceR x={74} y={74} z={28}><rect x={17} y={0} width={6} height={6} fill={YL.r} /></FaceR>
      <Top x={34} y={34} z={28}><rect x={17} y={0} width={6} height={40} fill={YL.t} /><rect x={0} y={17} width={40} height={6} fill={YL.t} /></Top>
      <Cyl x={54} y={54} z={28} r={4.4} h={3.4} c={YL} />
    </g>
    <Pill x={180} y={26} w={40} c={GREEN} className="s3">+320</Pill>
  </Svg>,

  // Omnichannel: four channels fall into one feed, AI answers.
  omni: <Svg>
    {CHANNELS.map((c, i) => <g key={c}>
      <Cyl x={12} y={19 + i * 18} r={6.6} h={5} c={tone(c)} />
      <g className="mm-go" style={later(i * 0.9)}><Box x={22} y={16.5 + i * 18} w={6} d={5} h={2.6} c={tone(c)} /></g>
    </g>)}
    <Box x={50} y={6} w={34} d={80} h={7} c={NK} />
    <Top x={50} y={6} z={7}>
      <rect x={3} y={3} width={28} height={74} rx={2.6} fill="#fff" />
      {CHANNELS.map((c, i) => <g key={c} className={i === 3 ? 'mm-c4' : undefined}>
        <circle cx={9} cy={13 + i * 18} r={3.4} fill={c} /><rect x={15} y={10 + i * 18} width={12} height={2.6} rx={1.3} fill={INK} /><rect x={15} y={14.6 + i * 18} width={9} height={2.2} rx={1.1} fill={LINE} />
      </g>)}
    </Top>
    <Pill x={180} y={26} w={38} c={ORANGE} className="s6">AI ✓</Pill>
  </Svg>,

  // AI call centre: the phone rings, the operator writes the order down.
  zeng: <Svg>
    {[0, 1, 2].map((i) => { const [cx, cy] = pt(40, 56); return <ellipse key={i} cx={cx} cy={cy} rx={17.1} ry={9.9} fill="none" stroke={GREEN} strokeWidth={2} className="mm-ring fb" style={{ animationDelay: `${-i * 0.8}s` }} />; })}
    <Box x={18} y={42} w={8} d={28} h={46} c={NK} />
    <FaceR x={26} y={70} z={46}>
      <rect x={2.5} y={3} width={23} height={40} rx={2.6} fill="#262d3a" />
      <circle cx={14} cy={15} r={6.6} fill={GREEN} /><path d="M11 12.6c.4 3 2.6 5.2 5.6 5.6l1.1-1.5-1.9-1.1-.7.7c-.8-.4-1.5-1.1-1.9-1.9l.7-.7-1.1-1.9z" fill="#fff" />
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={5.5 + i * 3.8} y={28} width={2.2} height={9} rx={1.1} fill="#fff" className="mm-wave fb" style={{ animationDelay: `${-i * 0.17}s` }} />)}
    </FaceR>
    <Box x={52} y={20} w={32} d={56} h={3} c={WH} /><Box x={52} y={20} z={3} w={32} d={3} h={2} c={OR} />
    <Top x={52} y={20} z={3}>
      <rect x={5} y={8} width={14} height={3.6} rx={1.8} fill={INK} />
      {[0, 1, 2].map((i) => <g key={i} className={['', 's2', 's4'][i] || undefined}><rect x={5} y={15 + i * 10} width={22} height={7} rx={2} fill={i === 2 ? '#ffe9de' : '#eef0f4'} /><rect x={7.5} y={17.2 + i * 10} width={[13, 10, 8][i]} height={2.6} rx={1.3} fill={i === 2 ? ORANGE : INK} /></g>)}
      <rect x={5} y={47} width={14} height={4} rx={2} fill={INK} className="mm-c4" />
    </Top>
    <Pill x={180} y={26} w={52} c={GREEN} className="s5">129,60 ✓</Pill>
  </Svg>,

  // Service desk: a ticket with a deadline is answered in time and closed with five stars.
  destek: <Svg>
    <Box x={8} y={24} w={46} d={60} h={3} c={WH} />
    <Top x={8} y={24} z={3}>
      <rect x={5} y={8} width={16} height={3.6} rx={1.8} fill={INK} />
      <circle cx={39} cy={10} r={3.2} fill={RED} className="u5" /><circle cx={39} cy={10} r={3.2} fill={GREEN} className="mm-c4" />
      <g className="s3">{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={8 + i * 6.6} cy={52} r={2.5} fill="#f3b432" />)}</g>
    </Top>
    <Box x={8} y={24} z={3} w={46} d={3} h={2} c={BL} />
    <Box x={13} y={38} z={3} w={26} d={11} h={2.6} c={GR} />
    <Box x={23} y={54} z={3} w={26} d={11} h={2.6} c={NK} className="s1" />
    <Cyl x={74} y={34} r={16} h={9} c={OR} /><Cyl x={74} y={34} z={9} r={14} h={2} c={WH} />
    <Top x={74} y={34} z={11}>
      <circle r={10.5} fill="none" stroke="#e3e6eb" strokeWidth={3.6} />
      <circle r={10.5} fill="none" stroke={ORANGE} strokeWidth={3.6} strokeLinecap="round" pathLength={100} strokeDasharray="100 100" transform="rotate(-90)" className="mm-sla" />
      <circle r={2.2} fill={INK} />
    </Top>
    <Pill x={180} y={26} w={46} c={GREEN} className="s5">0:42 ✓</Pill>
  </Svg>,

  // Brand monitoring: the radar finds mentions and sorts them by tone.
  brend: <Svg>
    <Cyl x={46} y={46} r={38} h={5} c={NK} /><Cyl x={46} y={46} z={5} r={35} h={1.5} c={WH} />
    <Top x={46} y={46} z={6.5}>
      {[12, 23, 33].map((r) => <circle key={r} r={r} fill="none" stroke="#dfe3e9" strokeWidth={1.1} />)}
      <path d="M-33 0H33M0-33V33" stroke="#eceef2" strokeWidth={1} />
      <g className="mm-sweep fb"><rect x={-33} y={-33} width={66} height={66} fill="none" /><path d="M0 0L0-33A33 33 0 0 1 23.3-23.3z" fill={ORANGE} opacity={0.24} /></g>
      <circle r={2.8} fill={INK} />
    </Top>
    <Pin x={28} y={30} z={6.5} c={GREEN} className="s5" />
    <Pin x={64} y={32} z={6.5} c={GREEN} />
    <Pin x={30} y={62} z={6.5} c="#8a93a0" />
    <Pin x={62} y={64} z={6.5} c={RED} className="s2" />
    <Pill x={180} y={20} w={54} c="#fff" tc={GREEN} line>★ ★ ★ ★ ★</Pill>
    <Pill x={180} y={42} w={54} c="#fff" tc={RED} line className="s3">★ ★ ☆ ☆ ☆</Pill>
  </Svg>,

  // Marketing: one broadcast goes out to many people; delivered and opened are counted.
  marketinq: <Svg>
    <Box x={8} y={28} w={26} d={36} h={5} c={WH} />
    <Top x={8} y={28} z={5}><rect x={1.2} y={1.2} width={23.6} height={33.6} rx={1.6} fill="none" stroke={INK} strokeWidth={1.6} /><path d="M1.5 1.5L13 19 24.5 1.5" fill="none" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" /></Top>
    <Cyl x={20} y={78} r={6.4} h={4} c={tone('#25d366')} />
    {[0, 1, 2, 3].map((i) => <g key={i} className="mm-send" style={later(i * 1)}><Box x={38} y={11 + i * 20} w={7} d={6} h={2.4} c={OR} /></g>)}
    {[0, 1, 2, 3].map((i) => <g key={i}><Peg x={72} y={14 + i * 20} c={tone('#aeb6c2')} /><Peg x={72} y={14 + i * 20} c={GN} className={['', 's3', 's4', 's5'][i] || undefined} /></g>)}
    <Pill x={180} y={26} w={46} c={GREEN} className="s5">49,5%</Pill>
  </Svg>,

  // Tasks: «My tasks» get ticked off one by one, done work piles up.
  lovhe: <Svg>
    <Box x={3} y={5} w={56} d={84} h={2} c={OR} /><Box x={6} y={8} z={2} w={50} d={78} h={1.6} c={WH} /><Box x={22} y={5} z={3.6} w={18} d={7} h={3} c={NK} />
    {[0, 1, 2, 3].map((i) => <g key={i}>
      <Box x={11} y={20 + i * 16} z={3.6} w={9} d={9} h={3.4} c={GR} />
      {i < 3 && <Box x={11} y={20 + i * 16} z={3.6} w={9} d={9} h={3.4} c={GN} className={['', 's2', 's4'][i] || undefined} />}
      <Top x={6} y={8} z={3.6}><rect x={19} y={15 + i * 16} width={i === 1 ? 18 : 24} height={3} rx={1.5} fill={i < 3 ? LINE : INK} /></Top>
    </g>)}
    <Box x={64} y={42} w={24} d={30} h={1.6} c={GR} />
    {[0, 1, 2].map((i) => <Box key={i} x={66} y={45} z={1.6 + i * 4.6} w={20} d={24} h={3.6} c={[BL, YL, OR][i]} className={['', 's2', 's4'][i] || undefined} />)}
    <Pill x={180} y={26} w={38} c={GREEN} className="s4">3 / 4</Pill>
  </Svg>,

  // Field sales: the agent drives the route through the town and checks in at every point.
  sahe: <Svg>
    <Box x={0} y={0} w={92} d={92} h={2} c={LD} />
    <Top x={0} y={0} z={2}>
      <path d="M0 28H92M0 58H92M30 0V92M54 0V92" stroke="#fff" strokeWidth={5.5} />
      <rect x={35} y={33} width={14} height={20} rx={2.4} fill="#b9dfc1" />
      <path d="M4 58H30V28H54V58H86" fill="none" stroke="#f9b999" strokeWidth={2.6} strokeDasharray="4 4" strokeLinejoin="round" />
      <path d="M4 58H30V28H54V58H86" fill="none" stroke={ORANGE} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" pathLength={1} className="mm-route" />
    </Top>
    <Box x={6} y={6} z={2} w={18} d={16} h={12} c={WH} /><Box x={60} y={6} z={2} w={22} d={14} h={18} c={WH} />
    <Pin x={54} y={28} z={2} c={ORANGE} label="2" /><Pin x={54} y={28} z={2} c={GREEN} label="✓" className="s3" />
    <Pin x={30} y={58} z={2} c={ORANGE} label="1" /><Pin x={30} y={58} z={2} c={GREEN} label="✓" className="s2" />
    <Pin x={86} y={58} z={2} c={ORANGE} label="3" />
    <g className="mm-agent"><Cyl x={86} y={58} z={2} r={5.2} h={5} c={NK} /></g>
    <Box x={8} y={68} z={2} w={14} d={16} h={7} c={WH} /><Box x={64} y={68} z={2} w={18} d={16} h={10} c={WH} />
    <Pill x={180} y={26} w={44} c={GREEN} className="s6">GPS ✓</Pill>
  </Svg>,

  // Time tracking: people clock in, the timesheet fills in day by day.
  tabel: <Svg>
    <Cyl x={32} y={30} r={22} h={6} c={WH} />
    <Top x={32} y={30} z={6}>
      <circle r={17} fill="none" stroke={INK} strokeWidth={1.8} />
      <path d="M0-15v3M0 15v-3M-15 0h3M15 0h-3" stroke={INK} strokeWidth={1.6} strokeLinecap="round" />
      <path d="M0 0H9" stroke={ORANGE} strokeWidth={2.4} strokeLinecap="round" />
      <g className="mm-hand fb"><rect x={-14} y={-14} width={28} height={28} fill="none" /><path d="M0 0V-12.5" stroke={INK} strokeWidth={2.4} strokeLinecap="round" /></g>
      <circle r={2.4} fill={INK} />
    </Top>
    <Peg x={72} y={20} c={BL} /><Peg x={84} y={34} c={VI} className="s1" />
    {[0, 1, 2, 3, 4].map((i) => <g key={i}>
      <Box x={5 + i * 17} y={68} w={13} d={13} h={3.6} c={GR} />
      <Box x={5 + i * 17} y={68} w={13} d={13} h={3.6} c={i === 2 ? OR : GN} className={['', '', '', 's3', 's5'][i] || undefined} />
    </g>)}
    <Pill x={180} y={26} w={48} c={GREEN} className="s2">09:00 ✓</Pill>
  </Svg>,

  // Analytics: the bars grow, the forecast continues the line, the ranking gets its winner.
  analitika: <Svg>
    {[16, 26, 22, 40, 31].map((h, i) => <Rise key={i} id={`mmc-an${i}`} x={8 + i * 16} y={20} w={11} d={14} h={h} by={n2(h * 0.6)} delay={i * 0.12} c={i === 3 ? OR : tone('#aab7cc')} />)}
    <path d={`M${[16, 26, 22, 40].map((h, i) => pt(13.5 + i * 16, 27, h + 7).join(' ')).join('L')}`} fill="none" stroke={INK} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="mm-line" />
    <path d={`M${pt(61.5, 27, 47).join(' ')}L${pt(86, 27, 62).join(' ')}`} fill="none" stroke={INK} strokeWidth={1.9} strokeLinecap="round" strokeDasharray="3 4" className="s4" />
    <Box x={22} y={62} w={15} d={16} h={8} c={GR} /><Peg x={29.5} y={70} z={8} c={BL} />
    <Box x={38} y={62} w={15} d={16} h={15} c={YL} /><Peg x={45.5} y={70} z={15} c={OR} className="s5" />
    <Box x={54} y={62} w={15} d={16} h={5} c={TN} /><Peg x={61.5} y={70} z={5} c={VI} />
    <Pill x={180} y={26} w={44} c={GREEN} className="s4">+18%</Pill>
  </Svg>,

  // Visitor analytics: the camera over the door counts everyone who comes in.
  ziyaretci: <Svg>
    <Top x={0} y={0}><path d="M46 43L24 88H68z" fill={BLUE} opacity={0.12} /><path d="M32 54H60" stroke={ORANGE} strokeWidth={1.8} strokeDasharray="3 3" className="mm-dash" /></Top>
    <Box x={4} y={36} w={28} d={5} h={30} c={WH} />
    <Box x={32} y={36} z={24} w={28} d={5} h={6} c={NK} />
    <Box x={43} y={41} z={19} w={6} d={4} h={5} c={OR} />
    <Box x={60} y={36} w={28} d={5} h={30} c={WH} />
    <g className="mm-w3"><Peg x={46} y={64} c={GN} /></g>
    <g className="mm-w1"><Peg x={38} y={70} c={BL} /></g>
    <g className="mm-w2"><Peg x={54} y={78} c={OR} /></g>
    <g>
      <rect x={158} y={22} width={44} height={16} rx={8} fill={INK} opacity={0.13} /><rect x={158} y={20} width={44} height={16} rx={8} fill={INK} />
      {['126', '127', '128', '129'].map((v, i) => <text key={v} x={180} y={31} textAnchor="middle" fill="#fff" className={['u2', 'mm-c2', 'mm-c3', 'mm-c4'][i]}>{v}</text>)}
    </g>
    <Pill x={180} y={42} w={44} c="#fff" tc={GREEN} line>▲ 12%</Pill>
  </Svg>,

  // Price monitoring: a competitor drops the price overnight; in the morning you know.
  qiymet: <Svg>
    <Box x={12} y={34} w={20} d={20} h={32} c={NK} />
    <Rise id="mmc-qi" x={42} y={34} w={20} d={20} h={40} by={0} c={BL} className="mm-sink" />
    <Box x={62} y={62} w={24} d={24} h={2.5} c={WH} />
    <Top x={62} y={62} z={2.5}><rect x={4} y={4} width={16} height={6} rx={2} fill={GREEN} /><rect x={4} y={13} width={16} height={2.2} rx={1.1} fill={LINE} /><rect x={4} y={17.5} width={11} height={2.2} rx={1.1} fill={LINE} /></Top>
    <Pill x={98} y={22} w={28} c="#fff" tc={INK} line>4,80</Pill>
    <g>
      <rect x={128} y={8} width={28} height={16} rx={8} fill="#fff" stroke="#d9dde3" />
      <text x={142} y={19} textAnchor="middle" fill={BLUE} className="u4">4,95</text><text x={142} y={19} textAnchor="middle" fill={RED} className="mm-c5">4,60</text>
    </g>
    <Pill x={180} y={30} w={46} c={RED} className="s4">−7% ▼</Pill>
    <Pill x={180} y={52} w={46} c="#fff" tc={INK} line className="s5">08:00</Pill>
  </Svg>,

  // Procurement: request → tender → contract → payment; the best bid wins.
  satinalma: <Svg>
    {[30, 23, 16].map((h, i) => <Box key={i} x={18 + i * 20} y={6} w={14} d={14} h={h} c={i === 2 ? GN : tone('#a9c0f5')} className={i === 2 ? 's3' : undefined} />)}
    <Top x={0} y={0}>
      <path d="M12 50H80" stroke="#d3d8e0" strokeWidth={3.4} strokeLinecap="round" />
      <path d="M12 50H80" stroke={GREEN} strokeWidth={3.4} strokeLinecap="round" className="mm-flow fbl" />
    </Top>
    {[12, 34.7, 57.3, 80].map((x, i) => <g key={x}>
      <Cyl x={x} y={50} r={9} h={6} c={WH} />
      <Cyl x={x} y={50} r={9} h={6} c={GN} className={['', 's3', 's5', 's6'][i] || undefined} />
    </g>)}
    <g className="mm-pad"><Box x={76} y={46} z={6} w={8} d={8} h={8} c={OR} /></g>
    {[0, 1].map((i) => <Cyl key={i} x={66} y={80} z={i * 4.6} r={8} h={4} c={YL} className={i ? 's6' : undefined} />)}
    <Pill x={180} y={26} w={54} c={GREEN} className="s6">43 750 ✓</Pill>
  </Svg>,
};
