import { Fragment, type ReactNode } from "react";
import { useTranslation } from "@/i18n/context";
import { KvdIcon } from "@/components/kvd/sprite";
import { rich } from "@/components/kvd/rich";
import type { ListingVisual } from "@/content/korea-listings";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const sm = (n: string) => `${BASE}/kvd/cars/${n}-sm.webp`;
const lg = (n: string) => `${BASE}/kvd/cars/${n}.webp`;

/** Hero visuals for the Korean listing-site pages (design reference `partials/lv/*`). */

function Stack() {
  const { t } = useTranslation();
  const rows: { km: string; w: string; tone: "r" | "g" | "a"; key: string; style?: React.CSSProperties }[] = [
    { km: "74,200 km · ₩31.9M", w: "", tone: "r", key: "kv_lv_stack_b1" },
    { km: "71,800 km · ₩32.4M", w: "", tone: "g", key: "kv_lv_stack_b2", style: { transform: "scaleX(-1)" } },
    { km: "76,500 km · ₩31.5M", w: "", tone: "a", key: "kv_lv_stack_b3", style: { objectPosition: "30% 60%", transform: "scale(1.35)" } },
  ];
  return (
    <figure className="lv lv-stack">
      <figcaption className="lv-cap"><span className="lv-dot" />{t("kv_lv_stack_cap")}</figcaption>
      {rows.map((r, i) => (
        <div className="st-row" style={{ ["--i" as string]: i }} key={r.key}>
          <div className="st-ph"><img src={sm("bmw-5")} alt="" loading="lazy" width={480} height={285} style={r.style} /></div>
          <div className="st-t"><b>BMW 520d Luxury · 2019</b><small>{r.km}</small></div>
          <span className={`st-b ${r.tone}`}>{t(r.key)}</span>
        </div>
      ))}
    </figure>
  );
}

function Price() {
  const { t } = useTranslation();
  return (
    <figure className="lv lv-price">
      <div className="lv-photo">
        <img src={sm("mb-glc")} srcSet={`${sm("mb-glc")} 480w, ${lg("mb-glc")} 1200w`} sizes="460px" alt="Mercedes-Benz GLC Coupe" loading="lazy" width={480} height={360} />
        <span className="lv-tag">{t("kv_lv_price_tag")}</span>
      </div>
      <div className="pr-top">
        <span className="pr-lbl">{t("kv_lv_price_ask")}</span>
        <b className="pr-amt">₩41,800,000</b>
        <small>Mercedes-Benz GLC 300 4MATIC Coupe · 2018 · 68,400 km</small>
      </div>
      <div className="pr-meter">
        <div className="pr-row"><span>{t("kv_lv_price_vs")}</span><em className="g">{t("kv_lv_price_fair")}</em></div>
        <div className="pr-bar"><i className="pr-zone" /><i className="pr-pin" style={{ ["--x" as string]: "54%" }} /></div>
      </div>
      <div className="pr-meter">
        <div className="pr-row"><span>{t("kv_lv_price_hist")}</span><em className="r">{t("kv_lv_price_issues")}</em></div>
        <ul className="pr-iss"><li>{t("kv_lv_price_i1")}</li><li>{t("kv_lv_price_i2")}</li></ul>
      </div>
      <figcaption className="lv-cap"><span className="lv-dot" />{t("kv_lv_price_cap")}</figcaption>
    </figure>
  );
}

function Cert() {
  const { t } = useTranslation();
  return (
    <figure className="lv lv-cert">
      <div className="ct-card">
        <div className="lv-photo sm">
          <img src={sm("audi-a6")} alt="Audi A6" loading="lazy" width={480} height={315} />
          <span className="lv-tag">Audi A6 40 TDI · 2020</span>
        </div>
        <div className="ct-hd">
          <span className="ct-seal">✓</span>
          <div><b>{t("kv_lv_cert_hd")}</b><small>{t("kv_lv_cert_arr")}</small></div>
          <span className="ct-pass">{t("kv_lv_cert_pass")}</span>
        </div>
        <ul className="ct-list">{[1, 2, 3, 4].map((n) => <li key={n}>{t(`kv_lv_cert_l${n}`)}</li>)}</ul>
      </div>
      <div className="ct-rec">
        <span className="ct-tab">{t("kv_lv_cert_tab")}</span>
        <ul>{[1, 2, 3].map((n) => <li key={n}>{rich(t(`kv_lv_cert_r${n}`))}</li>)}</ul>
      </div>
      <figcaption className="lv-cap"><span className="lv-dot" />{t("kv_lv_cert_cap")}</figcaption>
    </figure>
  );
}

function Ad() {
  const { t } = useTranslation();
  const marks: ReactNode[] = [1, 2, 3].map((n) => <mark data-n={n} key={n}>{t(`kv_lv_ad_m${n}`)}</mark>);
  const parts = t("kv_lv_ad_txt").split(/(\{[123]\})/g);
  const rows: { n: number; ok: boolean }[] = [{ n: 1, ok: false }, { n: 2, ok: false }, { n: 3, ok: true }];
  return (
    <figure className="lv lv-ad">
      <div className="lv-photo">
        <img src={sm("renault-qm6")} srcSet={`${sm("renault-qm6")} 480w, ${lg("renault-qm6")} 1200w`} sizes="460px" alt="Renault Samsung QM6" loading="lazy" width={480} height={360} />
        <span className="lv-tag">{t("kv_lv_ad_tag")}</span>
      </div>
      <div className="ad2-hd">
        <span className="ad2-av">P</span>
        <div><b>{t("kv_lv_ad_who")}</b><small>Renault Samsung QM6 2.0 · 2018 · ₩16.9M</small></div>
      </div>
      <p className="ad2-txt">
        {parts.map((p, i) => {
          const m = /^\{([123])\}$/.exec(p);
          return m ? <Fragment key={i}>{marks[Number(m[1]) - 1]}</Fragment> : <Fragment key={i}>{p}</Fragment>;
        })}
      </p>
      <ol className="ad2-dec">
        {rows.map((r, i) => (
          <li style={{ ["--i" as string]: i }} key={r.n}>
            <span className="n">{r.n}</span>
            <span><b>{t(`kv_lv_ad_d${r.n}`)}</b><small>{t(`kv_lv_ad_r${r.n}`)}</small></span>
            <em className={r.ok ? "g" : "r"}>{r.ok ? "✓" : "✕"}</em>
          </li>
        ))}
      </ol>
    </figure>
  );
}

function Export() {
  const { t } = useTranslation();
  const chk: { k: string; v: string; tone: "g" | "r" }[] = [
    { k: "kv_lv_ex_c1", v: "kv_lv_ex_c1v", tone: "g" },
    { k: "kv_lv_ex_c2", v: "kv_lv_ex_c2v", tone: "r" },
    { k: "kv_lv_ex_c3", v: "kv_lv_ex_c3v", tone: "g" },
  ];
  return (
    <figure className="lv lv-ex">
      <div className="ex-route">
        <div><small>{t("kv_lv_ex_from")}</small><b>{t("kv_lv_ex_city")}</b></div>
        <span className="ex-line">
          <i />
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 15h18l-2 4H5zM6 15V9h12v6M9 9V6h6v3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
        </span>
        <div className="r"><small>{t("kv_lv_ex_to")}</small><b>{t("kv_lv_ex_port")}</b></div>
      </div>
      <div className="ex-car">
        <div className="ex-ph"><img src={sm("bmw-5")} alt="BMW 5 Series" loading="lazy" width={480} height={285} /></div>
        <div>
          <b>BMW 520d Luxury · 2019</b>
          <small>{t("kv_lv_ex_chassis")} WBAJA71000WD12873</small>
          <span className="ex-st">{t("kv_lv_ex_st")}</span>
        </div>
      </div>
      <ul className="ex-chk">
        {chk.map((c, i) => (
          <li style={{ ["--i" as string]: i }} key={c.k}><span>{t(c.k)}</span><em className={c.tone}>{t(c.v)}</em></li>
        ))}
      </ul>
      <figcaption className="lv-cap"><span className="lv-dot" />{t("kv_lv_ex_cap")}</figcaption>
    </figure>
  );
}

function Journey() {
  const { t } = useTranslation();
  const steps: { icon: "plate" | "car" | "check" | "arrow"; you?: boolean }[] = [
    { icon: "plate" },
    { icon: "car" },
    { icon: "check", you: true },
    { icon: "arrow" },
  ];
  return (
    <figure className="lv lv-jr">
      <div className="lv-photo">
        <img src={sm("kia-sportage")} srcSet={`${sm("kia-sportage")} 480w, ${lg("kia-sportage")} 1200w`} sizes="460px" alt="Kia Sportage" loading="lazy" width={480} height={360} />
        <span className="lv-tag">Kia Sportage 2.0 · 2013 · $6,400</span>
      </div>
      <ol className="jr">
        {steps.map((s, i) => (
          <li style={{ ["--i" as string]: i }} className={s.you ? "you" : undefined} key={i}>
            <span className="jr-ic"><KvdIcon name={s.icon} size={18} /></span>
            <div><b>{t(`kv_lv_jr_${i + 1}`)}</b><small>{t(`kv_lv_jr_${i + 1}d`)}</small></div>
          </li>
        ))}
      </ol>
    </figure>
  );
}

const VISUALS: Record<ListingVisual, () => ReactNode> = {
  stack: Stack,
  price: Price,
  cert: Cert,
  ad: Ad,
  journey: Journey,
  export: Export,
};

export function ListingVisualBlock({ kind }: { kind: ListingVisual }) {
  const V = VISUALS[kind];
  return <V />;
}
