import type { ReactNode } from "react";
import { KvdIcon, type KvdIconName } from "@/components/kvd/sprite";
import { cn } from "@/lib/utils";

/** Homepage sample `.pill` — replaces kmcheck green/red chip pills. */
export function KvdPill({
  tone = "ok",
  children,
  className,
}: {
  tone?: "ok" | "warn" | "info" | "amber" | "neutral";
  children: ReactNode;
  className?: string;
}) {
  return <span className={cn("pill", tone, className)}>{children}</span>;
}

/** Pass/fail → sample pill. */
export function KvdPassPill({
  ok,
  labelOk,
  labelFail,
  className,
}: {
  ok: boolean;
  labelOk: string;
  labelFail: string;
  className?: string;
}) {
  return (
    <KvdPill tone={ok ? "ok" : "warn"} className={className}>
      {ok ? `✓ ${labelOk}` : labelFail}
    </KvdPill>
  );
}

export type KvdCheckTile = {
  key: string;
  icon: KvdIconName;
  title: string;
  value: string;
  ok?: boolean;
};

/** Sample ChecksPanel `.tiles` — clear vs flagged. */
export function KvdCheckTiles({ items, className }: { items: KvdCheckTile[]; className?: string }) {
  if (items.length === 0) return null;
  return (
    <div
      className={cn(
        "tiles !mt-0",
        items.length === 1 && "tiles-1",
        items.length === 2 && "tiles-2",
        className,
      )}
    >
      {items.map((item) => (
        <div key={item.key} className={cn("tile", item.ok === false && "warn")}>
          <KvdIcon name={item.icon} size={24} />
          <b>{item.title}</b>
          <span>{item.value}</span>
        </div>
      ))}
    </div>
  );
}

export type KvdCheckRow = {
  key: string;
  label: string;
  ok: boolean;
  okLabel: string;
  failLabel: string;
};

/** Sample `.chk-list` rows with pills. */
export function KvdCheckList({
  title,
  rows,
  note,
  className,
}: {
  title?: string;
  rows: KvdCheckRow[];
  note?: string;
  className?: string;
}) {
  if (rows.length === 0) return null;
  return (
    <div className={cn("mini chk-list", className)}>
      {title ? <h4>{title}</h4> : null}
      <ul>
        {rows.map((row) => (
          <li key={row.key}>
            <span>{row.label}</span>
            <KvdPassPill ok={row.ok} labelOk={row.okLabel} labelFail={row.failLabel} />
          </li>
        ))}
      </ul>
      {note ? <p className="own-note">{note}</p> : null}
    </div>
  );
}

export type KvdFact = {
  key: string;
  label: string;
  value: ReactNode;
  ok?: boolean;
  /** When set, colors the value (e.g. mileage tier) instead of ok/green. */
  valueClass?: string;
};

/** Sample `.kfacts` grid. */
export function KvdFacts({ facts, className }: { facts: KvdFact[]; className?: string }) {
  if (facts.length === 0) return null;
  return (
    <div className={cn("kfacts", className)}>
      {facts.map((f) => (
        <div key={f.key}>
          <small>{f.label}</small>
          <b className={cn(f.valueClass ?? (f.ok === true ? "g" : undefined))}>{f.value}</b>
        </div>
      ))}
    </div>
  );
}

export type KvdFinding = {
  key: string;
  severity: "high" | "med" | "ok";
  severityLabel: string;
  title: string;
  detail?: string;
  actionLabel?: string;
  onAction?: () => void;
};

/** Sample `.findings` table. */
export function KvdFindings({
  findings,
  severityCol,
  findingCol,
  detailCol,
  className,
}: {
  findings: KvdFinding[];
  severityCol: string;
  findingCol: string;
  detailCol: string;
  className?: string;
}) {
  if (findings.length === 0) return null;
  return (
    <table className={cn("findings", className)}>
      <thead>
        <tr>
          <th scope="col" style={{ width: "16%" }}>{severityCol}</th>
          <th scope="col" style={{ width: "58%" }}>{findingCol}</th>
          <th scope="col" style={{ width: "26%" }} className="r">{detailCol}</th>
        </tr>
      </thead>
      <tbody>
        {findings.map((f) => (
          <tr key={f.key}>
            <td>
              <span className={cn("sev", f.severity === "ok" ? "med" : f.severity)}>
                {f.severityLabel}
              </span>
            </td>
            <td>
              <b>{f.title}</b>
              {f.detail ? <small>{f.detail}</small> : null}
            </td>
            <td className="r">
              {f.onAction && f.actionLabel ? (
                <button type="button" className="lnk" onClick={f.onAction}>
                  {f.actionLabel} →
                </button>
              ) : null}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
