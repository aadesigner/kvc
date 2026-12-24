export type MileageChartInput = {
  km: number;
  date?: string | null;
  label?: string | null;
};

export type MileageChartPoint = MileageChartInput & {
  x: number;
  y: number;
  drop: boolean;
};

export type MileageChartTick = {
  km: number;
  y: number;
  label: string;
};

export type MileageChartLayout = {
  width: number;
  height: number;
  points: MileageChartPoint[];
  lineD: string;
  areaD: string;
  dropFrom: MileageChartPoint | null;
  dropTo: MileageChartPoint | null;
  dropKm: number;
  axis: [string, string, string, string];
  yTicks: MileageChartTick[];
  latestKm: number;
};

const WIDTH = 520;
const HEIGHT = 168;
const PAD_L = 54;
const PAD_R = 12;
const PAD_TOP = 16;
const PAD_BOTTOM = 16;

function axisLabel(point: MileageChartInput | undefined, fallback: string): string {
  const raw = (point?.label || point?.date || "").trim();
  if (!raw) return fallback;
  const year = raw.match(/(19|20)\d{2}/);
  if (year) return year[0];
  return raw.slice(0, 8);
}

function compactKm(km: number): string {
  if (km >= 10000) return `${Math.round(km / 1000)}k`;
  return km.toLocaleString();
}

/** Oldest-first mileage series → sample-report SVG geometry. */
export function buildMileageChartLayout(history: MileageChartInput[]): MileageChartLayout | null {
  const rows = history.filter((row) => Number.isFinite(row.km) && row.km > 0);
  if (rows.length < 2) return null;

  const kms = rows.map((row) => row.km);
  const min = Math.min(...kms);
  const max = Math.max(...kms);
  const span = Math.max(max - min, 1);
  const innerW = WIDTH - PAD_L - PAD_R;
  const innerH = HEIGHT - PAD_TOP - PAD_BOTTOM;

  const yFor = (km: number) => PAD_TOP + (1 - (km - min) / span) * innerH;

  const points: MileageChartPoint[] = rows.map((row, i) => {
    const x = PAD_L + (rows.length === 1 ? innerW / 2 : (i / (rows.length - 1)) * innerW);
    const y = yFor(row.km);
    const drop = i > 0 && row.km < rows[i - 1]!.km;
    return { ...row, x, y, drop };
  });

  const lineD = points
    .map((point, i) => `${i === 0 ? "M" : "L"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`)
    .join(" ");

  const baseY = HEIGHT - PAD_BOTTOM;
  const areaD = `${lineD} L${points[points.length - 1]!.x.toFixed(1)} ${baseY.toFixed(1)} L${points[0]!.x.toFixed(1)} ${baseY.toFixed(1)} Z`;

  let dropTo: MileageChartPoint | null = null;
  let dropFrom: MileageChartPoint | null = null;
  let dropKm = 0;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1]!;
    const cur = points[i]!;
    const delta = prev.km - cur.km;
    if (delta > dropKm) {
      dropKm = delta;
      dropFrom = prev;
      dropTo = cur;
    }
  }

  const mid = points[Math.floor((points.length - 1) / 2)];
  const axis: [string, string, string, string] = [
    axisLabel(points[0], ""),
    axisLabel(mid, ""),
    axisLabel(dropTo ?? points[points.length - 2], ""),
    axisLabel(points[points.length - 1], ""),
  ];

  const midKm = min + span / 2;
  const yTicks: MileageChartTick[] = [max, midKm, min].map((km) => ({
    km,
    y: yFor(km),
    label: compactKm(Math.round(km)),
  }));

  return {
    width: WIDTH,
    height: HEIGHT,
    points,
    lineD,
    areaD,
    dropFrom,
    dropTo,
    dropKm,
    axis,
    yTicks,
    latestKm: points[points.length - 1]!.km,
  };
}
