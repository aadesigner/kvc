import { memo, useEffect, useRef } from "react";
import { useTranslation } from "@/i18n/context";

type Lane = "R" | "L";
type CarState = "drive" | "brake" | "late" | "pushed" | "crash";
type Car = {
  g: SVGGElement;
  u: SVGUseElement;
  lane: Lane;
  s: number;
  v: number;
  base: number;
  state: CarState;
  yaw: number;
  yawT?: number;
  prevV: number;
  x?: number;
  y?: number;
  ang?: number;
};
type Part = {
  node: SVGElement;
  kind: "ring" | "deb" | "smoke";
  t: number;
  life: number;
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  rot?: number;
  vr?: number;
  dx?: number;
  dy?: number;
  fade?: number;
};

const NS = "http://www.w3.org/2000/svg";
const COLORS = ["#FFFFFF", "#3A4157", "#B9C0CC", "#FFFFFF", "#8FA6E8", "#D3D8E1"];
const AMOUNTS = ["₩1,284,500", "₩2,106,300", "₩870,400", "₩1,632,000"];
type Labels = { registering: string; recorded: string; parts: [string, string, string, string] };
type Cop = {
  g: SVGGElement;
  officer: SVGGElement;
  ph: "in" | "park" | "walk" | "work" | "back" | "leave" | "out";
  s: number;
  v: number;
  target: number;
  off: number;
  t: number;
  ox: number;
  oy: number;
  ix: number;
  iy: number;
  idx: number;
  done: boolean;
  scanned: boolean;
};
const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];

function el(tag: string, attrs: Record<string, string | number>, parent?: Element): SVGElement {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, String(attrs[k]));
  parent?.appendChild(e);
  return e as SVGElement;
}

/** Port of the reference hero "traffic with an insured accident" animation. Purely decorative. */
function runRoad(svg: SVGSVGElement, L10N: Labels): () => void {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const laneR = svg.querySelector<SVGPathElement>("#laneR")!;
  const laneL = svg.querySelector<SVGPathElement>("#laneL")!;
  const lanes: Record<Lane, SVGPathElement> = { R: laneR, L: laneL };
  const len: Record<Lane, number> = { R: laneR.getTotalLength(), L: laneL.getTotalLength() };
  const carLayer = svg.querySelector<SVGGElement>(".cars")!;
  const skidLayer = svg.querySelector<SVGGElement>(".skids")!;
  const inc = svg.querySelector<SVGGElement>(".incident")!;
  const fxLayer = el("g", { class: "fx" }, svg) as SVGGElement;
  svg.insertBefore(fxLayer, inc);
  const CAR_LEN = 24;
  const cars: Car[] = [];

  const mk = (lane: Lane, s: number, base: number): Car => {
    const g = el("g", { class: "car" }, carLayer) as SVGGElement;
    const inner = el("g", { class: "car-in", transform: "scale(.62)" }, g);
    const u = el("use", { href: "#rc", x: -20, y: -12, width: 40, height: 24 }, inner) as SVGUseElement;
    u.style.color = pick(COLORS);
    el("path", { class: "dent dent-f", d: "M11 -7.5Q16 -6 15 -1Q17 3 12 7.5L9 6Q12 1 10 -1Q12 -4 9 -6Z" }, inner);
    el("path", { class: "dent dent-r", d: "M-12 -7.5Q-15.5 -4 -14 0Q-16 4 -12 7.5L-9 6Q-11.5 2 -10 0Q-11.5 -3 -9 -6Z" }, inner);
    el("rect", { class: "brk", x: -18.2, y: -7, width: 3, height: 4, rx: 1.2 }, inner);
    el("rect", { class: "brk", x: -18.2, y: 3, width: 3, height: 4, rx: 1.2 }, inner);
    [[-15, -7], [-15, 7], [16, -7], [16, 7]].forEach(([x, y]) => el("circle", { class: "hz", cx: x, cy: y, r: 2.6 }, inner));
    const car: Car = { g, u, lane, s, v: base, base, state: "drive", yaw: 0, prevV: base };
    cars.push(car);
    return car;
  };
  mk("R", len.R * 0.15, 70);
  mk("R", len.R * 0.52, 66);
  mk("L", len.L * 0.35, 72);

  const place = (c: Car) => {
    const L = lanes[c.lane];
    const s = Math.max(0, Math.min(len[c.lane], c.s));
    const p = L.getPointAtLength(s);
    const q = L.getPointAtLength(Math.min(len[c.lane], s + 2));
    const a = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI + c.yaw;
    c.x = p.x;
    c.y = p.y;
    c.ang = a;
    c.g.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${a.toFixed(1)})`);
  };
  cars.forEach(place);
  if (reduce) return () => undefined;

  const leaderOf = (c: Car): [Car | null, number] => {
    let best: Car | null = null;
    let gap = Infinity;
    cars.forEach((o) => {
      if (o === c || o.lane !== c.lane) return;
      let d = o.s - c.s;
      if (d < 0) d += len[c.lane] + 80;
      if (d < gap) {
        gap = d;
        best = o;
      }
    });
    return [best, gap - CAR_LEN];
  };

  const parts: Part[] = [];
  const burst = (x: number, y: number, ang: number) => {
    const ring = el("circle", { class: "shock", cx: x, cy: y, r: 2 }, fxLayer);
    parts.push({ node: ring, kind: "ring", t: 0, life: 0.5 });
    for (let i = 0; i < 16; i++) {
      const glass = i % 3 === 0;
      const sp = 40 + Math.random() * 90;
      const dir = ((ang + (Math.random() - 0.5) * 160) * Math.PI) / 180;
      const n = el("rect", { class: glass ? "deb glass" : "deb", x: -1.2, y: -0.8, width: glass ? 2 : 2.6, height: glass ? 1.6 : 1.8, rx: 0.4 }, fxLayer);
      if (!glass) n.style.fill = pick(COLORS);
      parts.push({ node: n, kind: "deb", x, y, vx: Math.cos(dir) * sp, vy: Math.sin(dir) * sp, rot: Math.random() * 360, vr: (Math.random() - 0.5) * 720, t: 0, life: 2.6 });
    }
    for (let i = 0; i < 4; i++) {
      const n = el("circle", { class: "smoke", cx: x, cy: y, r: 3 }, fxLayer);
      parts.push({ node: n, kind: "smoke", x: x + (Math.random() - 0.5) * 10, y: y + (Math.random() - 0.5) * 6, dx: (Math.random() - 0.5) * 14, dy: -8 - Math.random() * 10, t: -i * 0.12, life: 1.8 });
    }
  };
  const stepFx = (dt: number) => {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.t += dt;
      if (p.t < 0) continue;
      const k = p.t / p.life;
      if (k >= 1 && p.kind !== "deb") {
        p.node.remove();
        parts.splice(i, 1);
        continue;
      }
      if (p.kind === "ring") {
        p.node.setAttribute("r", (2 + 26 * k).toFixed(1));
        p.node.style.opacity = (0.7 * (1 - k)).toFixed(2);
      } else if (p.kind === "smoke") {
        p.node.setAttribute("cx", ((p.x ?? 0) + (p.dx ?? 0) * p.t).toFixed(1));
        p.node.setAttribute("cy", ((p.y ?? 0) + (p.dy ?? 0) * p.t).toFixed(1));
        p.node.setAttribute("r", (3 + 13 * k).toFixed(1));
        p.node.style.opacity = (0.32 * (1 - k)).toFixed(2);
      } else {
        const f = Math.max(0, 1 - 5 * dt);
        p.vx = (p.vx ?? 0) * f;
        p.vy = (p.vy ?? 0) * f;
        p.vr = (p.vr ?? 0) * f;
        p.x = (p.x ?? 0) + p.vx * dt;
        p.y = (p.y ?? 0) + p.vy * dt;
        p.rot = (p.rot ?? 0) + p.vr * dt;
        p.node.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.rot.toFixed(0)})`);
        if (p.fade) {
          p.node.style.opacity = Math.max(0, 1 - (p.t - p.fade) / 1.2).toFixed(2);
          if (p.t - p.fade > 1.2) {
            p.node.remove();
            parts.splice(i, 1);
          }
        }
      }
    }
  };
  const skid = (c: Car) => {
    const L = lanes[c.lane];
    const from = Math.max(0, c.s - 60);
    const d: string[] = [];
    for (let k = 0; k <= 10; k++) {
      const p = L.getPointAtLength(from + ((c.s - 12 - from) * k) / 10);
      d.push((k ? "L" : "M") + p.x.toFixed(1) + " " + p.y.toFixed(1));
    }
    [-5.5, 5.5].forEach((off) => el("path", { class: "skid", d: d.join(" "), transform: `translate(0 ${off})` }, skidLayer));
  };
  let triangle: SVGElement | null = null;
  const putTriangle = (c: Car) => {
    const p = lanes[c.lane].getPointAtLength(Math.max(0, c.s - 62));
    triangle = el("g", { class: "warn", transform: `translate(${p.x.toFixed(1)} ${(p.y - 4).toFixed(1)})` }, fxLayer);
    el("path", { d: "M0 -7L6.5 5H-6.5Z", fill: "#fff", stroke: "#E63946", "stroke-width": 2, "stroke-linejoin": "round" }, triangle);
  };
  /** Callout phases: "scan" = officer is registering the damage, "done" = accident recorded. */
  const setPhase = (idx: number, phase: "scan" | "done") => {
    const t1 = inc.querySelector(".inc-t1");
    const t2 = inc.querySelector(".inc-t2");
    const part = L10N.parts[idx];
    if (phase === "scan") {
      if (t1) t1.textContent = L10N.registering;
      if (t2) t2.textContent = part;
    } else {
      if (t1) t1.textContent = L10N.recorded;
      // \u2066 … \u2069 keeps the won amount left-to-right inside Arabic text.
      if (t2) t2.textContent = `\u2066${AMOUNTS[idx]}\u2069 · ${part}`;
    }
    inc.classList.toggle("scan", phase === "scan");
    inc.classList.toggle("done", phase === "done");
  };
  const showIncident = (x: number, y: number, idx: number) => {
    const half = 132;
    const bx = x + half + 26;
    const by = y + 44;
    inc.querySelector(".inc-box")?.setAttribute("transform", `translate(${bx} ${by})`);
    const dot = inc.querySelector(".inc-dot");
    dot?.setAttribute("cx", String(x));
    dot?.setAttribute("cy", String(y));
    inc.querySelector(".inc-br")?.setAttribute("transform", `translate(${x} ${y})`);
    const pin = inc.querySelector(".inc-pin");
    pin?.setAttribute("x1", String(x));
    pin?.setAttribute("y1", String(y));
    pin?.setAttribute("x2", String(bx - half));
    pin?.setAttribute("y2", String(by - 27));
    setPhase(idx, "scan");
    inc.classList.remove("off");
    inc.classList.add("on");
  };

  /* ---- Police: arrive, walk to the crash, register the damage, leave ---- */
  const lenL = len.L;
  const xAtL = (s: number) => lanes.L.getPointAtLength(Math.max(0, Math.min(lenL, s))).x;
  let cop: Cop | null = null;
  const spawnCop = (ix: number, iy: number, idx: number) => {
    // Lane L runs right → left. Stop ~38px to the right of the crash.
    const stopX = ix + 38;
    let target = 0;
    for (let s = 0; s < lenL; s += 4) {
      if (xAtL(s) <= stopX) {
        target = s;
        break;
      }
    }
    const g = el("g", { class: "cop" }, fxLayer) as SVGGElement;
    el("circle", { class: "glow glow-r", cx: -2, cy: 0, r: 11 }, g);
    el("circle", { class: "glow glow-b", cx: 2, cy: 0, r: 11 }, g);
    const inner = el("g", { transform: "scale(.64)" }, g);
    const u = el("use", { href: "#rc", x: -20, y: -12, width: 40, height: 24 }, inner) as SVGUseElement;
    u.style.color = "#FFFFFF";
    el("rect", { x: -11, y: -1.4, width: 23, height: 2.8, rx: 1, fill: "#1D4ED8" }, inner);
    el("rect", { class: "sir sir-r", x: -3.8, y: -5.8, width: 3.6, height: 5.8, rx: 1, fill: "#FF2D3D" }, inner);
    el("rect", { class: "sir sir-b", x: -3.8, y: 0, width: 3.6, height: 5.8, rx: 1, fill: "#2F6BFF" }, inner);
    const officer = el("g", { class: "officer", opacity: 0 }, fxLayer) as SVGGElement;
    const body = el("g", { transform: "scale(1.15)" }, officer);
    el("rect", { x: -1.9, y: -1.2, width: 3.8, height: 5.2, rx: 1.5, fill: "#1E3A8A" }, body);
    el("rect", { x: -1.9, y: 0.6, width: 3.8, height: 1, fill: "#F5D90A" }, body);
    el("circle", { cx: 0, cy: -2.9, r: 1.9, fill: "#F2C9A0" }, body);
    el("path", { d: "M-2.2 -3.4Q0 -6.4 2.2 -3.4Z", fill: "#0B1020" }, body);
    el("rect", { class: "clip", x: 1.4, y: -0.4, width: 2.2, height: 3, rx: 0.4, fill: "#fff", stroke: "#0B1020", "stroke-width": 0.4 }, body);
    cop = { g, officer, ph: "in", s: 0, v: 130, target, off: 0, t: 0, ox: 0, oy: 0, ix, iy, idx, done: false, scanned: false };
  };
  const copPose = (c: Cop) => {
    const p = lanes.L.getPointAtLength(Math.max(0, Math.min(lenL, c.s)));
    const q = lanes.L.getPointAtLength(Math.min(lenL, c.s + 2));
    const a = Math.atan2(q.y - p.y, q.x - p.x);
    // shoulder offset: move away from the road centre (towards smaller y)
    const nx = -Math.sin(a);
    const ny = Math.cos(a);
    const sg = ny > 0 ? -1 : 1;
    const x = p.x + nx * c.off * sg;
    const y = p.y + ny * c.off * sg;
    c.g.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((a * 180) / Math.PI).toFixed(1)})`);
    return { x, y };
  };
  const walk = (c: Cop, tx: number, ty: number, dt: number, sp: number) => {
    const dx = tx - c.ox;
    const dy = ty - c.oy;
    const d = Math.hypot(dx, dy);
    if (d < 1.2) return true;
    const k = Math.min(1, (sp * dt) / d);
    c.ox += dx * k;
    c.oy += dy * k;
    return false;
  };
  const placeOfficer = (c: Cop, bob: boolean, tm: number) => {
    const b = bob ? Math.sin(tm * 14) * 0.5 : 0;
    c.officer.setAttribute("transform", `translate(${c.ox.toFixed(1)} ${(c.oy + b).toFixed(1)})`);
  };
  const stepCop = (dt: number) => {
    const c = cop;
    if (!c) return;
    c.t += dt;
    const door = copPose(c);
    if (c.ph === "in") {
      const rem = c.target - c.s;
      c.v = Math.max(6, Math.min(130, rem * 2.4));
      c.s += c.v * dt;
      c.off = 11 * Math.max(0, Math.min(1, 1 - rem / 150));
      if (rem <= 1.5) {
        c.s = c.target;
        c.v = 0;
        c.ph = "park";
        c.t = 0;
        c.off = 11;
      }
    } else if (c.ph === "park") {
      if (c.t > 0.6) {
        c.ox = door.x - 2;
        c.oy = door.y + 6;
        c.officer.setAttribute("opacity", "1");
        placeOfficer(c, false, 0);
        c.ph = "walk";
        c.t = 0;
      }
    } else if (c.ph === "walk") {
      const arrived = walk(c, c.ix + 6, c.iy - 11, dt, 30);
      placeOfficer(c, true, c.t);
      if (arrived) {
        c.ph = "work";
        c.t = 0;
        c.officer.classList.add("work");
        showIncident(c.ix, c.iy, c.idx);
        const f = el("circle", { class: "flash", cx: c.ix, cy: c.iy - 4, r: 3 }, fxLayer);
        later(() => f.remove(), 700);
      }
    } else if (c.ph === "work") {
      placeOfficer(c, false, c.t);
      if (!c.scanned && c.t > 1.9) {
        c.scanned = true;
        setPhase(c.idx, "done");
        const f = el("circle", { class: "flash", cx: c.ix + 4, cy: c.iy - 4, r: 3 }, fxLayer);
        later(() => f.remove(), 700);
      }
      if (c.t > 3.8) {
        c.ph = "back";
        c.t = 0;
        c.officer.classList.remove("work");
      }
    } else if (c.ph === "back") {
      const arrived = walk(c, door.x - 2, door.y + 6, dt, 34);
      placeOfficer(c, true, c.t);
      if (arrived) {
        c.officer.setAttribute("opacity", "0");
        c.ph = "leave";
        c.t = 0;
      }
    } else if (c.ph === "leave") {
      if (c.t > 0.5) {
        c.ph = "out";
        c.t = 0;
      }
    } else {
      c.v = Math.min(170, c.v + 150 * dt);
      c.s += c.v * dt;
      c.off = Math.max(0, c.off - 11 * dt);
      if (c.s > lenL + 40) {
        c.g.remove();
        c.officer.remove();
        c.done = true;
        cop = null;
      }
    }
  };

  type Incident = { lead: Car; fol: Car; t: number; hit: boolean; hitAt?: number; x?: number };
  let incident: Incident | null = null;
  let nextAt = performance.now() + 6000 + Math.random() * 4000;
  const timeouts: number[] = [];
  const later = (fn: () => void, ms: number) => {
    timeouts.push(window.setTimeout(fn, ms));
  };

  const startIncident = (now: number) => {
    const cands = cars.filter((c) => c.lane === "R" && c.state === "drive" && (c.x ?? 0) > 420 && (c.x ?? 0) < 1020);
    for (const lead of cands) {
      const fol = cars.find((o) => o.lane === "R" && o !== lead && o.state === "drive" && leaderOf(o)[0] === lead);
      if (!fol) continue;
      const gap = leaderOf(fol)[1];
      if (gap < 40 || gap > 700) continue;
      lead.state = "brake";
      fol.state = "late";
      fol.v = Math.max(fol.v, fol.base + 10);
      incident = { lead, fol, t: now, hit: false };
      return true;
    }
    return false;
  };

  let last = performance.now();
  let visible = true;
  let raf = 0;
  const tick = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!incident && now > nextAt) {
      if (!startIncident(now)) nextAt = now + 500;
    }
    const crashX = incident && incident.hit ? incident.x ?? null : null;
    cars.forEach((c) => {
      const [lead, gap] = leaderOf(c);
      c.prevV = c.v;
      if (c.state === "brake") c.v = Math.max(0, c.v - 430 * dt);
      else if (c.state === "late") {
        if (gap < 18) c.v = Math.max(10, c.v - 140 * dt);
        if (lead && gap <= 1 && incident) {
          const impactV = c.v;
          incident.hit = true;
          incident.hitAt = now;
          lead.v = Math.max(lead.v, impactV * 0.55);
          lead.state = "pushed";
          c.v = 0;
          c.s -= 4;
          c.state = "crash";
          const side = Math.random() < 0.5 ? 1 : -1;
          c.yawT = side * (3 + Math.random() * 3);
          lead.yawT = -side * (1.5 + Math.random() * 2);
          c.g.classList.add("crash", "hit-f");
          lead.g.classList.add("crash", "hit-r");
          const ix = ((c.x ?? 0) + (lead.x ?? 0)) / 2;
          const iy = ((c.y ?? 0) + (lead.y ?? 0)) / 2;
          incident.x = ix;
          burst(ix, iy, c.ang ?? 0);
          skid(c);
          putTriangle(c);
          const idx = Math.floor(Math.random() * AMOUNTS.length);
          later(() => spawnCop(ix, iy, idx), 1100);
        }
      } else if (c.state === "pushed") {
        c.v = Math.max(0, c.v - 300 * dt);
        if (c.v === 0) c.state = "crash";
      } else if (c.state === "crash") c.v = 0;
      else {
        let target = c.base;
        if (crashX !== null && c.lane === "L" && Math.abs((c.x ?? 0) - crashX) < 260) target = c.base * 0.42;
        if (lead && gap < 60) target = Math.min(target, ((lead.v || 0) * Math.max(0, gap - 8)) / 52);
        c.v += Math.max(-280 * dt, Math.min(55 * dt, target - c.v));
      }
      if (c.yawT !== undefined) c.yaw += (c.yawT - c.yaw) * Math.min(1, dt * 14);
      if (c.state === "drive" && c.yaw) {
        c.yaw *= Math.max(0, 1 - dt * 1.6);
        if (Math.abs(c.yaw) < 0.2) c.yaw = 0;
      }
      c.s += c.v * dt;
      const braking = c.state === "brake" || c.state === "crash" || c.state === "pushed" || c.v < c.prevV - 20 * dt;
      c.g.classList.toggle("braking", braking);
      if (c.s > len[c.lane] + 40) {
        c.s = -40;
        c.base = 62 + Math.random() * 14;
        c.yaw = 0;
        c.yawT = undefined;
        c.u.style.color = pick(COLORS);
        c.g.classList.remove("hit-f", "hit-r", "crash");
      }
      place(c);
    });
    stepFx(dt);
    stepCop(dt);
    if (incident) {
      if (!incident.hit && now - incident.t > 9000) {
        [incident.lead, incident.fol].forEach((k) => (k.state = "drive"));
        incident = null;
        nextAt = now + 6000;
      } else if (incident.hit && (cop?.ph === "out" || now - (incident.hitAt ?? now) > 24000)) {
        inc.classList.remove("on", "scan", "done");
        inc.classList.add("off");
        const { lead, fol } = incident;
        lead.yawT = undefined;
        fol.yawT = undefined;
        lead.state = "drive";
        lead.base *= 0.7;
        later(() => {
          fol.state = "drive";
          fol.base *= 0.65;
        }, 900);
        later(() => {
          lead.g.classList.remove("crash");
          fol.g.classList.remove("crash");
        }, 2200);
        later(() => {
          skidLayer.querySelectorAll(".skid").forEach((k) => k.classList.add("fade"));
          parts.filter((p) => p.kind === "deb").forEach((p) => {
            p.fade = p.t;
          });
          triangle?.classList.add("fade");
          later(() => {
            skidLayer.replaceChildren();
            triangle?.remove();
            triangle = null;
          }, 1300);
        }, 2600);
        incident = null;
        nextAt = now + 12000 + Math.random() * 9000;
      }
    }
    raf = visible ? requestAnimationFrame(tick) : 0;
  };
  const resume = () => {
    if (!raf && visible && !document.hidden) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };
  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((es) => {
        visible = es[0].isIntersecting;
        resume();
      })
    : null;
  io?.observe(svg);
  const onVis = () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else resume();
  };
  document.addEventListener("visibilitychange", onVis);
  resume();

  return () => {
    cancelAnimationFrame(raf);
    io?.disconnect();
    document.removeEventListener("visibilitychange", onVis);
    timeouts.forEach((id) => window.clearTimeout(id));
    fxLayer.remove();
    carLayer.replaceChildren();
    skidLayer.replaceChildren();
  };
}

export const KvdRoad = memo(function KvdRoad() {
  const ref = useRef<SVGSVGElement>(null);
  const { t, language } = useTranslation();
  const rtl = language === "ar";
  const labelsRef = useRef<Labels>({ registering: "", recorded: "", parts: ["", "", "", ""] });
  labelsRef.current = {
    registering: t("kv_road_registering"),
    recorded: t("kv_road_incident"),
    parts: [t("kv_road_p_rear"), t("kv_road_p_front"), t("kv_road_p_tail"), t("kv_road_p_collision")],
  };

  useEffect(() => {
    if (!ref.current) return;
    return runRoad(ref.current, labelsRef.current);
  }, [language]);

  return (
    <svg ref={ref} className="hero-road road-min" viewBox="0 48 1440 172" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" data-road style={{ direction: "ltr" }}>
      <defs>
        <linearGradient id="asph" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#2E3445" /><stop offset="1" stopColor="#1E2330" /></linearGradient>
        <symbol id="rc" viewBox="-20 -12 40 24" overflow="visible">
          <rect x="-15.5" y="-6.5" width="34" height="16" rx="6" fill="#0B1020" opacity=".22" />
          <path d="M-16 -5.5Q-16 -8 -12.5 -8H10Q17 -8 17.5 -2V2Q17 8 10 8H-12.5Q-16 8 -16 5.5Z" fill="currentColor" stroke="rgba(11,16,32,.28)" strokeWidth=".7" />
          <rect x="-9" y="-6.2" width="13" height="12.4" rx="2.4" fill="#0B1020" opacity=".08" />
          <path d="M4.2 -6.3L9.6 -5Q10.8 0 9.6 5L4.2 6.3Z" fill="#1B2232" />
          <path d="M-11.8 -5.6L-8.6 -6.2V6.2L-11.8 5.6Z" fill="#1B2232" />
          <rect x="2.5" y="-10" width="3.2" height="2.2" rx="1" fill="currentColor" stroke="rgba(11,16,32,.3)" strokeWidth=".5" />
          <rect x="2.5" y="7.8" width="3.2" height="2.2" rx="1" fill="currentColor" stroke="rgba(11,16,32,.3)" strokeWidth=".5" />
          <rect x="15.6" y="-6.6" width="2.2" height="3.2" rx="1" fill="#FFF4CC" /><rect x="15.6" y="3.4" width="2.2" height="3.2" rx="1" fill="#FFF4CC" />
          <rect x="-16.8" y="-6.6" width="1.8" height="3.2" rx=".8" fill="#D62839" /><rect x="-16.8" y="3.4" width="1.8" height="3.2" rx=".8" fill="#D62839" />
        </symbol>
      </defs>
      <path d="M-60 176 C300 176 430 74 720 90 C1010 106 1150 184 1500 124" fill="none" stroke="#E6E9F0" strokeWidth="30" strokeLinecap="round" />
      <path className="lane" d="M-60 176 C300 176 430 74 720 90 C1010 106 1150 184 1500 124" fill="none" stroke="#FFFFFF" strokeWidth="1.6" />
      <path className="lane-path" id="laneR" d="M-60 183 C300 183 430 81 720 97 C1010 113 1150 191 1500 131" fill="none" stroke="none" />
      <path className="lane-path" id="laneL" d="M1500 117 C1150 177 1010 99 720 83 C430 67 300 169 -60 169" fill="none" stroke="none" />
      <g className="skids" />
      <g className="cars" />
      <g className="incident" opacity="0">
        <g className="inc-br">
          <path d="M-27 -9V-15H-21M27 -9V-15H21M-27 9V15H-21M27 9V15H21" />
        </g>
        <line className="inc-pin" x1="0" y1="0" x2="0" y2="0" stroke="#0B1020" strokeWidth="1.5" />
        <circle className="inc-dot" r="5" fill="#E63946" stroke="#fff" strokeWidth="2" />
        <g className="inc-box">
          <rect x="-132" y="-50" width="264" height="46" rx="12" fill="#0B1020" />
          <rect className="inc-bar" x="-120" y="-10" width="240" height="2.4" rx="1.2" fill="#F5A524" />
          <g transform={`translate(${rtl ? 112 : -112} -27)`}>
            <circle className="inc-ic-bg" r="10" fill="#E63946" />
            <path className="inc-ic-warn" d="M0 -4.6V1M0 3.7V3.8" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" fill="none" />
            <path className="inc-ic-ok" d="M-4.2 0.2L-1.3 3.1L4.4 -2.7" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>
          <text className="inc-t1" x={rtl ? 94 : -94} y="-29" textAnchor="start" direction={rtl ? "rtl" : "ltr"} fill="#fff" fontFamily="Manrope, 'Noto Sans Arabic', sans-serif" fontSize="12.5" fontWeight="800" />
          <text className="inc-t2" x={rtl ? 94 : -94} y="-15.5" textAnchor="start" direction={rtl ? "rtl" : "ltr"} fill="#B8C0D2" fontFamily="Manrope, 'Noto Sans Arabic', sans-serif" fontSize="11" fontWeight="600" />
        </g>
      </g>    </svg>
  );
});
