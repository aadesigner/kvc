import type { ReactNode } from "react";
import { KvdIcon } from "@/components/kvd/sprite";

/**
 * Centred status card for the VIN result page (unknown VIN, load error, sign-in needed…).
 * Presentation only: callers pass their own buttons / links.
 */
export function VinStateCard({
  icon,
  tone = "neutral",
  title,
  desc,
  children,
}: {
  icon: "car" | "alert" | "lock";
  tone?: "neutral" | "danger";
  title: string;
  desc?: string | null;
  children?: ReactNode;
}) {
  return (
    <section className="vin-state">
      <div className="wrap">
        <div className="vs-card" role="status">
          <span className={`vs-ic ${tone}`} aria-hidden="true">
            <KvdIcon name={icon} size={30} />
          </span>
          <h1>{title}</h1>
          {desc ? <p>{desc}</p> : null}
          {children ? <div className="vs-actions">{children}</div> : null}
        </div>
      </div>
    </section>
  );
}
