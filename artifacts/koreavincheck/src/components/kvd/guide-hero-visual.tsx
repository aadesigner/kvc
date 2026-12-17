import { guideLang, type GuideLang, type GuideSlug } from "@/content/korea-guides";
import { guideVisualCopy, MILEAGE_AT, MILEAGE_KM, VIN_RANGES, VIN_SAMPLE } from "@/content/guide-visuals";

const EXAMPLE: Record<GuideLang, string> = { en: "Example", ru: "Пример", ar: "مثال" };

function fmt(n: number, lang: GuideLang): string {
  return new Intl.NumberFormat(lang === "ru" ? "ru-RU" : "en-US").format(n);
}

/** Compact, purely decorative preview card that fills the right half of each guide hero. */
function HeroCard({ slug, language }: { slug: GuideSlug; language: string }) {
  const lang = guideLang(language);
  const c = guideVisualCopy(lang);
  const tag = <span className="gh-tag">{EXAMPLE[lang]}</span>;

  if (slug === "korean-vin-check") {
    return (
      <div className="gh-card" aria-hidden="true">
        <header className="gh-head">
          <b>{c.head[slug].kicker}</b>
          {tag}
        </header>
        <div className="gh-vinrow" dir="ltr">
          {VIN_RANGES.map(([a, b], i) => (
            <span key={a} className={`gh-seg t${i}`}>
              {VIN_SAMPLE.slice(a - 1, b)
                .split("")
                .map((ch, k) => (
                  <i key={k}>{ch}</i>
                ))}
            </span>
          ))}
        </div>
        <ul className="gh-vinleg">
          {VIN_RANGES.map(([a, b], i) => (
            <li key={a} className={`t${i}`}>
              <span dir="ltr">{a === b ? a : `${a}–${b}`}</span>
              {c.vin.segs[i]?.t}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (slug === "korea-car-history") {
    return (
      <div className="gh-card" aria-hidden="true">
        <header className="gh-head">
          <b>{c.history.lineH}</b>
          {tag}
        </header>
        <ol className="gh-line">
          {c.history.events.map((e) => (
            <li key={e.when} className={e.tone ?? ""}>
              <time>{e.when}</time>
              <span>
                <b>{e.t}</b>
                <small>{e.d}</small>
              </span>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  if (slug === "korean-accident-history") {
    const a = c.accident;
    const lvl = a.levels[1];
    return (
      <div className="gh-card" aria-hidden="true">
        <header className="gh-head">
          <b>{a.cardH}</b>
          <span className="gh-kr" lang="ko">{a.cardKr}</span>
        </header>
        <dl className="gh-rows">
          <div>
            <dt>{a.fields.date}</dt>
            <dd>{a.values.date}</dd>
          </div>
          <div>
            <dt>{a.fields.parts}</dt>
            <dd>{a.values.parts}</dd>
          </div>
          <div>
            <dt>{a.fields.own}</dt>
            <dd>
              <bdi dir="ltr">{a.values.own}</bdi> <small>{a.values.ownUsd}</small>
            </dd>
          </div>
        </dl>
        <div className="gh-meter" dir="ltr">
          {a.levels.map((l, i) => (
            <i key={l.t} className={i <= 1 ? "on" : ""} />
          ))}
        </div>
        <p className="gh-verdict">
          <b>{lvl?.t}</b>
          <span>{a.values.tag}</span>
        </p>
      </div>
    );
  }

  // mileage
  const m = c.mileage;
  const W = 400;
  const H = 170;
  const x0 = 28;
  const x1 = W - 20;
  const yTop = 22;
  const yBot = H - 30;
  const maxKm = 150000;
  const xs = MILEAGE_AT.map((at) => x0 + ((at - 2016) / (2025.6 - 2016)) * (x1 - x0));
  const ys = MILEAGE_KM.map((km) => yBot - (km / maxKm) * (yBot - yTop));
  const pts = xs.map((x, i) => `${x.toFixed(1)},${(ys[i] as number).toFixed(1)}`);
  const upTo = pts.slice(0, 4).join(" ");
  const drop = (MILEAGE_KM[3] as number) - (MILEAGE_KM[4] as number);
  return (
    <div className="gh-card" aria-hidden="true">
      <header className="gh-head">
        <b>{c.head[slug].kicker}</b>
        {tag}
      </header>
      <svg className="gh-chart" viewBox={`0 0 ${W} ${H}`} role="presentation" focusable="false">
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <line key={f} className="g" x1={x0} x2={x1} y1={yBot - f * (yBot - yTop)} y2={yBot - f * (yBot - yTop)} />
        ))}
        <polyline className="up" points={upTo} />
        <line className="dn" x1={xs[3]} y1={ys[3]} x2={xs[4]} y2={ys[4]} />
        {xs.map((x, i) => (
          <circle key={i} className={i === 4 ? "pt bad" : "pt"} cx={x} cy={ys[i]} r={i === 4 ? 6 : 4.5} />
        ))}
        {m.readings.map((r, i) => (
          <text key={r.year} className="tk" x={xs[i]} y={H - 8} textAnchor="middle">
            {r.year}
          </text>
        ))}
      </svg>
      <p className="gh-verdict warn">
        <b dir="ltr">−{fmt(drop, lang)} {m.km}</b>
        <span>{m.back}</span>
      </p>
    </div>
  );
}

export function GuideHeroVisual(props: { slug: GuideSlug; language: string }) {
  return (<div className="gh-stack"><HeroCard {...props} /></div>);
}
