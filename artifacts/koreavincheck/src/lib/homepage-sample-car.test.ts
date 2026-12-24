import { describe, expect, it } from "vitest";
import {
  HOMEPAGE_SAMPLE_CARS,
  makeHomepageReportNo,
  pickHomepageSampleCar,
} from "./homepage-sample-car";

describe("homepage sample cars", () => {
  it("keeps every sample VIN at 17 characters", () => {
    for (const car of HOMEPAGE_SAMPLE_CARS) {
      expect(car.vin).toHaveLength(17);
    }
  });

  it("does not repeat the previous car when another is available", () => {
    const next = pickHomepageSampleCar("audi-a6", () => 0);
    expect(next.id).not.toBe("audi-a6");
  });

  it("builds a KVC report number", () => {
    expect(makeHomepageReportNo(new Date("2026-12-24T10:00:00Z"), () => 0)).toBe("KVC-261224-1000");
  });
});
