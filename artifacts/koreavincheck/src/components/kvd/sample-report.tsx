import { memo, useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "@/i18n/context";
import { KvdIcon, type KvdIconName } from "@/components/kvd/sprite";
import { KvdCarSvg } from "@/components/kvd/car-svg";
import { focusVinForm } from "@/components/kvd/vin-focus";
import { cn } from "@/lib/utils";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
const img = (name: string) => `${BASE}/kvd/cars/${name}.webp`;

type Tone = "r" | "n" | "g";
const TABS: { id: string; icon: KvdIconName; n?: string; tone?: Tone }[] = [
  { id: "sum", icon: "shield", n: "3", tone: "r" },
  { id: "tl", icon: "road", n: "7", tone: "n" },
  { id: "acc", icon: "wreck", n: "4", tone: "r" },
  { id: "pho", icon: "camera", n: "12", tone: "n" },
  { id: "mil", icon: "gauge", n: "1", tone: "r" },
  { id: "own", icon: "plate", n: "1", tone: "r" },
  { id: "chk", icon: "drop", n: "✓", tone: "g" },
  { id: "spec", icon: "car" },
];

type Pin = { tone: "r" | "b" | "a"; x: string; y: string; no: number; label: string };
type Photo = { key: string; sm: string; full: string; pins: Pin[]; main?: boolean };

const PHOTOS: Photo[] = [
  {
    key: "p1", sm: "audi-a6-sm", full: "audi-a6", main: true,
    pins: [
      { tone: "r", x: "20%", y: "80%", no: 1, label: "kv_sr_pin1" },
      { tone: "b", x: "36%", y: "36%", no: 2, label: "kv_sr_pin2" },
      { tone: "a", x: "92%", y: "36%", no: 4, label: "kv_sr_pin4" },
    ],
  },
  {
    key: "p2", sm: "audi-a6-front-sm", full: "audi-a6-front",
    pins: [
      { tone: "r", x: "50%", y: "84%", no: 1, label: "kv_sr_pin1" },
      { tone: "b", x: "50%", y: "40%", no: 2, label: "kv_sr_pin2" },
    ],
  },
  { key: "p3", sm: "audi-a6-rear-sm", full: "audi-a6-rear", pins: [{ tone: "b", x: "50%", y: "76%", no: 5, label: "kv_sr_pin5" }] },
  { key: "p4", sm: "audi-a6-trunk-sm", full: "audi-a6-trunk", pins: [] },
  { key: "p5", sm: "audi-a6-odo-sm", full: "audi-a6-odo", pins: [] },
  { key: "p6", sm: "audi-a6-interior-sm", full: "audi-a6-interior", pins: [] },
];

function PhotoView({ p, alt, stage = false }: { p: Photo; alt: string; stage?: boolean }) {
  return (
    <div className={cn("photo-real", p.main && stage && "pinned")}>
      <img
        src={stage ? img(p.full) : img(p.sm)}
        srcSet={p.main ? `${img("audi-a6-sm")} 480w, ${img("audi-a6")} 1200w` : undefined}
        sizes={p.main ? "(max-width:600px) 90vw, 640px" : undefined}
        alt={alt}
        loading="lazy"
        decoding="async"
        width={p.main ? 1200 : 480}
        height={p.main ? 788 : 360}
      />
      {p.pins.length > 0 && (p.main ? stage : true) && (
        <span className="pins" aria-hidden="true">
          <PinList pins={p.pins} />
        </span>
      )}
    </div>
  );
}

function PinList({ pins }: { pins: Pin[] }) {
  const { t } = useTranslation();
  return (
    <>
      {pins.map((pin) => (
        <i key={pin.no} className={cn("pin", pin.tone)} style={{ ["--x" as string]: pin.x, ["--y" as string]: pin.y }}>
          <b>{pin.no}</b>
          <em>{t(pin.label)}</em>
        </i>
      ))}
    </>
  );
}

const DMG = [
  { id: "p1", n: 1, pill: "warn", status: "kv_sr_replaced", cost: "₩1.32M" },
  { id: "p2", n: 2, pill: "info", status: "kv_sr_repaired", cost: "₩0.79M" },
  { id: "p3", n: 3, pill: "amber", status: "kv_sr_painted", cost: "₩0.41M" },
  { id: "p4", n: 4, pill: "amber", status: "kv_sr_painted", cost: "₩0.64M" },
  { id: "p5", n: 5, pill: "info", status: "kv_sr_repaired", cost: "₩1.28M" },
] as const;

export const SampleReport = memo(function SampleReport() {
  const { t, language } = useTranslation();
  const [active, setActive] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [photo, setPhoto] = useState(0);
  const [pinned, setPinned] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const mainRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const swipe = useRef({ x: 0, y: 0 });
  const focus = hover ?? pinned;

  const label = (i: number) => t(`kv_sr_tab_${TABS[i].id}`);

  const select = useCallback((i: number, opts: { focusTab?: boolean; scroll?: boolean } = {}) => {
    const next = (i + TABS.length) % TABS.length;
    setActive(next);
    setMenuOpen(false);
    if (opts.focusTab) tabRefs.current[next]?.focus();
    if (opts.scroll && window.matchMedia("(max-width: 860px)").matches && mainRef.current) {
      const top = mainRef.current.getBoundingClientRect().top;
      const hh = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hh")) || 64;
      if (top < hh) {
        window.scrollTo({ top: window.scrollY + top - hh - 8, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      }
    }
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest(".rx-mnav")) setMenuOpen(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [menuOpen]);

  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    let n: number | null = null;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") n = i + 1;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") n = i - 1;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = TABS.length - 1;
    if (n !== null) {
      e.preventDefault();
      select(n, { focusTab: true });
    }
  };

  const goto = (id: string) => {
    const i = TABS.findIndex((x) => x.id === id);
    if (i >= 0) select(i, { focusTab: true });
  };

  const dmgOn = (id: string) => focus === id;

  return (
    <div className="rx reveal">
      <div className="rx-top">
        <div className="rx-doc">
          <KvdIcon name="logo" size={26} />
          <div>
            <b>{t("kv_rc_title")}</b>
            <small>No. KVC-250418-7731 · {t("kv_sr_issued")}</small>
          </div>
        </div>
        <div className="rx-actions" aria-hidden="true">
          <span className="rx-chip">{t("kv_sr_share")}</span>
          <span className="rx-chip dark">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>
            PDF
          </span>
        </div>
      </div>

      <aside className="rx-side">
        <div className="rx-car">
          <div className="rx-photo">
            <div className="photo-real">
              <img
                src={img("audi-a6-sm")}
                srcSet={`${img("audi-a6-sm")} 480w, ${img("audi-a6")} 1200w`}
                sizes="(max-width:600px) 90vw, 480px"
                alt="White Audi A6 sedan, front left view"
                loading="lazy"
                decoding="async"
                width={480}
                height={315}
              />
            </div>
          </div>
          <span className="kplate">34나 7812</span>
          <b>Audi A6 <span>2020</span></b>
          <small>VIN WAUZZZF2XLN012845</small>
          <dl className="rx-facts">
            <div><dt>{t("kv_sr_f_mileage")}</dt><dd>117,319 km</dd></div>
            <div><dt>{t("kv_sr_f_first")}</dt><dd>{t("kv_sr_jan2020")}</dd></div>
            <div><dt>{t("kv_sr_f_owners")}</dt><dd>2</dd></div>
            <div><dt>{t("kv_sr_f_fuel")}</dt><dd>{t("kv_sr_diesel")}</dd></div>
          </dl>
        </div>
        <div className="rx-tabs" role="tablist" aria-label={t("kv_sr_sections")} aria-orientation="vertical">
          {TABS.map((tab, i) => (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              className="rx-tab"
              role="tab"
              type="button"
              id={`rt-${tab.id}`}
              aria-controls={`rp-${tab.id}`}
              aria-selected={active === i}
              tabIndex={active === i ? 0 : -1}
              onClick={() => select(i)}
              onKeyDown={(e) => onTabKey(e, i)}
            >
              <KvdIcon name={tab.icon} size={18} />
              {label(i)}
              {tab.n && <span className={cn("rx-n", tab.tone)}>{tab.n}</span>}
            </button>
          ))}
        </div>
        <div className="rx-foot">
          <a className="btn btn-shine" href={`/${language}#vin`} onClick={(e) => { e.preventDefault(); focusVinForm(); }}>
            {t("kv_sr_get")} <KvdIcon name="arrow" size={16} />
          </a>
        </div>
      </aside>

      <div
        className="rx-main"
        ref={mainRef}
        onTouchStart={(e) => {
          swipe.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - swipe.current.x;
          const dy = e.changedTouches[0].clientY - swipe.current.y;
          if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.8 && !(e.target as HTMLElement).closest(".gal, .dmg, .rx-mnav")) {
            select(active + (dx < 0 ? 1 : -1), { scroll: true });
          }
        }}
      >
        <div className="rx-mnav" data-mnav>
          <button type="button" className="mn-btn mn-prev" aria-label={t("kv_sr_prev")} onClick={() => select(active - 1, { scroll: true })}>
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <button type="button" className="mn-cur" aria-expanded={menuOpen} aria-haspopup="true" onClick={() => setMenuOpen((v) => !v)}>
            <span className="mn-n">{active + 1}/{TABS.length}</span>
            <b className="mn-t">{label(active)}</b>
            <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <button type="button" className="mn-btn mn-next" aria-label={t("kv_sr_next")} onClick={() => select(active + 1, { scroll: true })}>
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <div className="mn-menu" hidden={!menuOpen}>
            {TABS.map((tab, i) => (
              <button key={tab.id} type="button" className={cn(active === i && "on")} onClick={() => select(i, { scroll: true })}>
                <KvdIcon name={tab.icon} size={18} />
                <span>{label(i)}</span>
                {tab.n && <span className={cn("rx-n", tab.tone)}>{tab.n}</span>}
              </button>
            ))}
          </div>
          <div className="mn-prog" aria-hidden="true"><i style={{ width: `${((active + 1) / TABS.length) * 100}%` }} /></div>
        </div>

        {TABS.map((tab, i) => (
          <div key={tab.id} className="rx-panel" id={`rp-${tab.id}`} role="tabpanel" aria-labelledby={`rt-${tab.id}`} hidden={active !== i}>
            {tab.id === "sum" && <SummaryPanel goto={goto} />}
            {tab.id === "tl" && <TimelinePanel />}
            {tab.id === "acc" && (
              <AccidentsPanel focus={focus} dmgOn={dmgOn} setHover={setHover} pinned={pinned} setPinned={setPinned} />
            )}
            {tab.id === "pho" && <PhotosPanel photo={photo} setPhoto={setPhoto} />}
            {tab.id === "mil" && <MileagePanel replay={active === i} />}
            {tab.id === "own" && <OwnersPanel />}
            {tab.id === "chk" && <ChecksPanel />}
            {tab.id === "spec" && <SpecPanel />}
            <button type="button" className="rx-next" onClick={() => select(i + 1, { scroll: true })}>
              <span>{t("kv_sr_next")}</span>
              <b>{label((i + 1) % TABS.length)}</b>
              <KvdIcon name="arrow" size={18} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
});

function Head({ n, title, sub, pill }: { n: number; title: string; sub: string; pill?: { cls: string; text: string } }) {
  const { t } = useTranslation();
  return (
    <div className="rx-head">
      <div>
        <span className="rx-sec">{t("kv_sr_section").replace("{n}", String(n))}</span>
        <h3>{title}</h3>
        <p>{sub}</p>
      </div>
      {pill && <span className={cn("pill", pill.cls)}>{pill.text}</span>}
    </div>
  );
}

function SummaryPanel({ goto }: { goto: (id: string) => void }) {
  const { t } = useTranslation();
  return (
    <>
      <Head n={1} title={t("kv_sr_sum_t")} sub={t("kv_sr_sum_s")} pill={{ cls: "ok", text: `✓ ${t("kv_sr_complete")}` }} />
      <div className="status">
        <div className="status-ic"><KvdIcon name="alert" size={22} /></div>
        <div className="status-txt"><b>{t("kv_sr_status_t")}</b><span>{t("kv_sr_status_s")}</span></div>
        <div className="status-meter" aria-hidden="true">
          <div className="meter"><i className="f" /><i className="f" /><i className="f" /><i /><i /><i /><i /><i /></div>
          <div className="meter-l"><span>{t("kv_sr_meter_f")}</span><span>{t("kv_sr_meter_c")}</span></div>
        </div>
      </div>
      <table className="findings">
        <thead>
          <tr>
            <th scope="col" style={{ width: "16%" }}>{t("kv_sr_th_sev")}</th>
            <th scope="col" style={{ width: "58%" }}>{t("kv_sr_th_find")}</th>
            <th scope="col" style={{ width: "26%" }} className="r">{t("kv_sr_th_det")}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><span className="sev high">{t("kv_sr_high")}</span></td>
            <td><b>{t("kv_sr_fd1_t")}</b><small>{t("kv_sr_fd1_s")}</small></td>
            <td className="r"><button className="lnk" type="button" onClick={() => goto("mil")}>{t("kv_sr_tab_mil")} →</button></td>
          </tr>
          <tr>
            <td><span className="sev med">{t("kv_sr_med")}</span></td>
            <td><b>{t("kv_sr_fd2_t")}</b><small>{t("kv_sr_fd2_s")}</small></td>
            <td className="r"><button className="lnk" type="button" onClick={() => goto("own")}>{t("kv_sr_lnk_use")} →</button></td>
          </tr>
          <tr>
            <td><span className="sev med">{t("kv_sr_med")}</span></td>
            <td><b>{t("kv_sr_fd3_t")}</b><small>{t("kv_sr_fd3_s")}</small></td>
            <td className="r"><button className="lnk" type="button" onClick={() => goto("acc")}>{t("kv_sr_lnk_acc")} →</button></td>
          </tr>
        </tbody>
      </table>
      <div className="kfacts">
        {["kv_sr_k_total", "kv_sr_k_flood", "kv_sr_k_theft", "kv_sr_k_gov"].map((k) => (
          <div key={k}><small>{t(k)}</small><b className="g">{t("kv_sr_norecord")}</b></div>
        ))}
        <div><small>{t("kv_sr_k_acc")}</small><b>4</b></div>
        <div><small>{t("kv_sr_k_owner")}</small><b>1</b></div>
        <div><small>{t("kv_sr_k_plate")}</small><b>1</b></div>
        <div><small>{t("kv_sr_k_photos")}</small><b>12</b></div>
      </div>
      <p className="rx-src">{t("kv_sr_sum_src")}</p>
    </>
  );
}

function TimelinePanel() {
  const { t } = useTranslation();
  const ev: { tone: "blue" | "red"; flag?: boolean; n: number; side: string }[] = [
    { tone: "blue", n: 1, side: "plate:12가 3456" },
    { tone: "red", n: 2, side: "amt:₩638,900" },
    { tone: "red", n: 3, side: "" },
    { tone: "red", n: 4, side: "amt:₩2,106,300" },
    { tone: "blue", n: 5, side: "plate:34나 7812" },
    { tone: "red", flag: true, n: 6, side: "amt:−36,810 km" },
    { tone: "red", n: 7, side: "amt:₩1,284,500" },
  ];
  return (
    <>
      <Head n={2} title={t("kv_sr_tab_tl")} sub={t("kv_sr_tl_s")} />
      <div className="road" style={{ marginTop: 0 }}>
        {ev.map((e) => (
          <div key={e.n} className={cn("ev", e.tone, e.flag && "flag")}>
            <div>
              <div className="when">{t(`kv_sr_tl${e.n}_w`)}</div>
              <div className="what">{t(`kv_sr_tl${e.n}_t`)}</div>
            </div>
            {e.side.startsWith("plate:") && <span className="kplate">{e.side.slice(6)}</span>}
            {e.side.startsWith("amt:") && <span className="amt">{e.side.slice(4)}</span>}
          </div>
        ))}
      </div>
    </>
  );
}

function AccidentsPanel({
  focus, dmgOn, setHover, pinned, setPinned,
}: {
  focus: string | null;
  dmgOn: (id: string) => boolean;
  setHover: (id: string | null) => void;
  pinned: string | null;
  setPinned: (id: string | null) => void;
}) {
  const { t } = useTranslation();
  const bind = (id: string) => ({
    onMouseEnter: () => setHover(id),
    onMouseLeave: () => setHover(null),
    onFocus: () => setHover(id),
    onBlur: () => setHover(null),
    onClick: () => setPinned(pinned === id ? null : id),
  });
  return (
    <>
      <Head n={3} title={t("kv_sr_tab_acc")} sub={t("kv_sr_acc_s")} />
      <div className="acc-stats">
        <div><span>{t("kv_sr_as1")}</span><b>4</b><small>2020 – 2024</small></div>
        <div><span>{t("kv_sr_as2")}</span><b>₩4.44M</b><small>≈ $3,230</small></div>
        <div className="ok"><span>{t("kv_sr_as3")}</span><b>{t("kv_sr_as3_v")}</b><small>{t("kv_sr_as3_s")}</small></div>
        <div className="ok"><span>{t("kv_sr_as4")}</span><b>{t("kv_sr_norecord")}</b><small>{t("kv_sr_as4_s")}</small></div>
      </div>
      <div className={cn("dmg", focus && "focus")} data-dmg>
        <figure className="dmg-car">
          <div className="dmg-board">
            <KvdCarSvg label={t("kv_sr_car_aria")} on={dmgOn} bind={bind} />
          </div>
          <figcaption className="dmg-key">
            <span><i className="sw rep" />{t("kv_sr_replaced")}</span>
            <span><i className="sw fix" />{t("kv_sr_repaired")}</span>
            <span><i className="sw paint" />{t("kv_sr_painted")}</span>
          </figcaption>
        </figure>
        <div className="dmg-side">
          <p className="dmg-cap">{t("kv_sr_dmg_cap")}</p>
          <ol className="dmg-list">
            {DMG.map((d) => (
              <li key={d.id}>
                <button type="button" data-part={d.id} className={cn(dmgOn(d.id) && "on")} {...bind(d.id)}>
                  <span className="no">{d.n}</span>
                  <span><b>{t(`kv_sr_d${d.n}_n`)}</b><small>{t(`kv_sr_d${d.n}_s`)}</small></span>
                  <span className="dmg-r"><span className={cn("pill", d.pill)}>{t(d.status)}</span><em>{d.cost}</em></span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div className="acc-pay">
        <div className="payers" aria-hidden="true"><i style={{ width: "75%", background: "var(--blue)" }} /><i style={{ width: "25%", background: "var(--red)" }} /></div>
        <div className="acc-pay-l">
          <span><span className="dotk" style={{ background: "var(--blue)" }} />{t("kv_sr_pay_other")}</span>
          <span><span className="dotk" style={{ background: "var(--red)" }} />{t("kv_sr_pay_own")}</span>
          <b>{t("kv_sr_total")} ₩4,441,700</b>
        </div>
      </div>
      <p className="rx-src">{t("kv_sr_acc_src")}</p>
    </>
  );
}

function PhotosPanel({ photo, setPhoto }: { photo: number; setPhoto: (i: number) => void }) {
  const { t } = useTranslation();
  const cur = PHOTOS[photo];
  return (
    <>
      <Head n={4} title={t("kv_sr_tab_pho")} sub={t("kv_sr_pho_s")} pill={{ cls: "info", text: t("kv_sr_feb2025") }} />
      <div className="gallery" data-gallery>
        <figure className="ph-main">
          <div className="ph-stage"><PhotoView p={cur} alt={t(`kv_sr_cap${photo + 1}`)} stage /></div>
          <figcaption><span className="ph-cap">{t(`kv_sr_cap${photo + 1}`)}</span><span className="ph-n">{photo + 1} / 12</span></figcaption>
        </figure>
        <div className="ph-thumbs">
          {PHOTOS.map((p, i) => (
            <button key={p.key} type="button" className={cn("ph-thumb", photo === i && "on")} aria-label={t(`kv_sr_cap${i + 1}`)} aria-pressed={photo === i} onClick={() => setPhoto(i)}>
              <PhotoView p={p} alt="" />
            </button>
          ))}
          <span className="ph-more">+6</span>
        </div>
      </div>
    </>
  );
}

function MileagePanel({ replay }: { replay: boolean }) {
  const { t } = useTranslation();
  return (
    <>
      <Head n={5} title={t("kv_sr_tab_mil")} sub={t("kv_sr_mil_s")} pill={{ cls: "warn", text: t("kv_sr_mil_pill") }} />
      <div className="chart-wrap in" key={replay ? "on" : "off"}>
        <svg viewBox="0 0 520 160" role="img" aria-label={t("kv_sr_chart_aria")}>
          <defs>
            <linearGradient id="mlg" x1="0" x2="1"><stop offset="0" stopColor="#E63946" /><stop offset=".55" stopColor="#7C4DFF" /><stop offset="1" stopColor="#2F5BEA" /></linearGradient>
          </defs>
          <g stroke="#E6E8EF" strokeWidth="1"><line x1="0" y1="20" x2="520" y2="20" /><line x1="0" y1="70" x2="520" y2="70" /><line x1="0" y1="120" x2="520" y2="120" /></g>
          <path className="chart-line" d="M8 148 L96 122 L190 90 L290 50 L348 22 L384 57 L446 47 L512 36" fill="none" stroke="url(#mlg)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <g className="chart-drop">
            <circle cx="348" cy="22" r="6" fill="#fff" stroke="#E63946" strokeWidth="3" />
            <circle cx="384" cy="57" r="8" fill="#E63946" stroke="#fff" strokeWidth="3" />
            <rect x="394" y="84" width="118" height="30" rx="8" fill="#E63946" />
            <text x="453" y="104" textAnchor="middle" fill="#fff" fontFamily="JetBrains Mono, monospace" fontSize="13" fontWeight="700">−36,810 km</text>
          </g>
        </svg>
        <div className="chart-axis"><span>2019</span><span>2021</span><span>2023</span><span>2025</span></div>
      </div>
      <table className="specs" style={{ marginTop: 18 }}>
        <tbody>
          <tr><th scope="row">{t("kv_sr_jun2023")}</th><td className="mono">131,640 km</td></tr>
          <tr><th scope="row">{t("kv_sr_oct2023")}</th><td className="mono" style={{ color: "var(--red-d)" }}>94,830 km · {t("kv_sr_lower")}</td></tr>
          <tr><th scope="row">{t("kv_sr_feb2025")}</th><td className="mono">117,319 km</td></tr>
          <tr><th scope="row" style={{ color: "var(--red-d)" }}>{t("kv_sr_hidden")}</th><td className="mono" style={{ color: "var(--red-d)", fontWeight: 800 }}>≥ 14,321 km</td></tr>
        </tbody>
      </table>
      <figure className="odo-fig">
        <div className="photo-real"><img src={img("audi-a6-odo-sm")} alt={t("kv_sr_cap5")} loading="lazy" decoding="async" width={480} height={360} /></div>
        <figcaption><b>{t("kv_sr_odo_t")}</b><span>{t("kv_sr_odo_s")}</span></figcaption>
      </figure>
    </>
  );
}

function OwnersPanel() {
  const { t } = useTranslation();
  return (
    <>
      <Head n={6} title={t("kv_sr_tab_own")} sub={t("kv_sr_own_s")} />
      <div className="split">
        <div className="mini">
          <h4>{t("kv_sr_plates")}</h4>
          <ul className="plates">
            <li><span className="kplate">34나 7812</span><div><strong>{t("kv_sr_pl1")}</strong><small>{t("kv_sr_pl1_d")}</small></div></li>
            <li><span className="kplate">12가 3456</span><div><strong>{t("kv_sr_pl2")}</strong><small>{t("kv_sr_pl2_d")}</small></div></li>
          </ul>
        </div>
        <div className="mini">
          <h4>{t("kv_sr_use")}</h4>
          <ul className="use" style={{ marginTop: 12 }}>
            <li>{t("kv_sr_u1")} <span className="pill warn">{t("kv_sr_u1_v")}</span></li>
            <li>{t("kv_sr_u2")} <span className="pill ok">{t("kv_sr_no")}</span></li>
            <li>{t("kv_sr_u3")} <span className="pill ok">{t("kv_sr_no")}</span></li>
          </ul>
        </div>
      </div>
      <div className="mini own-tl">
        <h4>{t("kv_sr_who")}</h4>
        <div className="otl" aria-hidden="true"><i style={{ flex: 16 }} className="p" /><i style={{ flex: 18 }} className="r" /><i style={{ flex: 29 }} className="p2" /></div>
        <ul className="otl-l">
          <li><span className="dotk" style={{ background: "var(--blue)" }} /><b>{t("kv_sr_o1")}</b><small>{t("kv_sr_o1_d")}</small></li>
          <li><span className="dotk" style={{ background: "var(--red)" }} /><b>{t("kv_sr_o2")}</b><small>{t("kv_sr_o2_d")}</small></li>
          <li><span className="dotk" style={{ background: "var(--violet)" }} /><b>{t("kv_sr_o1")}</b><small>{t("kv_sr_o3_d")}</small></li>
        </ul>
        <p className="own-note">{t("kv_sr_own_note")}</p>
      </div>
    </>
  );
}

function ChecksPanel() {
  const { t } = useTranslation();
  return (
    <>
      <Head n={7} title={t("kv_sr_tab_chk")} sub={t("kv_sr_chk_s")} pill={{ cls: "ok", text: t("kv_sr_allclear") }} />
      <div className="tiles" style={{ marginTop: 0 }}>
        <div className="tile"><KvdIcon name="wreck" size={24} /><b>{t("kv_sr_k_total")}</b><span>{t("kv_sr_norecords")}</span></div>
        <div className="tile"><KvdIcon name="drop" size={24} /><b>{t("kv_sr_k_flood_s")}</b><span>{t("kv_sr_norecords")}</span></div>
        <div className="tile"><KvdIcon name="lock" size={24} /><b>{t("kv_sr_k_theft")}</b><span>{t("kv_sr_norecords")}</span></div>
      </div>
      <div className="mini chk-list">
        <h4>{t("kv_sr_searched")}</h4>
        <ul>
          {[1, 2, 3, 4].map((n) => (
            <li key={n}><span>{t(`kv_sr_rs${n}`)}</span><span className="pill ok">{t("kv_clear")}</span></li>
          ))}
        </ul>
        <p className="own-note">{t("kv_sr_chk_note")}</p>
      </div>
    </>
  );
}

function SpecPanel() {
  const { t } = useTranslation();
  const rows: [string, string, boolean?][] = [
    ["kv_sr_sp1", "Audi A6 40 TDI"],
    ["kv_sr_sp2", "2020"],
    ["kv_sr_sp3", "kv_sr_sp3_v"],
    ["kv_sr_sp4", "kv_sr_sp4_v"],
    ["kv_sr_sp5", "kv_sr_sp5_v"],
    ["kv_sr_sp6", "kv_sr_sp6_v"],
    ["kv_sr_sp7", "kv_sr_sp7_v"],
  ];
  return (
    <>
      <Head n={8} title={t("kv_sr_tab_spec")} sub={t("kv_sr_spec_s")} />
      <table className="specs">
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k}><th scope="row">{t(k)}</th><td>{v.startsWith("kv_") ? t(v) : v}</td></tr>
          ))}
          <tr><th scope="row">VIN</th><td className="mono">WAUZZZF2XLN012845</td></tr>
        </tbody>
      </table>
    </>
  );
}
