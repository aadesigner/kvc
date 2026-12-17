import { Link } from "wouter";
import { useTranslation } from "@/i18n/context";
import { KvdIcon } from "@/components/kvd/sprite";
import { PrefetchLink } from "@/components/prefetch-link";

/** Minimal checkout top bar (brand, step trail, secure label) from the design reference. */
export function CoTop({ steps, current }: { steps: string[]; current: number }) {
  const { language, t } = useTranslation();
  return (
    <header className="co-top">
      <div className="wrap co-top-in">
        <Link href={`/${language}`} className="brand" aria-label={t("kv_brand_home")}>
          <KvdIcon name="logo" size={32} />
          <span>
            KoreaVIN<b>Check</b>
          </span>
        </Link>
        <ol className="co-steps" aria-label={t("checkout_title")}>
          {steps.map((label, i) => (
            <li
              key={label}
              className={i < current ? "done" : i === current ? "on" : undefined}
              aria-current={i === current ? "step" : undefined}
            >
              <span>{i < current ? "✓" : i + 1}</span>
              {label}
            </li>
          ))}
        </ol>
        <span className="co-secure">
          <KvdIcon name="lock" size={16} />
          {t("kv_co_secure")}
        </span>
      </div>
    </header>
  );
}

export function CoFoot() {
  const { language, t } = useTranslation();
  return (
    <footer className="co-foot">
      <div className="wrap">
        <span>© {new Date().getFullYear()} KoreaVINCheck</span>
        <nav aria-label={t("kv_footer_legal")}>
          <PrefetchLink href={`/${language}/terms`}>{t("terms")}</PrefetchLink>
          <PrefetchLink href={`/${language}/privacy`}>{t("privacy")}</PrefetchLink>
        </nav>
      </div>
    </footer>
  );
}

export function CoSummaryExtras() {
  const { t } = useTranslation();
  return (
    <>
      <div className="co-trust">
        <span>
          <KvdIcon name="shield" size={16} />
          {t("kv_co_trust2")}
        </span>
      </div>
    </>
  );
}
