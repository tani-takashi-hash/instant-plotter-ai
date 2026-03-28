import { describe, expect, it } from "vitest";
import { calculateBuildingCoverage } from "../buildingCoverage";

describe("calculateBuildingCoverage", () => {
  it("緩和なしの場合、指定建蔽率をそのまま返す", () => {
    const result = calculateBuildingCoverage({
      zoneType: "category1LowRise",
      designatedBCR: 50,
      isCornerLot: false,
      fireZone: "none",
      isFireproofBuilding: false,
    });
    expect(result.designatedRate).toBe(50);
    expect(result.reliefRate).toBe(50);
    expect(result.isUnlimited).toBe(false);
    expect(result.appliedRelief).toHaveLength(0);
  });

  it("角地緩和のみ: +10%", () => {
    const result = calculateBuildingCoverage({
      zoneType: "category1Residential",
      designatedBCR: 60,
      isCornerLot: true,
      fireZone: "none",
      isFireproofBuilding: false,
    });
    expect(result.reliefRate).toBe(70);
    expect(result.appliedRelief).toHaveLength(1);
    expect(result.appliedRelief[0]).toContain("角地");
  });

  it("防火地域耐火建築物緩和のみ: +10%", () => {
    const result = calculateBuildingCoverage({
      zoneType: "category1Residential",
      designatedBCR: 60,
      isCornerLot: false,
      fireZone: "fireZone",
      isFireproofBuilding: true,
    });
    expect(result.reliefRate).toBe(70);
    expect(result.appliedRelief).toHaveLength(1);
    expect(result.appliedRelief[0]).toContain("防火地域");
  });

  it("角地 + 防火地域: +20%", () => {
    const result = calculateBuildingCoverage({
      zoneType: "category1Residential",
      designatedBCR: 60,
      isCornerLot: true,
      fireZone: "fireZone",
      isFireproofBuilding: true,
    });
    expect(result.reliefRate).toBe(80);
    expect(result.appliedRelief).toHaveLength(2);
  });

  it("商業地域80%・防火地域・耐火建築物: 制限なし", () => {
    const result = calculateBuildingCoverage({
      zoneType: "commercial",
      designatedBCR: 80,
      isCornerLot: false,
      fireZone: "fireZone",
      isFireproofBuilding: true,
    });
    expect(result.isUnlimited).toBe(true);
    expect(result.reliefRate).toBe(100);
  });

  it("商業地域60%・防火地域・耐火建築物: 制限なし扱いにならない", () => {
    const result = calculateBuildingCoverage({
      zoneType: "commercial",
      designatedBCR: 60,
      isCornerLot: false,
      fireZone: "fireZone",
      isFireproofBuilding: true,
    });
    expect(result.isUnlimited).toBe(false);
    expect(result.reliefRate).toBe(70);
  });

  it("緩和後100%を超えない", () => {
    const result = calculateBuildingCoverage({
      zoneType: "category1Residential",
      designatedBCR: 90,
      isCornerLot: true,
      fireZone: "fireZone",
      isFireproofBuilding: true,
    });
    expect(result.reliefRate).toBe(100);
  });

  it("準防火地域内耐火建築物: +10%", () => {
    const result = calculateBuildingCoverage({
      zoneType: "category1MidHighRise",
      designatedBCR: 60,
      isCornerLot: false,
      fireZone: "quasiFireZone",
      isFireproofBuilding: true,
    });
    expect(result.reliefRate).toBe(70);
  });
});
