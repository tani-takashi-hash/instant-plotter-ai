import { describe, expect, it } from "vitest";
import type { VolumeEstimatorInput } from "@/types/regulatory";
import { estimateVolume } from "../volumeEstimator";

const baseInput: VolumeEstimatorInput = {
  siteArea: 200,
  zoneType: "category1MidHighRise",
  designatedBCR: 60,
  designatedFAR: 200,
  frontRoadWidth: 6,
  isCornerLot: false,
  fireZone: "none",
  isFireproofBuilding: false,
  distanceFromNorthBoundary: 5,
  distanceFromAdjacentBoundary: 1,
  city: "tokyo",
  structureType: "rc",
};

describe("estimateVolume", () => {
  it("結果オブジェクトの全フィールドが存在する", () => {
    const result = estimateVolume(baseInput);
    expect(result.buildingCoverage).toBeDefined();
    expect(result.floorAreaRatio).toBeDefined();
    expect(result.setbackLine).toBeDefined();
    expect(result.floorAreaExclusion).toBeDefined();
    expect(result.localRegulation).toBeDefined();
    expect(result.maxBuildingFootprint).toBeDefined();
    expect(result.maxTotalFloorArea).toBeDefined();
    expect(result.estimatedFloors).toBeDefined();
    expect(result.estimatedUnits).toBeDefined();
    expect(result.disclaimer).toBeDefined();
  });

  it("最大建築面積 = 敷地面積 × 有効建蔽率", () => {
    const result = estimateVolume(baseInput);
    // 建蔽率60%、緩和なし → 200㎡ × 60% = 120㎡
    expect(result.maxBuildingFootprint).toBeCloseTo(120);
  });

  it("角地緩和が建築面積に反映される", () => {
    const result = estimateVolume({ ...baseInput, isCornerLot: true });
    // 建蔽率70% → 200㎡ × 70% = 140㎡
    expect(result.maxBuildingFootprint).toBeCloseTo(140);
  });

  it("容積率による最大延べ床面積の上限", () => {
    // 道路幅員6m × 40 = 240%、指定200% → 実効200%
    // 最大延べ床面積 ≦ 200㎡ × 200% = 400㎡
    const result = estimateVolume(baseInput);
    expect(result.maxTotalFloorArea).toBeLessThanOrEqual(400 + 0.001);
  });

  it("推定階数は1以上", () => {
    const result = estimateVolume(baseInput);
    expect(result.estimatedFloors).toBeGreaterThanOrEqual(1);
  });

  it("推定住戸数は1以上", () => {
    const result = estimateVolume(baseInput);
    expect(result.estimatedUnits).toBeGreaterThanOrEqual(1);
  });

  it("免責事項テキストが含まれる", () => {
    const result = estimateVolume(baseInput);
    expect(result.disclaimer).toContain("概算");
    expect(result.disclaimer).toContain("設計士");
  });

  it("木造は標準住戸25㎡で計算されるため住戸数が多い", () => {
    const woodResult = estimateVolume({ ...baseInput, structureType: "wood" });
    const rcResult = estimateVolume({ ...baseInput, structureType: "rc" });
    // 木造の方が標準住戸が小さいため住戸数が多い or 同等
    expect(woodResult.estimatedUnits).toBeGreaterThanOrEqual(rcResult.estimatedUnits);
  });

  it("大きな敷地では住戸数が増える", () => {
    const smallResult = estimateVolume({ ...baseInput, siteArea: 100 });
    const largeResult = estimateVolume({ ...baseInput, siteArea: 400 });
    expect(largeResult.estimatedUnits).toBeGreaterThan(smallResult.estimatedUnits);
  });

  it("前面道路が狭いと容積率が制限される", () => {
    const narrow = estimateVolume({ ...baseInput, frontRoadWidth: 3 });
    const wide = estimateVolume({ ...baseInput, frontRoadWidth: 8 });
    expect(narrow.maxTotalFloorArea).toBeLessThanOrEqual(wide.maxTotalFloorArea);
  });

  it("ユーザーオーバーライドが地方条例に反映される", () => {
    const result = estimateVolume({
      ...baseInput,
      userOverrides: { requiredParkingSpaces: 3 },
    });
    expect(result.localRegulation.requiredParkingSpaces).toBe(3);
    expect(result.localRegulation.isUserOverridden).toBe(true);
  });

  it("商業地域・耐火建築物・防火地域は建蔽率制限なし", () => {
    const result = estimateVolume({
      ...baseInput,
      zoneType: "commercial",
      designatedBCR: 80,
      fireZone: "fireZone",
      isFireproofBuilding: true,
    });
    expect(result.buildingCoverage.isUnlimited).toBe(true);
    expect(result.maxBuildingFootprint).toBeCloseTo(200 * 1.0); // 敷地面積×100%
  });
});
