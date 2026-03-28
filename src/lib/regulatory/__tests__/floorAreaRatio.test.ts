import { describe, expect, it } from "vitest";
import { calculateFloorAreaRatio } from "../floorAreaRatio";

describe("calculateFloorAreaRatio", () => {
  it("住居系・幅員4m: 4×40=160% < 指定200%", () => {
    const result = calculateFloorAreaRatio({
      zoneType: "category1Residential",
      designatedFAR: 200,
      frontRoadWidth: 4,
    });
    expect(result.roadBasedRate).toBe(160);
    expect(result.effectiveRate).toBe(160);
    expect(result.limitingFactor).toBe("roadBased");
  });

  it("住居系・幅員6m: 6×40=240% > 指定200%", () => {
    const result = calculateFloorAreaRatio({
      zoneType: "category1LowRise",
      designatedFAR: 200,
      frontRoadWidth: 6,
    });
    expect(result.roadBasedRate).toBe(240);
    expect(result.effectiveRate).toBe(200);
    expect(result.limitingFactor).toBe("designated");
  });

  it("商業系・幅員4m: 4×60=240%", () => {
    const result = calculateFloorAreaRatio({
      zoneType: "commercial",
      designatedFAR: 400,
      frontRoadWidth: 4,
    });
    expect(result.roadBasedRate).toBe(240);
    expect(result.effectiveRate).toBe(240);
    expect(result.limitingFactor).toBe("roadBased");
  });

  it("前面道路12m以上: 道路幅員制限を受けない", () => {
    const result = calculateFloorAreaRatio({
      zoneType: "category1Residential",
      designatedFAR: 200,
      frontRoadWidth: 12,
    });
    expect(result.roadBasedRate).toBe(200);
    expect(result.effectiveRate).toBe(200);
    expect(result.limitingFactor).toBe("designated");
  });

  it("工業地域は6/10係数を使用", () => {
    const result = calculateFloorAreaRatio({
      zoneType: "industrial",
      designatedFAR: 300,
      frontRoadWidth: 4,
    });
    expect(result.roadBasedRate).toBe(240);
    expect(result.effectiveRate).toBe(240);
    expect(result.limitingFactor).toBe("roadBased");
  });

  it("準住居地域は住居系として4/10を使用", () => {
    const result = calculateFloorAreaRatio({
      zoneType: "quasiResidential",
      designatedFAR: 300,
      frontRoadWidth: 5,
    });
    expect(result.roadBasedRate).toBe(200);
    expect(result.effectiveRate).toBe(200);
    expect(result.limitingFactor).toBe("roadBased");
  });

  it("designatedRateが結果に含まれる", () => {
    const result = calculateFloorAreaRatio({
      zoneType: "category1MidHighRise",
      designatedFAR: 300,
      frontRoadWidth: 8,
    });
    expect(result.designatedRate).toBe(300);
  });
});
