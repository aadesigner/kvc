import { describe, expect, it } from "vitest";
import {
  CREDIT_PACK_IDS,
  CREDIT_PACKS,
  creditPackAmountValue,
  getCreditPack,
  isCreditPackId,
} from "./creditPacks.js";
import { paypalAmountsMatch } from "./paypalCapture.js";

describe("creditPacks", () => {
  it("accepts pack3 and pack5 only", () => {
    expect(isCreditPackId("pack3")).toBe(true);
    expect(isCreditPackId("pack5")).toBe(true);
    expect(isCreditPackId("pack10")).toBe(false);
    expect(isCreditPackId("pack1")).toBe(false);
    expect(isCreditPackId(null)).toBe(false);
  });

  it("has expected totals and PayPal/POK amount strings", () => {
    expect(getCreditPack("pack3")).toMatchObject({ credits: 3, totalPrice: 35.97, unitPrice: 11.99, currency: "EUR" });
    expect(getCreditPack("pack5")).toMatchObject({ credits: 5, totalPrice: 49.95, unitPrice: 9.99, currency: "EUR" });

    expect(creditPackAmountValue(getCreditPack("pack3"))).toBe("35.97");
    expect(creditPackAmountValue(getCreditPack("pack5"))).toBe("49.95");
  });

  it("keeps catalog ids, record keys, and validation in sync", () => {
    expect(CREDIT_PACK_IDS).toEqual(["pack3", "pack5"]);
    expect(Object.keys(CREDIT_PACKS).sort()).toEqual([...CREDIT_PACK_IDS].sort());
    for (const id of CREDIT_PACK_IDS) {
      expect(CREDIT_PACKS[id].id).toBe(id);
      expect(CREDIT_PACKS[id].credits).toBeGreaterThan(0);
      expect(CREDIT_PACKS[id].totalPrice).toBeCloseTo(
        CREDIT_PACKS[id].unitPrice * CREDIT_PACKS[id].credits,
        2,
      );
      expect(creditPackAmountValue(CREDIT_PACKS[id])).toMatch(/^\d+\.\d{2}$/);
    }
  });

  it("matches PayPal capture amounts for every pack", () => {
    for (const id of CREDIT_PACK_IDS) {
      const pack = getCreditPack(id);
      const captured = Number(creditPackAmountValue(pack));
      expect(paypalAmountsMatch(pack.totalPrice, pack.currency, {
        amount: captured,
        currency: pack.currency,
      })).toBe(true);
    }
  });
});
