import { describe, expect, it } from "vitest";
import { normalizeCatalogPrice } from "@workspace/db/schema";
import {
  LOYALTY_FLOOR,
  buildLoyaltySnapshot,
  computeLoyaltyProgressFromPayments,
  loyaltyLevel,
  loyaltyLevelLabel,
  loyaltyTimeline,
  nextLoyaltyPrice,
} from "./loyaltyPricing.js";

describe("loyalty ladder", () => {
  it("drops a dollar from the $13.99 sale, then holds at the floor", () => {
    expect(nextLoyaltyPrice(13.99, 0)).toBe(13.99);
    expect(nextLoyaltyPrice(13.99, 1)).toBe(12.99);
    expect(nextLoyaltyPrice(13.99, 2)).toBe(11.99);
    expect(nextLoyaltyPrice(13.99, 9)).toBe(LOYALTY_FLOOR);
    expect(nextLoyaltyPrice(13.99, 100)).toBe(LOYALTY_FLOOR);
  });

  it("does not snap loyalty prices through normalizeCatalogPrice sale legacy", () => {
    const price = nextLoyaltyPrice(13.99, 1);
    expect(price).toBe(12.99);
    expect(normalizeCatalogPrice(price, "sale")).toBe(12.99);
    expect(normalizeCatalogPrice(11.99, "sale")).toBe(11.99);
    expect(normalizeCatalogPrice(10.99, "sale")).toBe(10.99);
    expect(normalizeCatalogPrice(15.99, "sale")).toBe(13.99);
  });

  it("maps levels 0–2 (Max), Level 0 = first purchase price", () => {
    expect(loyaltyLevel(0)).toBe(0);
    expect(loyaltyLevel(1)).toBe(1);
    expect(loyaltyLevel(2)).toBe(2);
    expect(loyaltyLevel(9)).toBe(2);
    expect(loyaltyLevelLabel(0)).toBe("Level 1");
    expect(loyaltyLevelLabel(1)).toBe("Level 2");
    expect(loyaltyLevelLabel(2)).toBe("Level 3 · Max");
  });

  it("builds a three-step timeline", () => {
    const steps = loyaltyTimeline(13.99, 1);
    expect(steps).toHaveLength(3);
    expect(steps[0]).toMatchObject({ level: 0, price: 13.99, status: "done" });
    expect(steps[1]).toMatchObject({ level: 1, price: 12.99, status: "current" });
    expect(steps[2]).toMatchObject({ level: 2, price: 11.99, status: "upcoming" });
  });

  it("marks floor as current once the dollar steps reach $10.99", () => {
    const snap = buildLoyaltySnapshot(12, 13.99, "USD");
    expect(snap.nextPrice).toBe(10.99);
    expect(snap.atFloor).toBe(true);
    expect(snap.level).toBe(2);
    expect(snap.currency).toBe("USD");
    expect(snap.timeline[2]?.status).toBe("current");
    expect(snap.timeline.filter((s) => s.status === "done")).toHaveLength(2);
  });
});

describe("computeLoyaltyProgressFromPayments (option C)", () => {
  it("counts paid singles + pack credits; excludes free/redemption", () => {
    const progress = computeLoyaltyProgressFromPayments([
      { kind: "vin_report", status: "completed", amount: 15.99 },
      { kind: "vin_report", status: "completed", amount: 0 },
      { kind: "vin_report", status: "pending", amount: 15.99 },
      { kind: "credit_pack", status: "completed", credits: 3, amount: 41.97 },
      { kind: "credit_pack", status: "failed", credits: 5, amount: 64.95 },
      { kind: "credit_redemption", status: "completed", credits: 1, amount: 0 },
      { kind: "vin_report", status: "completed", amount: 14.99 },
    ]);
    expect(progress).toBe(5);
  });

  it("treats null kind as vin_report", () => {
    expect(
      computeLoyaltyProgressFromPayments([
        { kind: null, status: "completed", amount: 15.99 },
      ]),
    ).toBe(1);
  });
});
