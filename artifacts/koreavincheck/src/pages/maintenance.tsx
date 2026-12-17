import { useMemo } from "react";
import { useSearch } from "wouter";
import { useTranslation } from "@/i18n/context";
import { PrefetchLink } from "@/components/prefetch-link";
import { KvdIcon } from "@/components/kvd/sprite";
import { useMaintenanceStatus } from "@/hooks/use-maintenance-status";

type FeatureKey = "full_site" | "free_decoder" | "checkout" | "vin_reports";

function featureMessageKey(feature: FeatureKey): string {
  if (feature === "free_decoder") return "maintenance_feature_free_decoder";
  if (feature === "checkout") return "maintenance_feature_checkout";
  if (feature === "vin_reports") return "maintenance_feature_vin_reports";
  return "maintenance_body";
}

export default function MaintenancePage() {
  const { t, language } = useTranslation();
  const search = useSearch();
  const { data: status } = useMaintenanceStatus();

  const feature = useMemo((): FeatureKey => {
    const params = new URLSearchParams(search);
    const raw = params.get("feature");
    if (raw === "free_decoder" || raw === "checkout" || raw === "vin_reports") return raw;
    return "full_site";
  }, [search]);

  const customMessage = status?.maintenanceMessage;
  const featureLine = t(featureMessageKey(feature));

  return (
    <section className="sec kv-maint">
      <div className="wrap">
        <div className="kv-maint-card">
          <span className="kv-maint-ic"><KvdIcon name="gauge" size={30} /></span>
          <span className="pill neutral">{t("maintenance_badge")}</span>
          <h1>{t("maintenance_title")}</h1>
          <p className="kv-maint-sub">{t("maintenance_subtitle")}</p>
          <p className="kv-maint-body">{feature !== "full_site" ? featureLine : t("maintenance_body")}</p>
          {customMessage ? <p className="fd-note kv-maint-note">{customMessage}</p> : null}
          <PrefetchLink className="btn btn-dark" href={`/${language}`}>
            {t("maintenance_back_home")}
            <KvdIcon name="arrow" size={16} />
          </PrefetchLink>
        </div>
      </div>
    </section>
  );
}