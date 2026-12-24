import { describe, expect, it } from "vitest";
import { buildMileageChartLayout } from "./vin-mileage-chart";

describe("buildMileageChartLayout", () => {
  it("returns null for a single reading", () => {
    expect(buildMileageChartLayout([{ km: 117319, date: "2025-02-01" }])).toBeNull();
  });

  it("marks the largest rollback and keeps oldest-to-newest order", () => {
    const layout = buildMileageChartLayout([
      { km: 41883, date: "2020-06-01", label: "Jun 2020" },
      { km: 131640, date: "2023-06-01", label: "Jun 2023" },
      { km: 94830, date: "2023-10-01", label: "Oct 2023" },
      { km: 117319, date: "2025-02-01", label: "Feb 2025" },
    ]);
    expect(layout).not.toBeNull();
    expect(layout!.points).toHaveLength(4);
    expect(layout!.points[0]!.x).toBeLessThan(layout!.points[3]!.x);
    expect(layout!.dropKm).toBe(36810);
    expect(layout!.dropFrom?.km).toBe(131640);
    expect(layout!.dropTo?.km).toBe(94830);
    expect(layout!.lineD.startsWith("M")).toBe(true);
    expect(layout!.areaD.endsWith("Z")).toBe(true);
    expect(layout!.axis[0]).toBe("2020");
    expect(layout!.axis[3]).toBe("2025");
    expect(layout!.latestKm).toBe(117319);
    expect(layout!.yTicks[0]!.km).toBe(131640);
  });
});
