import fs from "node:fs";
import path from "node:path";
const f = path.resolve(import.meta.dirname, "..", "src/components/where-to-find-vin-help.tsx");
let t = fs.readFileSync(f, "utf8");
const a = t.indexOf("<Dialog open");
const bEnd = t.indexOf("</Dialog>") + "</Dialog>".length;
const block = `<Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          ref={contentRef}
          variant="anchored"
          style={{ transformOrigin }}
          className="kvm-root gap-0 border-0 bg-transparent p-0 shadow-none sm:max-w-[640px]"
        >
          <div className="kvd kvm" dir={dir}>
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
      </Dialog>`;
t = t.slice(0, a) + block + t.slice(bEnd);
fs.writeFileSync(f, t);
console.log("patched");
