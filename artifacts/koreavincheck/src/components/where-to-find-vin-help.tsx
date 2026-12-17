import { useState, useRef, useLayoutEffect, useCallback } from "react";
import { Car, DoorOpen, FileText, Shield, HelpCircle, Sparkles, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from "@/i18n/context";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogClose,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { VIN_HELP_SCENES } from "@/components/vin-find-help-illustrations";

const LOCATIONS = [
  {
    id: "dashboard" as const,
    icon: Car,
    tabKey: "vin_find_tab_dashboard",
    titleKey: "vin_find_loc_dashboard_title",
    descKey: "vin_find_loc_dashboard_desc",
    altKey: "vin_find_alt_dashboard",
  },
  {
    id: "door" as const,
    icon: DoorOpen,
    tabKey: "vin_find_tab_door",
    titleKey: "vin_find_loc_door_title",
    descKey: "vin_find_loc_door_desc",
    altKey: "vin_find_alt_door",
  },
  {
    id: "documents" as const,
    icon: FileText,
    tabKey: "vin_find_tab_documents",
    titleKey: "vin_find_loc_documents_title",
    descKey: "vin_find_loc_documents_desc",
    altKey: "vin_find_alt_documents",
  },
  {
    id: "insurance" as const,
    icon: Shield,
    tabKey: "vin_find_tab_insurance",
    titleKey: "vin_find_loc_insurance_title",
    descKey: "vin_find_loc_insurance_desc",
    altKey: "vin_find_loc_insurance_title",
  },
];

type Variant = "default" | "on-dark" | "kvd";

type Props = {
  variant?: Variant;
  className?: string;
};

export function WhereToFindVinHelp({ variant = "default", className }: Props) {
  const { t, dir, language } = useTranslation();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [transformOrigin, setTransformOrigin] = useState("center center");

  const updateTransformOrigin = useCallback(() => {
    const trigger = triggerRef.current;
    const dialog = contentRef.current;
    if (!trigger || !dialog) return;
    const tr = trigger.getBoundingClientRect();
    const dr = dialog.getBoundingClientRect();
    const x = tr.left + tr.width / 2 - dr.left;
    const y = tr.top + tr.height / 2 - dr.top;
    setTransformOrigin(`${x}px ${y}px`);
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    updateTransformOrigin();
    const raf = requestAnimationFrame(updateTransformOrigin);
    return () => cancelAnimationFrame(raf);
  }, [open, updateTransformOrigin]);

  const loc = LOCATIONS[active];
  const Scene = VIN_HELP_SCENES[loc.id];
  const vinLabel = t("vin_label");

  return (
    <>
      <div className={cn(variant === "kvd" ? "inline" : "w-full flex justify-center pt-0.5", className)}>
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen(true)}
          className={variant === "kvd" ? "kv-link" : cn(
            "inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-medium transition-colors group text-center max-w-full",
            variant === "on-dark"
              ? "text-white/40 hover:text-white/75"
              : "text-muted-foreground/70 hover:text-muted-foreground",
          )}
        >
          <HelpCircle
            className={cn(
              "h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 transition-colors",
              variant === "on-dark"
                ? "text-white/35 group-hover:text-white/60"
                : "text-muted-foreground/55 group-hover:text-muted-foreground/80",
            )}
          />
          <span className={cn("leading-snug", variant === "default" && "underline-offset-2 group-hover:underline")}>
            {t("vin_find_help_link")}
          </span>
        </button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          ref={contentRef}
          variant="anchored"
          style={{ transformOrigin }}
          className="kvm-root gap-0 border-0 bg-transparent p-0 shadow-none sm:max-w-[640px]"
        >
          <div className="kvd kvm" dir={dir}>
            <DialogClose className="kvm-close" aria-label={t("vin_find_help_close")}>
              <X size={18} aria-hidden="true" />
            </DialogClose>
            <header className="kvm-head">
              <span className="kvm-kicker">{t("vin_find_help_kicker")}</span>
              <DialogTitle className="kvm-title">{t("vin_find_help_title")}</DialogTitle>
              <DialogDescription className="kvm-lead">{t("vin_find_help_intro")}</DialogDescription>
            </header>

            <div className="kvm-tabs" role="tablist" aria-label={t("vin_find_help_title")}>
              {LOCATIONS.map((item, i) => {
                const Icon = item.icon;
                const selected = i === active;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActive(i)}
                    className="kvm-tab"
                  >
                    <Icon className="kvm-tab-ico" aria-hidden="true" />
                    <span>{t(item.tabKey)}</span>
                  </button>
                );
              })}
            </div>

            <div className="kvm-stage">
              <AnimatePresence mode="wait">
                <motion.div
                  key={loc.id}
                  initial={{ opacity: 0, scale: 0.985 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  className="kvm-scene"
                >
                  <Scene
                    vinLabel={vinLabel}
                    lookHereLabel={t("vin_find_scene_look_here")}
                    imageAlt={t(loc.altKey)}
                    rtl={language === "ar"}
                    className="absolute inset-0"
                  />
                </motion.div>
              </AnimatePresence>
              <span className="kvm-step">{active + 1} / {LOCATIONS.length}</span>
            </div>

            <div className="kvm-copy">
              <h3>{t(loc.titleKey)}</h3>
              <p>{t(loc.descKey)}</p>
            </div>

            <p className="kvm-tip">
              <Sparkles aria-hidden="true" />
              <span>{t("vin_find_help_tip")}</span>
            </p>

            <div className="kvm-foot">
              <Button type="button" className="kvm-btn" onClick={() => setOpen(false)}>
                {t("vin_find_help_got_it")}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
