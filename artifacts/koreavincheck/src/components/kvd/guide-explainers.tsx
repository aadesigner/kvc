import { useState } from "react";
import { guideLang, type GuideLang, type GuideSlug } from "@/content/korea-guides";
import {
  guideFlags,
  guideVisualCopy,
  MILEAGE_AT,
  MILEAGE_KM,
  VIN_RANGES,
  VIN_SAMPLE,
  type GuideVisualCopy,
} from "@/content/guide-visuals";
import { KvdIcon } from "@/components/kvd/sprite";

function fmt(n: number, lang: GuideLang): string {
  return new Intl.NumberFormat(lang === "ru" ? "ru-RU" : "en-US").format(n);
}

/* ---------------------------------------------------------------- VIN anatomy */

function VinAnatomy({ c }: { c: GuideVisualCopy }) {
  const [active, setActive] = useState(0);
  const seg = c.vin.segs[active] as GuideVisualCopy["vin"]["segs"][number];
  const [from, to] = VIN_RANGES[active] as [number, number];
  const range = from === to ? `${from}` : `${from}–${to}`;
  return (
    <div className="gx-card gx-vin">
      <div className="gx-vinrow" dir="ltr" role="group" aria-label={c.vin.chars}>
        {VIN_RANGES.map(([a, b], i) => {
          const label = a === b ? `${a}` : `${a}–${b}`;
          return (
            <button
              key={label}
              type="button"
              className={`vseg t${i}${i === active ? " on" : ""}`}
              aria-pressed={i === active}
              aria-label={`${label}: ${c.vin.segs[i]?.t ?? ""}`}
              onClick={() => setActive(i)}
              onMouseEnter={() => setActive(i)}
            >
              <span className="vchars">
                {VIN_SAMPLE.slice(a - 1, b)
                  .split("")
                  .map((ch, k) => (
                    <i key={k}>{ch}</i>
                  ))}
              </span>
              <span className="vpos">{label}</span>
            </button>
          );
        })}
      </div>
      <div className="vpanel" key={active} aria-live="polite">
        <div className="vtag" dir="ltr">
          <b>{VIN_SAMPLE.slice(from - 1, to)}</b>
          <small>
            {c.vin.chars} {range}
          </small>
        </div>
        <div className="vbody">
          <h3>{seg.t}</h3>
          <p>{seg.b}</p>
          <p className="vwhy">
            <KvdIcon name="alert" size={16} />
            <span>
              <b>{c.vin.why}.</b> {seg.w}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------------------------------- Plate decoder + timeline */

function HistoryExplainer({ c }: { c: GuideVisualCopy }) {
  const h = c.history;
  const [tabId, setTabId] = useState<string>("private");
  const tab = h.plateTabs.find((t) => t.id === tabId) ?? (h.plateTabs[0] as (typeof h.plateTabs)[number]);
  return (
    <div className="gx-two">
      <div className="gx-card gx-plate">
        <h3 className="gx-h3">{h.plateH}</h3>
        <div className="gx-tabs" role="group" aria-label={h.plateH}>
          {h.plateTabs.map((t) => (
            <button key={t.id} type="button" aria-pressed={t.id === tab.id} className={t.id === tab.id ? "on" : undefined} onClick={() => setTabId(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
        <div className={`gplate p-${tab.id}`} dir="ltr" aria-hidden="true">
          <span className="pd">123</span>
          <span className="pl">{tab.letter}</span>
          <span className="pd">4567</span>
        </div>
        <p className="gx-note" aria-live="polite">
          {tab.note}
        </p>
        <ul className="gx-parts">
          {h.parts.map((p, i) => (
            <li key={p.t}>
              <span className="pk" dir="ltr">
                {i === 1 ? tab.letter : p.k}
              </span>
              <div>
                <b>{p.t}</b>
                <small>{p.b}</small>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="gx-card gx-line">
        <h3 className="gx-h3">{h.lineH}</h3>
        <ol>
          {h.events.map((e) => (
            <li key={e.when} className={e.tone}>
              <span className="dot" aria-hidden="true" />
              <time>{e.when}</time>
              <b>{e.t}</b>
              <small>{e.d}</small>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/* ----------------------------------------------------- Claim row + severity ladder */

function AccidentExplainer({ c }: { c: GuideVisualCopy }) {
  const a = c.accident;
  const rows: { n: number; label: string; value: React.ReactNode; strong?: boolean }[] = [
    { n: 1, label: a.fields.date, value: a.values.date },
    { n: 2, label: a.fields.parts, value: a.values.parts },
    {
      n: 3,
      label: a.fields.own,
      strong: true,
      value: (
        <>
          <span dir="ltr">{a.values.own}</span> <small>{a.values.ownUsd}</small>
        </>
      ),
    },
    { n: 4, label: a.fields.other, value: <span dir="ltr">{a.values.other}</span> },
  ];
  return (
    <>
      <div className="gx-two gx-claimwrap">
        <div className="claim" role="group" aria-label={a.cardH}>
          <header>
            <span>
              <KvdIcon name="wreck" size={18} />
              {a.cardH}
            </span>
            <span className="kr">{a.cardKr}</span>
          </header>
          <dl>
            {rows.map((r) => (
              <div key={r.n} className={r.strong ? "strong" : undefined}>
                <dt>
                  <i aria-hidden="true">{r.n}</i>
                  {r.label}
                </dt>
                <dd>{r.value}</dd>
              </div>
            ))}
          </dl>
          <footer>
            <span className="tag">{a.values.tag}</span>
          </footer>
        </div>
        <ol className="gx-legend">
          {a.legend.map((l, i) => (
            <li key={l.t}>
              <i aria-hidden="true">{i + 1}</i>
              <div>
                <b>{l.t}</b>
                <small>{l.d}</small>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <h3 className="gx-h3 gx-ladder-h">{a.ladderH}</h3>
      <ol className="gx-ladder">
        {a.levels.map((l, i) => (
          <li key={l.t} style={{ ["--lv" as string]: i }}>
            <span className="lv" aria-hidden="true">
              {i + 1}
            </span>
            <b>{l.t}</b>
            <span className="ex">{l.e}</span>
            <span className="pr">{l.p}</span>
          </li>
        ))}
      </ol>
    </>
  );
}

/* ----------------------------------------------------------- Mileage chart */

function MileageExplainer({ c, lang }: { c: GuideVisualCopy; lang: GuideLang }) {
  const m = c.mileage;
  const [unit, setUnit] = useState<"km" | "mi">("km");
  const f = unit === "km" ? 1 : 0.621371;
  const unitLabel = unit === "km" ? m.km : m.mi;
  const vals = MILEAGE_KM.map((v) => Math.round(v * f));
  const step = unit === "km" ? 40000 : 25000;
  const ymax = step * 4;

  const W = 480;
  const H = 290;
  const L = 66;
  const R = 16;
  const T = 22;
  const B = 34;
  const iw = W - L - R;
  const ih = H - T - B;
  const x = (t: number) => L + ((t - 2016) / 10) * iw;
  const y = (v: number) => T + ih - (v / ymax) * ih;
  const pts = vals.map((v, i) => [x(MILEAGE_AT[i] as number), y(v)] as const);
  const solid = pts.slice(0, 4).map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`).join(" ");
  const p3 = pts[3] as readonly [number, number];
  const p4 = pts[4] as readonly [number, number];
  const area = `${solid} L${p3[0].toFixed(1)} ${(T + ih).toFixed(1)} L${(pts[0] as readonly [number, number])[0].toFixed(1)} ${(T + ih).toFixed(1)} Z`;

  const peak = vals[3] as number;
  const now = vals[4] as number;
  const back = Math.round((peak - now) / 100) * 100;
  const years = (MILEAGE_AT[3] as number) - (MILEAGE_AT[0] as number);
  const pace = Math.round((peak / years) / 100) * 100;

  return (
    <div className="gx-two gx-mile">
      <div className="gx-card gx-chart">
        <div className="gx-chart-top">
          <span className="gx-h3">{m.units}</span>
          <div className="gx-tabs" role="group" aria-label={m.units}>
            <button type="button" aria-pressed={unit === "km"} className={unit === "km" ? "on" : undefined} onClick={() => setUnit("km")}>
              {m.km}
            </button>
            <button type="button" aria-pressed={unit === "mi"} className={unit === "mi" ? "on" : undefined} onClick={() => setUnit("mi")}>
              {m.mi}
            </button>
          </div>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={m.chartLabel} className="gx-svg">
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <line x1={L} x2={W - R} y1={y(step * i)} y2={y(step * i)} className="grid" />
              <text x={L - 8} y={y(step * i) + 4} textAnchor="end" className="tick">
                {i === 0 ? "0" : fmt(step * i, lang)}
              </text>
            </g>
          ))}
          {[2016, 2018, 2020, 2022, 2024].map((yr) => (
            <text key={yr} x={x(yr)} y={H - 10} textAnchor="middle" className="tick">
              {yr}
            </text>
          ))}
          <path d={area} className="area" />
          <path d={solid} className="line" />
          <path d={`M${p3[0].toFixed(1)} ${p3[1].toFixed(1)} L${p4[0].toFixed(1)} ${p4[1].toFixed(1)}`} className="drop" />
          {pts.map(([px, py], i) => (
            <g key={i}>
              <circle cx={px} cy={py} r={i === 4 ? 6 : 4.5} className={i === 4 ? "pt bad" : "pt"} />
              {i > 0 ? (
                <text x={px} y={py - 12} textAnchor={i === 4 ? "end" : "middle"} className={i === 4 ? "val bad" : "val"}>
                  {fmt(vals[i] as number, lang)}
                </text>
              ) : null}
            </g>
          ))}
        </svg>
        <div className="gx-flag" role="note">
          <KvdIcon name="alert" size={18} />
          <span>
            <b dir="ltr">−{fmt(back, lang)}</b> {unitLabel}. {m.back}.
          </span>
        </div>
      </div>
      <div className="gx-card gx-side">
        <table className="gx-table">
          <thead>
            <tr>
              <th>{m.tableSource}</th>
              <th>{m.tableYear}</th>
              <th>{unitLabel}</th>
            </tr>
          </thead>
          <tbody>
            {m.readings.map((r, i) => (
              <tr key={r.source} className={i === 4 ? "bad" : i === 3 ? "peak" : undefined}>
                <td>{r.source}</td>
                <td dir="ltr">{r.year}</td>
                <td dir="ltr">{fmt(vals[i] as number, lang)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="gx-stat">
          <small>{m.pace}</small>
          <b dir="ltr">
            ≈ {fmt(pace, lang)} <span>{unitLabel}</span>
          </b>
        </div>
        <p className="gx-rule">{m.rule}</p>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- Decision gate */

const STEP_ICONS = ["car", "file", "shield", "card"] as const;

/* ------------------------------------------------------------------ Red flags */

export function GuideFlagsBand({ slug, language }: { slug: GuideSlug; language: string }) {
  const f = guideFlags(guideLang(language), slug);
  return (
    <section className="gx-flags" aria-labelledby="gx-flags-h">
      <div className="wrap">
        <h2 id="gx-flags-h">
          <KvdIcon name="alert" size={22} />
          {f.h}
        </h2>
        <ul>
          {f.items.map((item, i) => (
            <li key={item}>
              <span className="fn" aria-hidden="true">
                0{i + 1}
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------- Wrapper */

export function GuideExplainer({ slug, language }: { slug: GuideSlug; language: string }) {
  const lang = guideLang(language);
  const c = guideVisualCopy(lang);
  const head = c.head[slug];
  return (
    <section className="sec gx" aria-labelledby="gx-title">
      <div className="wrap">
        <div className="gx-head">
          <span className="kicker">{head.kicker}</span>
          <h2 className="h2" id="gx-title">
            {head.title}
          </h2>
          <p className="sub">{head.sub}</p>
        </div>
        {slug === "korean-vin-check" ? <VinAnatomy c={c} /> : null}
        {slug === "korea-car-history" ? <HistoryExplainer c={c} /> : null}
        {slug === "korean-accident-history" ? <AccidentExplainer c={c} /> : null}
        {slug === "korean-mileage-check" ? <MileageExplainer c={c} lang={lang} /> : null}
        {head.caption ? <p className="gx-cap">{head.caption}</p> : null}
      </div>
    </section>
  );
}
