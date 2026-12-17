import { Info } from "lucide-react";
import { useTranslation } from "@/i18n/context";
import { cn } from "@/lib/utils";

type VinDecodeRecheckHintProps = {
  className?: string;
  variant?: "default" | "on-dark";
};

/** Gentle nudge to re-read the VIN — not an error or identification failure message. */
export function VinDecodeRecheckHint({ className, variant = "default" }: VinDecodeRecheckHintProps) {
  const { t } = useTranslation();
  return (
    <div className={cn("kv-hint", variant === "on-dark" && "on-dark", className)}>
      <Info aria-hidden="true" />
      <p>{t("vin_hint_recheck")}</p>
    </div>
  );
}
