import { describe, expect, it } from "vitest";
import { calculateFloorAreaExclusion } from "../floorAreaExclusion";

describe("calculateFloorAreaExclusion", () => {
  it("全て0の場合、有効床面積 = 総床面積", () => {
    const result = calculateFloorAreaExclusion({
      totalFloorArea: 300,
      commonCorridorArea: 0,
      balconyArea: 0,
      entranceHallArea: 0,
      parkingArea: 0,
    });
    expect(result.effectiveFloorArea).toBe(300);
    expect(result.totalExcluded).toBe(0);
  });

  it("共用廊下: 総床面積の1/3を超えた分は算入", () => {
    // 総床面積300㎡、共用廊下150㎡ → 上限100㎡のみ不算入
    const result = calculateFloorAreaExclusion({
      totalFloorArea: 300,
      commonCorridorArea: 150,
      balconyArea: 0,
      entranceHallArea: 0,
      parkingArea: 0,
    });
    expect(result.excludedCommonArea).toBe(100);
    expect(result.effectiveFloorArea).toBe(200);
  });

  it("共用廊下: 1/3以内なら全額不算入", () => {
    // 総床面積300㎡、共用廊下60㎡（<100㎡）
    const result = calculateFloorAreaExclusion({
      totalFloorArea: 300,
      commonCorridorArea: 60,
      balconyArea: 0,
      entranceHallArea: 0,
      parkingArea: 0,
    });
    expect(result.excludedCommonArea).toBe(60);
  });

  it("バルコニー: 1/2が不算入", () => {
    const result = calculateFloorAreaExclusion({
      totalFloorArea: 300,
      commonCorridorArea: 0,
      balconyArea: 40,
      entranceHallArea: 0,
      parkingArea: 0,
    });
    expect(result.excludedBalconyArea).toBe(20);
  });

  it("エントランス: 全額不算入", () => {
    const result = calculateFloorAreaExclusion({
      totalFloorArea: 300,
      commonCorridorArea: 0,
      balconyArea: 0,
      entranceHallArea: 15,
      parkingArea: 0,
    });
    expect(result.excludedEntranceArea).toBe(15);
  });

  it("駐車場: 総床面積の1/5を超えた分は算入", () => {
    // 総床面積300㎡、駐車場100㎡ → 上限60㎡のみ不算入
    const result = calculateFloorAreaExclusion({
      totalFloorArea: 300,
      commonCorridorArea: 0,
      balconyArea: 0,
      entranceHallArea: 0,
      parkingArea: 100,
    });
    expect(result.excludedParkingArea).toBe(60);
    expect(result.effectiveFloorArea).toBe(240);
  });

  it("駐車場: 1/5以内なら全額不算入", () => {
    const result = calculateFloorAreaExclusion({
      totalFloorArea: 300,
      commonCorridorArea: 0,
      balconyArea: 0,
      entranceHallArea: 0,
      parkingArea: 50,
    });
    expect(result.excludedParkingArea).toBe(50);
  });

  it("全項目の合算テスト", () => {
    // 総床面積300㎡
    // 共用廊下90㎡ → 90㎡不算入（上限100㎡内）
    // バルコニー20㎡ → 10㎡不算入
    // エントランス10㎡ → 10㎡不算入
    // 駐車場30㎡ → 30㎡不算入（上限60㎡内）
    // 合計不算入: 140㎡ → 有効: 160㎡
    const result = calculateFloorAreaExclusion({
      totalFloorArea: 300,
      commonCorridorArea: 90,
      balconyArea: 20,
      entranceHallArea: 10,
      parkingArea: 30,
    });
    expect(result.excludedCommonArea).toBe(90);
    expect(result.excludedBalconyArea).toBe(10);
    expect(result.excludedEntranceArea).toBe(10);
    expect(result.excludedParkingArea).toBe(30);
    expect(result.totalExcluded).toBe(140);
    expect(result.effectiveFloorArea).toBe(160);
  });

  it("有効床面積は0未満にならない", () => {
    const result = calculateFloorAreaExclusion({
      totalFloorArea: 100,
      commonCorridorArea: 33,
      balconyArea: 200,
      entranceHallArea: 100,
      parkingArea: 20,
    });
    expect(result.effectiveFloorArea).toBeGreaterThanOrEqual(0);
  });
});
