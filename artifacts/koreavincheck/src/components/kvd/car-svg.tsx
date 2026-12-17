import { cn } from "@/lib/utils";

type Bind = (id: string) => {
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onFocus: () => void;
  onBlur: () => void;
  onClick: () => void;
};

const MARKERS: { id: string; n: number; x: number; y: number }[] = [
  { id: "p1", n: 1, x: 130, y: 52 },
  { id: "p2", n: 2, x: 130, y: 108 },
  { id: "p3", n: 3, x: 196, y: 244 },
  { id: "p4", n: 4, x: 64, y: 410 },
  { id: "p5", n: 5, x: 130, y: 500 },
];

/** Top-down damage diagram from the design reference. Panels light up in sync with the list. */
export function KvdCarSvg({ label, on, bind }: { label: string; on: (id: string) => boolean; bind: Bind }) {
  const part = (id: string, cls: string, d: string) => <path className={cn("part", cls, on(id) && "on")} data-part={id} d={d} />;
  return (
    <svg className="car3" viewBox="0 0 260 548" role="img" aria-label={label}>
      <defs>
        <clipPath id="c3clip"><path id="c3shape" d="M130 30C168 30 195 38 201 60C205 74 206 88 206 104L207 158C205 178 204 188 204 208L204 338C204 353 205 363 207 380L207 438C207 478 195 508 167 514C149 517 111 517 93 514C65 508 53 478 53 438L53 380C55 363 56 353 56 338L56 208C56 188 55 178 53 158L54 104C54 88 55 74 59 60C65 38 92 30 130 30Z" /></clipPath>
        <linearGradient id="c3paint" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#D9DEE8" /><stop offset=".18" stopColor="#F4F6FA" /><stop offset=".5" stopColor="#FFFFFF" /><stop offset=".82" stopColor="#F4F6FA" /><stop offset="1" stopColor="#D9DEE8" /></linearGradient>
        <linearGradient id="c3glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#46536F" /><stop offset=".55" stopColor="#232C42" /><stop offset="1" stopColor="#1A2134" /></linearGradient>
        <linearGradient id="c3glass2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#46536F" /><stop offset="1" stopColor="#1A2134" /></linearGradient>
        <linearGradient id="c3roof" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#E7EAF1" /><stop offset=".5" stopColor="#FDFDFE" /><stop offset="1" stopColor="#E7EAF1" /></linearGradient>
        <pattern id="c3hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="rgba(230,57,70,.16)" /><rect width="2" height="6" fill="rgba(230,57,70,.55)" /></pattern>
        <filter id="c3shadow" x="-20%" y="-10%" width="140%" height="120%"><feGaussianBlur stdDeviation="7" /></filter>
      </defs>
      <text className="c3-lbl" x="130" y="13">FRONT</text>
      <text className="c3-lbl" x="130" y="543">REAR</text>
      <text className="c3-lbl" x="12" y="276">L</text>
      <text className="c3-lbl" x="248" y="276">R</text>
      <rect x="58" y="44" width="144" height="474" rx="60" fill="rgba(20,28,50,.22)" filter="url(#c3shadow)" />
      <rect className="c3-tyre" x="44" y="96" width="14" height="60" rx="6" /><rect className="c3-tyre" x="202" y="96" width="14" height="60" rx="6" />
      <rect className="c3-tyre" x="44" y="384" width="14" height="60" rx="6" /><rect className="c3-tyre" x="202" y="384" width="14" height="60" rx="6" />
      <path className="c3-mirror" d="M56 196L38 190C33 189 31 194 33 198L37 206L56 208Z" /><path className="c3-mirror" d="M204 196L222 190C227 189 229 194 227 198L223 206L204 208Z" />
      <use href="#c3shape" className="c3-body" />
      <g clipPath="url(#c3clip)">
        {part("p1", "rep", "M40 20H220V66C190 58 70 58 40 66Z")}
        {part("p2", "fix", "M70 66C100 61 160 61 190 66L188 160C152 150 108 150 72 160Z")}
        {part("p3", "paint", "M188 212L220 212L220 276L186 276Z")}
        {part("p4", "paint", "M40 338L74 338L74 452C60 448 48 446 40 446Z")}
        {part("p5", "fix", "M40 470C80 478 180 478 220 470V530H40Z")}
        <path className="c3-glass" d="M74 166C106 156 154 156 186 166L176 216C148 210 112 210 84 216Z" />
        <path className="c3-roof" d="M84 220C112 214 148 214 176 220L178 330C148 336 112 336 82 330Z" />
        <path className="c3-sun" d="M98 232C118 229 142 229 162 232L162 286C142 289 118 289 98 286Z" />
        <path className="c3-glass2" d="M82 334C112 340 148 340 178 334L188 380C152 388 108 388 72 380Z" />
        <path className="c3-side" d="M74 170L82 218L80 330L71 378L66 372L66 176Z" /><path className="c3-side" d="M186 170L178 218L180 330L189 378L194 372L194 176Z" />
        <path className="c3-seam" d="M58 66C100 58 160 58 202 66" />
        <path className="c3-seam" d="M70 66L72 160M190 66L188 160" />
        <path className="c3-seam" d="M100 74C98 104 98 130 100 152M160 74C162 104 162 130 160 152" />
        <path className="c3-seam" d="M53 212H70M190 212H207M53 276H68M192 276H207M53 338H70M190 338H207" />
        <path className="c3-seam" d="M74 396C110 404 150 404 186 396" />
        <path className="c3-seam" d="M56 470C90 478 170 478 204 470" />
        <rect className="c3-handle" x="62" y="246" width="3" height="13" rx="1.5" /><rect className="c3-handle" x="195" y="246" width="3" height="13" rx="1.5" />
        <rect className="c3-handle" x="62" y="308" width="3" height="13" rx="1.5" /><rect className="c3-handle" x="195" y="308" width="3" height="13" rx="1.5" />
        <path className="c3-head" d="M62 58C66 44 78 38 96 36L104 44C86 46 74 50 64 62Z" /><path className="c3-head" d="M198 58C194 44 182 38 164 36L156 44C174 46 186 50 196 62Z" />
        <path className="c3-drl" d="M104 40C120 37 140 37 156 40" />
        <path className="c3-tail" d="M60 476C84 486 176 486 200 476L199 482C176 492 84 492 61 482Z" />
      </g>
      <use href="#c3shape" className="c3-edge" />
      {MARKERS.map((m) => (
        <g
          key={m.id}
          className={cn("mk", on(m.id) && "on")}
          data-part={m.id}
          transform={`translate(${m.x} ${m.y})`}
          tabIndex={0}
          role="button"
          aria-label={`${m.n}`}
          style={{ cursor: "pointer" }}
          {...bind(m.id)}
        >
          <circle className="ring" r="15" />
          <circle r="11" />
          <text y="4">{m.n}</text>
        </g>
      ))}
    </svg>
  );
}
