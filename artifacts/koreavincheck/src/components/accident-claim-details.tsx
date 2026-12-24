import type { ReactNode } from "react";

export type AccidentClaimDetailRow = {
  label: string;
  value: ReactNode;
} | null;

/** Sample-report `.specs` sheet for one insurance / accident record. */
export function AccidentClaimDetails({ rows }: { rows: AccidentClaimDetailRow[] }) {
  const visible = rows.filter((row): row is { label: string; value: ReactNode } => row != null);
  if (visible.length === 0) return null;

  return (
    <table className="specs acc-detail">
      <tbody>
        {visible.map((row) => (
          <tr key={row.label}>
            <th scope="row">{row.label}</th>
            <td>{row.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
