import { useTranslation } from "@/i18n/context";

type Props = {
  count: number;
  repairLabel?: string | null;
  spanLabel?: string | null;
  severityLabel?: string | null;
  airbagLabel?: string | null;
  airbagOk?: boolean | null;
};

/** Sample `.acc-stats` strip for generated accident sections. */
export function AccidentStatsStrip({
  count,
  repairLabel,
  spanLabel,
  severityLabel,
  airbagLabel,
  airbagOk,
}: Props) {
  const { t } = useTranslation();
  return (
    <div className="acc-stats">
      <div>
        <span>{t("kv_sr_as1")}</span>
        <b>{count}</b>
        {spanLabel ? <small>{spanLabel}</small> : null}
      </div>
      <div>
        <span>{t("kv_sr_as2")}</span>
        <b>{repairLabel || "—"}</b>
        <small>{t("kv_rp_as_recorded")}</small>
      </div>
      <div>
        <span>{t("kv_rp_as_sev")}</span>
        <b>{severityLabel || t("sev_unknown")}</b>
        <small>{t("kv_rp_as_sev_s")}</small>
      </div>
      <div className={airbagOk === false ? undefined : "ok"}>
        <span>{t("kv_sr_as4")}</span>
        <b>{airbagLabel || t("kv_sr_norecord")}</b>
        <small>{airbagOk === false ? t("airbag_yes") : t("kv_sr_as4_s")}</small>
      </div>
    </div>
  );
}

const SEVERITY_RANK: Record<string, number> = {
  light: 1,
  minor: 2,
  moderate: 3,
  major: 4,
  severe: 5,
  total_loss: 6,
};

/** Highest recorded accident severity from the claim list. */
export function highestAccidentSeverity(
  accidents: Array<{ severity?: string | null }>,
): string | null {
  let best: string | null = null;
  let bestRank = 0;
  for (const acc of accidents) {
    const key = (acc.severity ?? "").toLowerCase().trim();
    const rank = SEVERITY_RANK[key] ?? 0;
    if (rank > bestRank) {
      bestRank = rank;
      best = key;
    }
  }
  return best;
}
