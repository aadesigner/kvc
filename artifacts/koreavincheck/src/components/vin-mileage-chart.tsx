import { useMemo } from "react";
import { useTranslation } from "@/i18n/context";
import { buildMileageChartLayout, type MileageChartInput } from "@/lib/vin-mileage-chart";
import { cn } from "@/lib/utils";

type Props = {
  history: MileageChartInput[];
  className?: string;
};

/** Korea inspection mileage chart: km scale, filled trace, rollback drop. */
export function VinMileageChart({ history, className }: Props) {
  const { t } = useTranslation();
  const layout = useMemo(() => buildMileageChartLayout(history), [history]);
  if (!layout) return null;

  const drop = layout.dropTo && layout.dropFrom && layout.dropKm > 0;
  const badgeX = drop ? Math.min(layout.width - 128, layout.dropTo!.x + 12) : 0;
  const badgeY = drop ? Math.min(layout.height - 38, layout.dropTo!.y + 14) : 0;

  return (
    <div className={cn("chart-wrap in mil-chart", className)}>
      <div className="mil-chart-head">
        <span className="kplate mil-plate">{layout.latestKm.toLocaleString()} km</span>
        <small>{t("kv_rp_odo_latest")}</small>
      </div>
      <svg viewBox={`0 0 ${layout.width} ${layout.height}`} role="img" aria-label={t("kv_rp_mil_chart_aria")}>
        <defs>
          <linearGradient id="kvcMlg" x1="0" x2="1">
            <stop offset="0" stopColor="#E63946" />
            <stop offset=".55" stopColor="#7C4DFF" />
            <stop offset="1" stopColor="#2F5BEA" />
          </linearGradient>
          <linearGradient id="kvcMlgFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2F5BEA" stopOpacity=".18" />
            <stop offset="1" stopColor="#2F5BEA" stopOpacity="0" />
          </linearGradient>
        </defs>
        {layout.yTicks.map((tick) => (
          <g key={`${tick.km}-${tick.y}`}>
            <line x1="54" y1={tick.y} x2={layout.width - 8} y2={tick.y} stroke="#E6E8EF" strokeWidth="1" />
            <text
              x="48"
              y={tick.y + 4}
              textAnchor="end"
              fill="#8E97AD"
              fontFamily="JetBrains Mono, monospace"
              fontSize="10"
              fontWeight="700"
            >
              {tick.label}
            </text>
          </g>
        ))}
        <path d={layout.areaD} fill="url(#kvcMlgFill)" />
        <path
          className="chart-line"
          d={layout.lineD}
          fill="none"
          stroke="url(#kvcMlg)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {layout.points.map((point, i) => (
          <circle
            key={`${point.km}-${i}`}
            cx={point.x}
            cy={point.y}
            r={point.drop ? 7 : 4.5}
            fill={point.drop ? "#E63946" : "#fff"}
            stroke={point.drop ? "#fff" : "#2F5BEA"}
            strokeWidth="2.5"
          />
        ))}
        {drop ? (
          <g className="chart-drop">
            <circle cx={layout.dropFrom!.x} cy={layout.dropFrom!.y} r="6" fill="#fff" stroke="#E63946" strokeWidth="3" />
            <rect x={badgeX} y={badgeY} width="118" height="30" rx="8" fill="#E63946" />
            <text
              x={badgeX + 59}
              y={badgeY + 20}
              textAnchor="middle"
              fill="#fff"
              fontFamily="JetBrains Mono, monospace"
              fontSize="13"
              fontWeight="700"
            >
              −{layout.dropKm.toLocaleString()} km
            </text>
          </g>
        ) : null}
      </svg>
      <div className="chart-axis mil-chart-axis">
        {layout.axis.map((label, i) => (
          <span key={`${label}-${i}`}>{label}</span>
        ))}
      </div>
    </div>
  );
}
