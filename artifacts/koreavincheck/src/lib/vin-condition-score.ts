import { accidentsForScoring } from "@/lib/accident-signals";

export type VinScoreAccident = {
  severity?: string | null;
};

export type VinScoreMileageEntry = {
  odometer?: number | null;
  date?: string | null;
  /** Copart/IAAI/Encar scrapes often disagree — used to widen rollback noise budget. */
  source?: string | null;
};

export type VinScoreInput = {
  odometer?: number | null;
  year?: number | null;
  accidents?: VinScoreAccident[] | null;
  accidentCount?: number | null;
  insuranceClaims?: Array<{ date?: string | null; type?: string | null; lossAmount?: number | null }> | null;
  registryHistory?: Array<{
    type?: string | null;
    title?: string | null;
    subtitle?: string | null;
    amount?: string | null;
    details?: Array<{ label?: string; value?: string | null }> | null;
  }> | null;
  ownerCount?: number | null;
  isSalvage?: boolean | null;
  isStolen?: boolean | null;
  isFlooded?: boolean | null;
  mileageHistory?: VinScoreMileageEntry[] | null;
};

export type VinScoreResult = {
  score: string;
  label: string;
  textColor: string;
  bgColor: string;
  borderColor: string;
  trackColor: string;
  /** Top accent bar on hero card (Tailwind gradient stops). */
  accentBar: string;
  accentGlow: string;
  /** Soft bottom-right hero wash matching trust tier. */
  cornerWash: string;
};

const PERFECT_MAX_KM = 130_000;
/** Pre-finalize cap for clean cars at 130k–250k km. */
const HIGH_KM_CLEAN_SCORE = 9.5;
const MIN_SCORE = 2.0;
/** Applied to every car in finalize — displayed scores never exceed this. */
const MAX_SCORE = 9.5;
const SCORE_REDUCTION = 0.5;

/** Homepage kvd tokens only — no Tailwind green/red/amber or dark: kmcheck classes. */
const GREEN = {
  textColor: "text-[var(--green-d)]",
  bgColor: "bg-[var(--green-bg)]",
  borderColor: "border-[#BFE7D4]",
  trackColor: "#12A26B",
  accentBar: "from-[var(--green)]/50 via-[var(--blue)]/35 to-[var(--green)]/25",
  accentGlow: "from-[var(--green)]/10 via-[var(--blue)]/5 to-transparent",
  cornerWash:
    "bg-[radial-gradient(ellipse_70%_60%_at_100%_100%,rgba(18,162,107,0.05),transparent_68%)]",
};

const AMBER = {
  textColor: "text-[#8A5A00]",
  bgColor: "bg-[var(--amber-bg)]",
  borderColor: "border-[#F2DDA8]",
  trackColor: "#F5B83D",
  accentBar: "from-[var(--amber)]/55 via-[#F5B83D]/35 to-[var(--amber)]/20",
  accentGlow: "from-[var(--amber)]/10 via-transparent to-transparent",
  cornerWash:
    "bg-[radial-gradient(ellipse_70%_60%_at_100%_100%,rgba(245,184,61,0.05),transparent_68%)]",
};

const RED = {
  textColor: "text-[var(--red-d)]",
  bgColor: "bg-[var(--red-bg)]",
  borderColor: "border-[#F6C9CD]",
  trackColor: "#E63946",
  accentBar: "from-[var(--red)]/50 via-[var(--violet)]/30 to-[var(--blue)]/25",
  accentGlow: "from-[var(--red)]/10 via-transparent to-transparent",
  cornerWash:
    "bg-[radial-gradient(ellipse_70%_60%_at_100%_100%,rgba(230,57,70,0.045),transparent_68%)]",
};

/**
 * Absolute floor for “noise” dips between records (insurance / inspection variance).
 * Example: 174,245 → 174,087 (−158 km) must not look like odometer fraud.
 */
export const MILEAGE_ROLLBACK_IGNORE_MAX_KM = 500;
/** Also ignore dips within this fraction of the earlier reading (0.25%). */
export const MILEAGE_ROLLBACK_IGNORE_PCT = 0.0025;

/** Max km drop treated as recording noise for a given earlier reading. */
export function mileageRollbackNoiseBudgetKm(prevKm: number): number {
  const pct = Math.max(0, prevKm) * MILEAGE_ROLLBACK_IGNORE_PCT;
  return Math.max(MILEAGE_ROLLBACK_IGNORE_MAX_KM, pct);
}

function isAuctionOrMarketplaceSource(source?: string | null): boolean {
  return /copart|iaai|encar|manheim|marketplace|auction|listing|autobell|european|korean marketplace/i.test(
    source ?? "",
  );
}

/** Wider budget when comparing scrapes from different auction/marketplace sources. */
export const MILEAGE_ROLLBACK_LISTING_NOISE_MAX_KM = 2_500;

/**
 * True when a later dated reading is meaningfully lower than an earlier one.
 * Small dips (≤500 km or ≤0.25%) are treated as source variance, not rollback.
 * Auction/marketplace scrapes (Copart vs Encar vs IAAI) get a wider noise budget —
 * demo/multi-source archives often disagree by 1–2k km without real rollback.
 */
export function hasMileageRollback(history: VinScoreMileageEntry[]): boolean {
  const dated = [...history]
    .filter((e) => e.odometer != null && e.date)
    .sort((a, b) => {
      const byDate = (a.date ?? "").localeCompare(b.date ?? "");
      if (byDate !== 0) return byDate;
      // Same calendar day: ascending km so same-day scrapes never look like a rollback.
      return (a.odometer ?? 0) - (b.odometer ?? 0);
    });
  for (let i = 1; i < dated.length; i++) {
    const prev = dated[i - 1]!;
    const curr = dated[i]!;
    const prevKm = prev.odometer ?? 0;
    const currKm = curr.odometer ?? 0;
    if (currKm >= prevKm) continue;
    const drop = prevKm - currKm;
    const listingNoise =
      isAuctionOrMarketplaceSource(prev.source) || isAuctionOrMarketplaceSource(curr.source);
    const budget = listingNoise
      ? Math.max(mileageRollbackNoiseBudgetKm(prevKm), MILEAGE_ROLLBACK_LISTING_NOISE_MAX_KM)
      : mileageRollbackNoiseBudgetKm(prevKm);
    if (drop <= budget) continue;
    return true;
  }
  return false;
}

function resolvedAccidents(input: VinScoreInput): VinScoreAccident[] {
  return accidentsForScoring(input);
}

function accidentCount(input: VinScoreInput): number {
  return resolvedAccidents(input).length;
}

function isCleanBase(input: VinScoreInput): boolean {
  return (
    accidentCount(input) === 0
    && input.isSalvage !== true
    && input.isStolen !== true
    && input.isFlooded !== true
    && (input.ownerCount == null || input.ownerCount <= 3)
  );
}

const FLOOD_PENALTY = 3;
const FLOOD_PENALTY_LOW_MIN = 1;
const FLOOD_PENALTY_LOW_MAX = 1.5;
/** Soften the flood hit once the car is already in the risk band. */
const FLOOD_LOW_SCORE = 6;

/** −3 for flood on every car; −1 to −1.5 when the pre-flood score is already very low. */
export function floodPenalty(isFlooded: boolean | null | undefined, scoreBefore: number): number {
  if (isFlooded !== true) return 0;
  if (scoreBefore >= FLOOD_LOW_SCORE) return FLOOD_PENALTY;
  const span = FLOOD_LOW_SCORE - MIN_SCORE;
  const t = Math.max(0, Math.min(1, (scoreBefore - MIN_SCORE) / span));
  return parseFloat((FLOOD_PENALTY_LOW_MIN + t * (FLOOD_PENALTY_LOW_MAX - FLOOD_PENALTY_LOW_MIN)).toFixed(2));
}

function singleAccidentPenalty(severity?: string | null): number {
  const s = (severity ?? "").toLowerCase();
  // Heavy hits lower the score, but not so hard that one major tanks the rating.
  if (s.includes("total")) return 1.4;
  // Softened vs moderate so one major claim does not dominate used-import scores.
  if (s.includes("major") || s.includes("severe") || s.includes("heavy")) return 0.35;
  if (s.includes("moderate")) return 0.22;
  if (s.includes("minor") || s.includes("light")) return 0.08;
  return 0.15;
}

const ACCIDENT_DIMINISH = [1, 0.7, 0.5, 0.35, 0.25, 0.2];

function accidentsPenalty(input: VinScoreInput): number {
  const list = resolvedAccidents(input);
  if (list.length === 0) return 0;

  const penalties = list
    .map((a) => singleAccidentPenalty(a.severity))
    .sort((a, b) => b - a);

  let sum = 0;
  for (let i = 0; i < penalties.length; i++) {
    sum += penalties[i]! * (ACCIDENT_DIMINISH[i] ?? 0.2);
  }
  return Math.min(sum, 2.2);
}

/** Higher km under 130k shaves points; very low km for age may indicate rollback risk. */
function mileagePenalty(km: number | null | undefined, year: number | null | undefined): number {
  let penalty = 0;

  if (km == null) {
    penalty += 0.4;
  } else if (km < PERFECT_MAX_KM) {
    if (km >= 100_000) penalty += 0.35;
    else if (km >= 80_000) penalty += 0.25;
    else if (km >= 50_000) penalty += 0.15;
  } else if (km >= 400_000) {
    // 400k+: still high wear, but less steep than before
    penalty += 4.45 + ((km - 400_000) / 100_000) * 0.75;
  } else if (km >= 350_000) {
    penalty += 3.45 + ((km - 350_000) / 50_000) * 1.0;
  } else if (km >= 300_000) {
    penalty += 2.85 + ((km - 300_000) / 50_000) * 0.6;
  } else if (km >= 280_000) {
    penalty += 2.15 + ((km - 280_000) / 20_000) * 0.7;
  } else if (km >= 250_000) {
    penalty += 1.35 + ((km - 250_000) / 30_000) * 0.8;
  } else if (km >= 200_000) {
    penalty += 0.75 + ((km - 200_000) / 50_000) * 0.6;
  } else {
    penalty += 0.35 + ((km - PERFECT_MAX_KM) / 70_000) * 0.4;
  }

  if (km != null && year != null) {
    const age = Math.max(1, new Date().getFullYear() - year);
    const expectedKm = age * 12_000;
    if (km < expectedKm * 0.25 && age >= 4) penalty += 1.2;
    else if (km < expectedKm * 0.4 && age >= 3) penalty += 0.6;
  }

  return penalty;
}

/** Mild penalty — multiple owners are common on used imports and should not dominate the score. */
function ownersPenalty(ownerCount: number | null | undefined): number {
  if (ownerCount == null) return 0.1;
  if (ownerCount <= 3) return 0;
  if (ownerCount === 4) return 0.2;
  if (ownerCount === 5) return 0.38;
  return Math.min(0.38 + (ownerCount - 5) * 0.1, 0.75);
}

function labelForScore(final: number, t: (key: string) => string): Pick<VinScoreResult, "label" | "textColor" | "bgColor" | "borderColor" | "trackColor" | "accentBar" | "accentGlow" | "cornerWash"> {
  if (final >= 8) return { label: t("report_clean"), ...GREEN };
  if (final >= 6) return { label: t("report_caution"), ...AMBER };
  return { label: t("report_risk"), ...RED };
}

function finalize(raw: number, t: (key: string) => string): VinScoreResult {
  const adjusted = parseFloat((raw - SCORE_REDUCTION).toFixed(1));
  const final = Math.max(MIN_SCORE, Math.min(MAX_SCORE, adjusted));
  return { score: final.toFixed(1), ...labelForScore(final, t) };
}

/** Same tier colors as live VIN reports — for static/demo scores. */
export function scoreStylesForDisplay(score: number, t: (key: string) => string): VinScoreResult {
  const final = Math.min(MAX_SCORE, Math.max(MIN_SCORE, score));
  return { score: final.toFixed(1), ...labelForScore(final, t) };
}

/** Condition score from report data (display max 9.5). Shared by full and public VIN report pages. */
export function computeVinConditionScore(
  input: VinScoreInput | null | undefined,
  t: (key: string) => string,
): VinScoreResult | null {
  if (!input) return null;

  const km = input.odometer ?? null;
  const history = input.mileageHistory ?? [];
  const rollback = history.length >= 2 && hasMileageRollback(history);
  const clean = isCleanBase(input);

  // Best case: under 130k km, no accidents, ≤3 owners, not salvage/stolen, no rollback → displays 9.5
  if (
    km != null
    && km < PERFECT_MAX_KM
    && clean
    && !rollback
    && mileagePenalty(km, input.year ?? null) < 0.55
  ) {
    return finalize(10, t);
  }

  let score = 10;

  score -= accidentsPenalty(input);
  score -= mileagePenalty(km, input.year ?? null);
  score -= ownersPenalty(input.ownerCount);
  if (input.isSalvage === true) score -= 6;
  if (input.isStolen === true) score -= 3.5;
  if (rollback) score -= 2.5;

  // Clean 130k–250k: still capped near 9.5; above 250k penalties apply fully
  if (km != null && km >= PERFECT_MAX_KM && km < 250_000 && clean && !rollback) {
    score = Math.min(score, HIGH_KM_CLEAN_SCORE);
  }

  score -= floodPenalty(input.isFlooded, score);

  return finalize(score, t);
}

/** Map full-report lookup shape. */
export function scoreInputFromLookup(data: {
  odometer?: number | null;
  year?: number | null;
  accidents?: VinScoreAccident[] | null;
  accidentCount?: number | null;
  insuranceClaims?: VinScoreInput["insuranceClaims"];
  registryHistory?: VinScoreInput["registryHistory"];
  ownerCount?: number | null;
  isSalvage?: boolean | null;
  isStolen?: boolean | null;
  isFlooded?: boolean | null;
  mileageHistory?: VinScoreMileageEntry[] | null;
} | null | undefined): VinScoreInput | null {
  if (!data) return null;
  return {
    odometer: data.odometer,
    year: data.year,
    accidents: data.accidents,
    accidentCount: data.accidentCount,
    insuranceClaims: data.insuranceClaims,
    registryHistory: data.registryHistory,
    ownerCount: data.ownerCount,
    isSalvage: data.isSalvage,
    isStolen: data.isStolen,
    isFlooded: data.isFlooded,
    mileageHistory: data.mileageHistory,
  };
}

/** Map public-report shape (salvage/stolen field names differ). */
export function scoreInputFromPublic(data: {
  odometer?: number | null;
  year?: number | null;
  accidents?: VinScoreAccident[] | null;
  accidentCount?: number | null;
  insuranceClaims?: VinScoreInput["insuranceClaims"];
  registryHistory?: VinScoreInput["registryHistory"];
  ownerCount?: number | null;
  salvage?: boolean | null;
  stolen?: boolean | null;
  flooded?: boolean | null;
  isFlooded?: boolean | null;
  mileageHistory?: VinScoreMileageEntry[] | null;
} | null | undefined): VinScoreInput | null {
  if (!data) return null;
  return {
    odometer: data.odometer,
    year: data.year,
    accidents: data.accidents,
    accidentCount: data.accidentCount,
    insuranceClaims: data.insuranceClaims,
    registryHistory: data.registryHistory,
    ownerCount: data.ownerCount,
    isSalvage: data.salvage,
    isStolen: data.stolen,
    isFlooded: data.isFlooded === true || data.flooded === true,
    mileageHistory: data.mileageHistory,
  };
}
