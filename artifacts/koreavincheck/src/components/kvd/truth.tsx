import { memo, useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "@/i18n/context";
import { KvdIcon, type KvdIconName } from "@/components/kvd/sprite";
import { cn } from "@/lib/utils";

const ROWS: { tone: "r" | "a"; icon: KvdIconName; n: 1 | 2 | 3 }[] = [
  { tone: "r", icon: "won", n: 1 },
  { tone: "a", icon: "car", n: 2 },
  { tone: "r", icon: "gauge", n: 3 },
];

/** "What the seller says vs. what Korea recorded" — plays once when scrolled into view, with replay. */
export const KvdTruth = memo(function KvdTruth() {
  const { t } = useTranslation();
  const boxRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const [flip, setFlip] = useState(false);
  const [done, setDone] = useState(false);
  const [go, setGo] = useState(0);
  const [n, setN] = useState(0);

  const clear = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  };

  const play = useCallback(() => {
    clear();
    setFlip(false);
    setDone(false);
    setGo(0);
    setN(0);
    const at = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
    at(() => setFlip(true), 100);
    ROWS.forEach((_, i) => {
      at(() => setGo(i + 1), 200 + i * 380);
      at(() => setN(i + 1), 200 + i * 380 + 650);
    });
    at(() => setDone(true), 200 + ROWS.length * 380 + 700);
  }, []);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      setFlip(true);
      setDone(true);
      setGo(ROWS.length);
      setN(ROWS.length);
      return;
    }
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          play();
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(box);
    return () => {
      io.disconnect();
      clear();
    };
  }, [play]);

  return (
    <div ref={boxRef} className={cn("truth", flip && "flip", done && "done")} data-truth>
      <div className="truth-bar">
        <div className="tb-tabs" aria-hidden="true">
          <span className="on">{t("kv_tb_listing")}</span>
          <span>{t("kv_tb_records")}</span>
        </div>
        <div className="tb-score"><span className="tb-n">{n}</span>/3 {t("kv_tb_nomatch")}</div>
      </div>
      <ol className="truth-list">
        {ROWS.map((r, i) => (
          <li key={r.n} className={cn("tr", go > i && "go")}>
            <div className="tr-claim">
              <span className="tr-lbl">{t("kv_tr_says")}</span>
              <p><span className="tr-q">{t(`kv_tr${r.n}_q`)}</span></p>
            </div>
            <div className="tr-link" aria-hidden="true"><i /></div>
            <div className={cn("tr-fact", r.tone)}>
              <span className="tr-stamp">{t("kv_tr_stamp")}</span>
              <span className="tr-src"><KvdIcon name={r.icon} size={14} />{t(`kv_tr${r.n}_src`)}</span>
              <b>{t(`kv_tr${r.n}_b`)}</b>
              {r.n === 3 ? (
                <span className="tr-det tr-odo">
                  <span>{t("kv_tr3_jun")} <em>131,640 km</em></span>
                  <KvdIcon name="arrow" size={14} />
                  <span>{t("kv_tr3_oct")} <em>94,830 km</em></span>
                </span>
              ) : (
                <span className="tr-det">{t(`kv_tr${r.n}_d`)}</span>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
});
