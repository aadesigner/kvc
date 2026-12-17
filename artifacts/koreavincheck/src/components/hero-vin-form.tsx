import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode, type RefObject } from "react";
import { VinLookupDisabledBanner } from "@/components/vin-lookup-disabled-banner";
import { WhereToFindVinHelp } from "@/components/where-to-find-vin-help";
import { KvdIcon } from "@/components/kvd/sprite";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/i18n/context";
import { getLiveVinIssueKey } from "@/lib/vin-validation";

type HeroVinFormProps = {
  vin: string;
  onVinChange: (value: string) => void;
  onSubmit: (e: FormEvent) => void;
  error?: string;
  disabled?: boolean;
  placeholder: string;
  alerts?: ReactNode;
  inputRef?: RefObject<HTMLInputElement | null>;
  className?: string;
  helpVariant?: "default" | "on-dark";
  /** When set, always use this i18n key for the submit button (e.g. check_vin_short). */
  submitLabelKey?: string;
  showHelp?: boolean;
  /** Label shown in the plate header (defaults to "VIN"). */
  plateLabel?: string;
  /** Rotate sample VINs in the empty field (hero only). */
  typer?: boolean;
  /** Fired on pointer/touch down on the submit button (e.g. to pre-warm reCAPTCHA). */
  onPrime?: () => void;
};

const TYPER_SAMPLES = ["WAUZZZF2XLN012845", "WBA5R1C50KA000000", "KMHL14JA8PA123456", "WDD2130421A000000"];

/** Placeholder typewriter from the design reference; pauses while focused or filled. */
function useTypedPlaceholder(enabled: boolean, fallback: string, input: RefObject<HTMLInputElement | null>, filled: boolean) {
  const [text, setText] = useState(fallback);
  const filledRef = useRef(filled);
  filledRef.current = filled;

  useEffect(() => {
    if (!enabled || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setText(fallback);
      return;
    }
    let si = 0;
    let ci = 0;
    let dir = 1;
    let timer: number | undefined;
    const tick = () => {
      if (document.activeElement === input.current || filledRef.current) {
        setText(TYPER_SAMPLES[0]);
        ci = 0;
        timer = window.setTimeout(tick, 1200);
        return;
      }
      const s = TYPER_SAMPLES[si];
      ci += dir;
      setText(s.slice(0, ci) || " ");
      if (ci >= s.length) {
        dir = -1;
        timer = window.setTimeout(tick, 2200);
        return;
      }
      if (ci <= 0) {
        dir = 1;
        si = (si + 1) % TYPER_SAMPLES.length;
        timer = window.setTimeout(tick, 350);
        return;
      }
      timer = window.setTimeout(tick, dir > 0 ? 70 : 28);
    };
    timer = window.setTimeout(tick, 1400);
    return () => window.clearTimeout(timer);
  }, [enabled, fallback, input]);

  return text;
}

export function HeroVinForm({
  vin,
  onVinChange,
  onSubmit,
  error,
  disabled,
  placeholder,
  alerts,
  inputRef,
  className,
  helpVariant = "default",
  submitLabelKey,
  showHelp = true,
  plateLabel,
  typer = false,
  onPrime,
}: HeroVinFormProps) {
  const { t } = useTranslation();
  const uid = useId();
  const localRef = useRef<HTMLInputElement>(null);
  const ref = inputRef ?? localRef;
  const vinLen = vin.length;
  const isComplete = vinLen === 17;
  const isOnDark = helpVariant === "on-dark";
  const onVinInput = (value: string) => onVinChange(value.replace(/[\s-]/g, "").toUpperCase());

  // Validate as the user types: I/O/Q and symbols are flagged immediately, length once the field is left or submitted.
  const [touched, setTouched] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const liveKey = vinLen > 0 ? getLiveVinIssueKey(vin) : null;
  const lengthKey = vinLen === 0 ? (attempted ? "vin_error_required" : null) : vinLen < 17 && (touched || attempted) ? "vin_error_length" : null;
  const shownError = error || (liveKey ? t(liveKey) : lengthKey ? t(lengthKey) : "");

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (disabled) return;
    if (!isComplete || liveKey) {
      setAttempted(true);
      return;
    }
    onSubmit(e);
  };

  const submitDisabled = Boolean(disabled);
  const typed = useTypedPlaceholder(typer, placeholder, ref, vinLen > 0);

  return (
    <form onSubmit={handleFormSubmit} noValidate data-vin-form className={cn("vin-form", isOnDark && "on-dark", className)}>
      <VinLookupDisabledBanner compact className="mb-3" />

      {/* VIN is always LTR — keep field layout left-aligned in Arabic/RTL pages. */}
      <div className={cn("plate-row", disabled && "opacity-60 pointer-events-none")} dir="ltr">
        <label
          className={cn("plate", isComplete && !shownError && "valid", shownError && "invalid")}
          htmlFor={`${uid}-vin`}
        >
          <span className="plate-top">
            <span className="flag">{plateLabel ?? t("kv_vin_label")}</span>
            <span className={cn("count", isComplete && "ok")} aria-live="polite">
              {vinLen}/17
            </span>
          </span>
          <input
            ref={ref}
            id={`${uid}-vin`}
            name="vin"
            type="text"
            dir="ltr"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={17}
            inputMode="text"
            placeholder={typer ? typed : placeholder}
            aria-label={placeholder}
            aria-invalid={shownError ? true : undefined}
            aria-describedby={`${uid}-help`}
            value={vin}
            onChange={(e) => onVinInput(e.target.value)}
            onBlur={() => setTouched(true)}
          />
        </label>
        <button className={cn("btn-check btn-shine", isComplete && "ready")} type="submit" disabled={submitDisabled} onPointerDown={onPrime} onTouchStart={onPrime}>
          {submitLabelKey ? t(submitLabelKey) : t("check_vin")}
          <KvdIcon name="arrow" size={20} />
        </button>
      </div>

      <div className={cn("vin-help", shownError && "err")} id={`${uid}-help`} role={shownError ? "alert" : undefined}>
        {shownError ? shownError : showHelp ? <WhereToFindVinHelp variant="kvd" /> : null}
      </div>
      {alerts ? <div className="vin-alerts">{alerts}</div> : null}
    </form>
  );
}
