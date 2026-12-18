import { cn } from "@/lib/utils";
import { useTranslation } from "@/i18n/context";

export type VehicleIdentityField = {
  key: string;
  label: string;
  value: string | null | undefined;
};

type Props = {
  fields: VehicleIdentityField[];
  className?: string;
};

const FEATURED_KEYS = new Set(["make", "model", "year", "trim"]);

function formatSpecValue(key: string, value: string) {
  const raw = value.trim();
  if (key === "engine" && /^\d{3,5}$/.test(raw)) {
    return `${Number(raw).toLocaleString()} cc`;
  }
  return raw;
}

function fieldValue(fields: VehicleIdentityField[], key: string) {
  const match = fields.find((field) => field.key === key && field.value);
  return match?.value?.trim() || null;
}

/** Featured make/model + year, then a kvd `.specs` table — sample-report language. */
export function VehicleIdentitySheet({ fields, className }: Props) {
  const { t } = useTranslation();
  const make = fieldValue(fields, "make");
  const model = fieldValue(fields, "model");
  const year = fieldValue(fields, "year");
  const trim = fieldValue(fields, "trim");
  const title = [make, model].filter(Boolean).join(" ");
  const rows = fields
    .filter((field) => field.value && !FEATURED_KEYS.has(field.key))
    .map((field) => ({
      key: field.key,
      label: field.label,
      value: formatSpecValue(field.key, String(field.value)),
      mono: field.key === "vin" || field.key === "engine",
    }));

  if (!title && !year && rows.length === 0) return null;

  return (
    <div className={cn("px-5 py-5 sm:px-6 sm:py-6", className)}>
      <div
        className={cn(
          "flex justify-between gap-4",
          rows.length > 0 && "mb-4 border-b border-[var(--line)] pb-4",
          trim ? "items-start" : "items-center",
        )}
      >
        <div className="min-w-0">
          {title ? (
            <p className="m-0 text-[22px] font-extrabold leading-tight tracking-[-0.03em] text-[var(--ink)] sm:text-[26px]">
              {title}
            </p>
          ) : (
            <p className="m-0 text-sm font-medium text-[var(--muted)]">{t("vehicle_info")}</p>
          )}
          {trim ? (
            <p className="mt-1.5 mb-0 text-[14.5px] text-[var(--muted)]">{trim}</p>
          ) : null}
        </div>
        {year ? (
          <span className="pill info shrink-0 !px-3 !py-1.5 !text-[13px] !font-extrabold tabular-nums">
            {year}
          </span>
        ) : null}
      </div>

      {rows.length > 0 ? (
        <table className="specs">
          <tbody>
            {rows.map((row) => (
              <tr key={`${row.key}-${row.label}`}>
                <th scope="row">{row.label}</th>
                <td className={row.mono ? "mono" : undefined}>{row.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
    </div>
  );
}
