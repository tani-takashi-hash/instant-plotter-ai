import { describe, expect, it } from "vitest";
import { calculateSetbackLine } from "../setbackLine";

describe("calculateSetbackLine", () => {
  describe("道路斜線", () => {
    it("住居系: 勾配1.25を使用", () => {
      // (幅員4/2 + 境界距離5) × 1.25 = (2+5)×1.25 = 8.75m
      const result = calculateSetbackLine({
        zoneType: "category1Residential",
        frontRoadWidth: 4,
        distanceFromRoadBoundary: 5,
        distanceFromNorthBoundary: 10,
        distanceFromAdjacentBoundary: 1,
      });
      expect(result.roadSetbackHeight).toBeCloseTo(8.75);
    });

    it("商業系: 勾配1.5を使用", () => {
      // (6/2 + 5) × 1.5 = 8 × 1.5 = 12m
      const result = calculateSetbackLine({
        zoneType: "commercial",
        frontRoadWidth: 6,
        distanceFromRoadBoundary: 5,
        distanceFromNorthBoundary: 10,
        distanceFromAdjacentBoundary: 1,
      });
      expect(result.roadSetbackHeight).toBeCloseTo(12);
    });
  });

  describe("北側斜線", () => {
    it("第一種低層: 基点5m + 距離×1.25", () => {
      // 5 + 2 × 1.25 = 7.5m
      const result = calculateSetbackLine({
        zoneType: "category1LowRise",
        frontRoadWidth: 4,
        distanceFromRoadBoundary: 100,
        distanceFromNorthBoundary: 2,
        distanceFromAdjacentBoundary: 100,
      });
      expect(result.northSetbackHeight).toBeCloseTo(7.5);
    });

    it("第一種中高層: 基点10m + 距離×1.25", () => {
      // 10 + 3 × 1.25 = 13.75m
      const result = calculateSetbackLine({
        zoneType: "category1MidHighRise",
        frontRoadWidth: 4,
        distanceFromRoadBoundary: 100,
        distanceFromNorthBoundary: 3,
        distanceFromAdjacentBoundary: 100,
      });
      expect(result.northSetbackHeight).toBeCloseTo(13.75);
    });

    it("商業地域: 北側斜線なし（null）", () => {
      const result = calculateSetbackLine({
        zoneType: "commercial",
        frontRoadWidth: 6,
        distanceFromRoadBoundary: 100,
        distanceFromNorthBoundary: 3,
        distanceFromAdjacentBoundary: 100,
      });
      expect(result.northSetbackHeight).toBeNull();
    });

    it("準住居地域: 北側斜線なし（null）", () => {
      const result = calculateSetbackLine({
        zoneType: "quasiResidential",
        frontRoadWidth: 4,
        distanceFromRoadBoundary: 5,
        distanceFromNorthBoundary: 5,
        distanceFromAdjacentBoundary: 2,
      });
      expect(result.northSetbackHeight).toBeNull();
    });
  });

  describe("隣地斜線", () => {
    it("住居系: 20m基点 + 距離×1.25", () => {
      // 20 + 1 × 1.25 = 21.25m
      const result = calculateSetbackLine({
        zoneType: "category1Residential",
        frontRoadWidth: 4,
        distanceFromRoadBoundary: 100,
        distanceFromNorthBoundary: 100,
        distanceFromAdjacentBoundary: 1,
      });
      expect(result.adjacentSetbackHeight).toBeCloseTo(21.25);
    });

    it("商業系: 31m基点 + 距離×2.5", () => {
      // 31 + 2 × 2.5 = 36m
      const result = calculateSetbackLine({
        zoneType: "commercial",
        frontRoadWidth: 6,
        distanceFromRoadBoundary: 100,
        distanceFromNorthBoundary: 100,
        distanceFromAdjacentBoundary: 2,
      });
      expect(result.adjacentSetbackHeight).toBeCloseTo(36);
    });
  });

  describe("limitingHeight・limitingFactor", () => {
    it("北側斜線が最も厳しい場合", () => {
      // 第一種低層・道路境界100m（道路斜線は非常に高い）・北側2m→7.5m・隣地100m
      const result = calculateSetbackLine({
        zoneType: "category1LowRise",
        frontRoadWidth: 4,
        distanceFromRoadBoundary: 100,
        distanceFromNorthBoundary: 2,
        distanceFromAdjacentBoundary: 100,
      });
      expect(result.limitingFactor).toBe("north");
      expect(result.limitingHeight).toBeCloseTo(7.5);
    });

    it("道路斜線が最も厳しい場合", () => {
      // 住居系・道路幅4m・境界0m → (2+0)×1.25=2.5m 、北側距離100m、隣地100m
      const result = calculateSetbackLine({
        zoneType: "category1Residential",
        frontRoadWidth: 4,
        distanceFromRoadBoundary: 0,
        distanceFromNorthBoundary: 100,
        distanceFromAdjacentBoundary: 100,
      });
      expect(result.limitingFactor).toBe("road");
      expect(result.limitingHeight).toBeCloseTo(2.5);
    });
  });
});
