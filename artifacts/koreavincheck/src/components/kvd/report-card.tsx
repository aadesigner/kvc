import { memo, useEffect, useRef, useState } from "react";
import { useTranslation } from "@/i18n/context";
import { KvdIcon } from "@/components/kvd/sprite";
import { useHomepageSampleCar } from "@/hooks/use-homepage-sample-car";
import {
  formatHomepageSampleKm,
  homepageSampleAlt,
  homepageSampleEngineShort,
  homepageSampleAsset,
} from "@/lib/homepage-sample-car";
import { cn } from "@/lib/utils";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

type RowState = "" | "busy" | "ok";

const SOURCES = [
  ["kv_rc_src_insurance", "kv_rc_v_claims"],
  ["kv_rc_src_registry", "kv_rc_v_owners"],
  ["kv_rc_src_mileage", "kv_rc_v_readings"],
  ["kv_rc_src_auctions", "kv_rc_v_photos"],
] as const;

const FINDS = [
  { tone: "r", icon: "gauge", t: "kv_rc_f1_t", s: "kv_rc_f1_s", e: "−36,810 km" },
  { tone: "r", icon: "won", t: "kv_rc_f2_t", s: "kv_rc_f2_s", e: "₩4.44M" },
  { tone: "a", icon: "car", t: "kv_rc_f3_t", s: "kv_rc_f3_s", e: "2021–22" },
  { tone: "g", icon: "shield", t: "kv_rc_f4_t", s: "kv_rc_f4_s", e: "" },
] as const;

/** Hero "report being assembled" card; the animation is a small state machine (no layout work per frame). */
export const KvdReportCard = memo(function KvdReportCard() {
  const { t, language } = useTranslation();
  const { car, reportNo } = useHomepageSampleCar();
  const VIN = car.vin;
  const hero = car.photos[0]!;
  const [vin, setVin] = useState("");
  const [typing, setTyping] = useState(false);
  const [rows, setRows] = useState<RowState[]>(["", "", "", ""]);
  const [count, setCount] = useState(0);
  const [score, setScore] = useState(0);
  const [scored, setScored] = useState(false);
  const [finds, setFinds] = useState(0);
  const [ready, setReady] = useState(false);
  const [stateKey, setStateKey] = useState<"kv_rc_scanning" | "kv_rc_reading" | "kv_rc_checking" | "kv_rc_ready">("kv_rc_scanning");
  const [photos, setPhotos] = useState(0);
  const cardRef = useRef<HTMLElement>(null);

  // Photo search: the picture is "looked up" together with the Auctions/photos source row.
  const photoState = rows[3];
  useEffect(() => {
    if (photoState === "ok") {
      setPhotos(12);
      return;
    }
    if (photoState === "") {
      setPhotos(0);
      return;
    }
    let n = 0;
    const id = window.setInterval(() => {
      n = Math.min(11, n + 1);
      setPhotos(n);
    }, 38);
    return () => window.clearInterval(id);
  }, [photoState]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cancelled = false;
    let visible = true;
    const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));

    const done = () => {
      setVin(VIN);
      setTyping(false);
      setRows(["ok", "ok", "ok", "ok"]);
      setCount(4);
      setScore(3);
      setScored(true);
      setFinds(FINDS.length);
      setReady(true);
      setStateKey("kv_rc_ready");
    };
    if (reduce) {
      done();
      return;
    }

    const io = "IntersectionObserver" in window && cardRef.current
      ? new IntersectionObserver((e) => {
          visible = e[0].isIntersecting;
        })
      : null;
    if (io && cardRef.current) io.observe(cardRef.current);

    const run = async () => {
      while (!cancelled) {
        setScored(false);
        setReady(false);
        setRows(["", "", "", ""]);
        setFinds(0);
        setVin("");
        setScore(0);
        setCount(0);
        setStateKey("kv_rc_reading");
        setTyping(true);
        for (let i = 1; i <= VIN.length; i++) {
          setVin(VIN.slice(0, i));
          await wait(42);
          if (cancelled) return;
        }
        setTyping(false);
        setStateKey("kv_rc_checking");
        for (let i = 0; i < 4; i++) {
          setRows((r) => r.map((v, k) => (k === i ? "busy" : v)));
          await wait(480);
          if (cancelled) return;
          setRows((r) => r.map((v, k) => (k === i ? "ok" : v)));
          setCount(i + 1);
        }
        setScored(true);
        for (let n = 1; n <= 3; n++) {
          await wait(170);
          if (cancelled) return;
          setScore(n);
        }
        for (let n = 1; n <= FINDS.length; n++) {
          await wait(230);
          if (cancelled) return;
          setFinds(n);
        }
        setReady(true);
        setStateKey("kv_rc_ready");
        do {
          await wait(7000);
          if (cancelled) return;
        } while (!visible);
      }
    };
    void run();
    return () => {
      cancelled = true;
      io?.disconnect();
    };
  }, [VIN]);

  return (
    <div className="reveal rc-wrap" style={{ ["--d" as string]: ".2s" }}>
      <article ref={cardRef} className={cn("rc", typing && "typing", scored && "scored", ready && "ready", photoState === "busy" && "photo-busy", photoState === "ok" && "photo-ok")} id="rcard" aria-label={t("kv_rc_aria").replace("{car}", car.makeModel).replace("{year}", String(car.year))}>
        <header className="rc-hd">
          <KvdIcon name="logo" size={26} className="rc-logo" />
          <div className="rc-ttl">
            <b>{t("kv_rc_title")}</b>
            <small>No. {reportNo}</small>
          </div>
          <span className="rc-state" aria-live="polite">
            <i aria-hidden="true" />
            <em>{t(stateKey)}</em>
          </span>
        </header>
        <div className="rc-body">
          <div className="rc-veh">
            <div className="rc-photo">
              <div className="photo-real">
                <img
                  src={homepageSampleAsset(hero.sm, BASE)}
                  srcSet={hero.sm !== hero.full ? `${homepageSampleAsset(hero.sm, BASE)} 480w, ${homepageSampleAsset(hero.full, BASE)} 1200w` : undefined}
                  sizes="(max-width:600px) 90vw, 480px"
                  alt={homepageSampleAlt(car, t)}
                  decoding="async"
                  width={480}
                  height={315}
                />
              </div>
              <span className="rc-scan" aria-hidden="true">
                <i className="c1" /><i className="c2" /><i className="c3" /><i className="c4" />
                <b />
              </span>
              <span className="rc-ph">
                <KvdIcon name="camera" size={12} />{photos}
              </span>
            </div>
            <div className="rc-id">
              <b>{car.makeModel} <span>{car.year}</span></b>
              <small>{homepageSampleEngineShort(car, language, t)} · {t(car.bodyKey)} · {formatHomepageSampleKm(117319, language, t)}</small>
              <div className="rc-vin">
                <span className="lbl">VIN</span>
                <span className="v" aria-label={`VIN ${VIN}`}>{vin}</span>
                <span className="kplate">{car.plate}</span>
              </div>
            </div>
          </div>
          <div className="rc-mid">
            <div className="rc-score">
              <svg viewBox="0 0 84 84" aria-hidden="true">
                <circle className="trk" cx="42" cy="42" r="35" />
                <circle className="val" cx="42" cy="42" r="35" pathLength={100} />
              </svg>
              <div className="rc-sc"><b>{score}</b><small>{t("kv_rc_issues")}</small></div>
            </div>
            <ul className="rc-src">
              {SOURCES.map(([label, val], i) => (
                <li key={label} className={rows[i]}>
                  <span>{t(label)}</span>
                  <i><s /></i>
                  <em>{t(val)}</em>
                </li>
              ))}
            </ul>
          </div>
          <ul className="rc-finds">
            {FINDS.map((f, i) => (
              <li key={f.t} className={cn(f.tone, finds > i && "on")}>
                <span className="ic"><KvdIcon name={f.icon} size={15} /></span>
                <span className="t"><b>{t(f.t)}</b><small>{t(f.s)}</small></span>
                <em>{f.e || t("kv_clear")}</em>
              </li>
            ))}
          </ul>
        </div>
        <footer className="rc-ft">
          <span><i className="dot" aria-hidden="true" /><span className="rc-cnt">{t("kv_rc_count").replace("{n}", String(count))}</span> {t("kv_rc_sources")}</span>
          <span>{t("kv_rc_pdf")}</span>
        </footer>
      </article>
    </div>
  );
});
