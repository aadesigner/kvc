import { memo } from "react";

/**
 * Decorative Korean city skylines either side of the hero road: Seoul on the left
 * (Namsan with N Seoul Tower, Lotte World Tower, apartment blocks) and Busan on the right
 * (Haeundae towers, Gwangan Bridge). Shares the road's scale, so building bases follow the
 * road's top edge; the road is drawn in front.
 */

type Pt = [number, number];

// The road svg uses a "slice" fit, so at common desktop widths the outer ~11% of the 1440 design
// width is cropped. Each cluster is nudged inward so its landmarks stay visible; building bases are
// looked up at the shifted x so they still follow the road edge exactly.
const LDX = 150;
const RDX = -100;

// Top edge of the road (road centre line minus half its width), sampled per side.
const LEFT_BASE: Pt[] = [[-20, 162], [100, 156], [200, 143], [300, 126], [400, 106], [500, 90]];
const RIGHT_BASE: Pt[] = [[860, 88], [1020, 114], [1100, 123], [1160, 131], [1240, 134], [1312, 133], [1400, 126], [1520, 112]];

function baseAt(x: number): number {
  const pts = x < 720 ? LEFT_BASE : RIGHT_BASE;
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    if (x <= pts[i][0]) {
      const [x0, y0] = pts[i - 1];
      const [x1, y1] = pts[i];
      return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
  }
  return pts[pts.length - 1][1];
}

// Namsan hill: the grass ends where the slope meets the road; its underside follows the road's top
// edge (tucked 12 units under it) so no strip of background shows between grass and asphalt.
const hillBottom = (gx: number) => Math.round((baseAt(gx + LDX) + 12) * 10) / 10;
const HILL_D =
  `M-420 ${hillBottom(-420)} L-420 126 L-20 126 C30 124 66 100 118 100 C168 100 196 111 214 124 ` +
  [214, 150, 50, -50, -170].map((gx) => `L${gx} ${hillBottom(gx)}`).join(" ") +
  " Z";

type Bld = { x: number; w: number; h: number; near?: boolean; roof?: boolean };

const SEOUL: Bld[] = [
  { x: 232, w: 30, h: 58 },
  { x: 262, w: 26, h: 44, near: true, roof: true },
  { x: 356, w: 26, h: 52, near: true, roof: true },
  { x: 382, w: 22, h: 40 },
  { x: 404, w: 26, h: 56, near: true },
  { x: 432, w: 24, h: 38, roof: true },
];
// Apartment blocks in front of the Namsan hill, at the left edge.
const SEOUL_APT: Bld[] = [
  { x: -8, w: 34, h: 70, near: true, roof: true },
  { x: 24, w: 28, h: 52, near: true },
];
const BUSAN: Bld[] = [
  { x: 880, w: 24, h: 52 },
  { x: 904, w: 26, h: 68, near: true, roof: true },
  { x: 982, w: 24, h: 60 },
  { x: 1006, w: 22, h: 78, near: true },
  { x: 1066, w: 22, h: 70 },
  { x: 1088, w: 26, h: 54, near: true, roof: true },
  { x: 1114, w: 20, h: 64 },
  { x: 1134, w: 24, h: 40, near: true },
];

// Gwangan Bridge: deck, two pylons, main cable and hangers.
const DECK_Y = 120;
const PYLONS = [1262, 1380];
const PYLON_TOP = 50;
const CABLES: Array<[Pt, Pt, Pt]> = [
  [[1190, DECK_Y - 2], [1226, 62], [PYLONS[0], PYLON_TOP + 2]],
  [[PYLONS[0], PYLON_TOP + 2], [(PYLONS[0] + PYLONS[1]) / 2, 112], [PYLONS[1], PYLON_TOP + 2]],
  [[PYLONS[1], PYLON_TOP + 2], [1414, 62], [1480, DECK_Y - 2]],
];
function quad([p0, p1, p2]: [Pt, Pt, Pt], t: number): Pt {
  const u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]];
}
const HANGERS: Array<{ x: number; y: number }> = CABLES.flatMap((c) =>
  Array.from({ length: 7 }, (_, i) => {
    const [x, y] = quad(c, (i + 1) / 8);
    return { x: Math.round(x), y: Math.round(y) };
  }),
);

function Block({ b, i, dx }: { b: Bld; i: number; dx: number }) {
  const cls = b.near ? "sk-near" : "sk-far";
  const base = baseAt(b.x + b.w / 2 + dx);
  const top = base - b.h;
  const lit = [0, 1].map((k) => ({
    x: b.x + 4 + ((i * 7 + k * 11) % Math.max(1, Math.floor(b.w - 9))),
    y: top + 8 + ((i * 13 + k * 17) % Math.max(1, Math.floor(b.h - 16))),
    d: ((i * 5 + k * 3) % 9) * 0.55,
  }));
  return (
    <g>
      <rect className={cls} x={b.x} y={top} width={b.w} height={b.h + 24} rx="1.2" />
      <rect fill="url(#skw)" x={b.x} y={top} width={b.w} height={b.h + 24} rx="1.2" />
      {b.roof ? <rect className={cls} x={b.x + b.w * 0.3} y={top - 4} width={b.w * 0.4} height="4.5" rx=".8" /> : null}
      {lit.map((l, k) => (
        <rect key={k} className="sk-lit" x={l.x} y={l.y} width="2.4" height="3" rx=".4" style={{ animationDelay: `${l.d}s` }} />
      ))}
    </g>
  );
}

export const KvdSkyline = memo(function KvdSkyline() {
  return (
    <svg
      className="hero-skyline"
      viewBox="0 48 1440 172"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <pattern id="skw" width="6" height="7" patternUnits="userSpaceOnUse">
          <rect x="1.4" y="1.6" width="2.4" height="3" rx=".4" fill="#fff" opacity=".75" />
        </pattern>
      </defs>

      {/* ---- Seoul ---- */}
      <g transform={`translate(${LDX} 0)`}>
      <path
        className="sk-hill"
        d={HILL_D}
      />
      <g className="sk-near">
        {/* N Seoul Tower on Namsan */}
        <rect x="116.6" y="72" width="2.8" height="30" />
        <rect x="113" y="86" width="10" height="3.4" rx="1" />
        <ellipse cx="118" cy="70" rx="7.4" ry="3.6" />
        <rect x="114.4" y="64" width="7.2" height="4" rx="1.2" />
        <rect x="117.4" y="46" width="1.2" height="19" />
      </g>
      {SEOUL.map((b, i) => <Block key={`s${i}`} b={b} i={i} dx={LDX} />)}
      {/* Lotte World Tower */}
      <path
        className="sk-near"
        d={`M316 ${baseAt(331 + LDX) + 24} L322 ${baseAt(331 + LDX) - 60} L327 ${baseAt(331 + LDX) - 86} L331 ${baseAt(331 + LDX) - 98} L335 ${baseAt(331 + LDX) - 86} L340 ${baseAt(331 + LDX) - 60} L346 ${baseAt(331 + LDX) + 24} Z`}
      />
      <path fill="url(#skw)" d={`M322 ${baseAt(331 + LDX) - 60} L327 ${baseAt(331 + LDX) - 86} L331 ${baseAt(331 + LDX) - 98} L335 ${baseAt(331 + LDX) - 86} L340 ${baseAt(331 + LDX) - 60} L346 ${baseAt(331 + LDX) + 24} L316 ${baseAt(331 + LDX) + 24} Z`} opacity=".8" />
      {SEOUL_APT.map((b, i) => <Block key={`a${i}`} b={b} i={i + 3} dx={LDX} />)}

      </g>

      {/* ---- Busan ---- */}
      <g transform={`translate(${RDX} 0)`}>
      {BUSAN.map((b, i) => <Block key={`b${i}`} b={b} i={i + 5} dx={RDX} />)}
      {/* Haeundae LCT Landmark Tower */}
      <path
        className="sk-near"
        d={`M1038 ${baseAt(1050 + RDX) + 24} L1040 ${baseAt(1050 + RDX) - 70} L1044 ${baseAt(1050 + RDX) - 92} L1049 ${baseAt(1050 + RDX) - 108} L1054 ${baseAt(1050 + RDX) - 92} L1058 ${baseAt(1050 + RDX) - 70} L1060 ${baseAt(1050 + RDX) + 24} Z`}
      />
      <path fill="url(#skw)" d={`M1040 ${baseAt(1050 + RDX) - 70} L1044 ${baseAt(1050 + RDX) - 92} L1049 ${baseAt(1050 + RDX) - 108} L1054 ${baseAt(1050 + RDX) - 92} L1058 ${baseAt(1050 + RDX) - 70} L1060 ${baseAt(1050 + RDX) + 24} L1038 ${baseAt(1050 + RDX) + 24} Z`} opacity=".8" />
      {/* Gwangan Bridge */}
      <g className="sk-bridge">
        {PYLONS.map((px) => (
          <g key={px}>
            <rect className="sk-near" x={px - 2.6} y={PYLON_TOP} width="5.2" height={baseAt(px + RDX) + 24 - PYLON_TOP} />
            <rect className="sk-near" x={px - 3.6} y={PYLON_TOP + 26} width="7.2" height="3" />
            <rect className="sk-near" x={px - 3.6} y={PYLON_TOP + 56} width="7.2" height="3" />
          </g>
        ))}
        <rect className="sk-near" x="1180" y={DECK_Y} width="480" height="3.4" rx="1" />
        {[1222, 1320, 1420, 1470].map((px) => (
          <rect key={px} className="sk-far" x={px} y={DECK_Y} width="3" height={Math.max(6, baseAt(px + RDX) + 24 - DECK_Y)} />
        ))}
        {CABLES.map((c, i) => (
          <path key={i} className="sk-cable" d={`M${c[0][0]} ${c[0][1]} Q${c[1][0]} ${c[1][1]} ${c[2][0]} ${c[2][1]}`} />
        ))}
        {HANGERS.map((h, i) => (
          <line key={i} className="sk-cable sk-hanger" x1={h.x} y1={h.y} x2={h.x} y2={DECK_Y} />
        ))}
      </g>
      </g>
    </svg>
  );
});
