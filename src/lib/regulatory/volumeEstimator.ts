import type {
  RegulatoryResult,
  StructureType,
  VolumeEstimatorInput,
} from "@/types/regulatory";
import { calculateBuildingCoverage } from "./buildingCoverage";
import { calculateFloorAreaExclusion } from "./floorAreaExclusion";
import { calculateFloorAreaRatio } from "./floorAreaRatio";
import { calculateLocalRegulations } from "./localRegulations";
import { calculateSetbackLine } from "./setbackLine";

/**
 * 構造種別ごとの標準パラメータ
 * floorHeight: 標準階高（m）
 * typicalUnitSize: 標準住戸面積（㎡）
 * commonAreaRatio: 共用部割合（%）: 総床面積に対する共用廊下・階段等の比率
 * balconyRatio: バルコニー割合（%）: 専有床面積に対する比率
 */
interface StructureParams {
  floorHeight: number;
  typicalUnitSize: number;
  commonAreaRatio: number;
  balconyRatio: number;
}

const STRUCTURE_PARAMS: Record<StructureType, StructureParams> = {
  wood: {
    floorHeight: 2.8,
    typicalUnitSize: 25,
    commonAreaRatio: 15,
    balconyRatio: 10,
  },
  lightSteel: {
    floorHeight: 2.8,
    typicalUnitSize: 25,
    commonAreaRatio: 15,
    balconyRatio: 10,
  },
  rc: {
    floorHeight: 2.9,
    typicalUnitSize: 30,
    commonAreaRatio: 20,
    balconyRatio: 12,
  },
  src: {
    floorHeight: 3.0,
    typicalUnitSize: 35,
    commonAreaRatio: 20,
    balconyRatio: 12,
  },
};

const DISCLAIMER =
  "本結果は概算値であり、実際の建築可能ボリュームは敷地形状・隣接環境・行政指導・詳細な法規確認により大きく異なります。" +
  "必ず設計士・建築士にご確認ください。本シミュレーション結果を根拠とした損害について当社は一切の責任を負いません。";

/**
 * 全法規制を統合してボリューム推定値を算出する
 *
 * 計算フロー：
 * 1. 建蔽率 → 最大建築面積
 * 2. 容積率 → 最大延べ床面積
 * 3. 斜線制限 → 最大高さ → 最大階数
 * 4. 最大階数と最大延べ床面積から実際の延べ床面積を決定
 * 5. 共用部・駐車場等を加味して容積率算入床面積を算出
 * 6. 住戸数 = 容積率算入床面積 ÷ 標準住戸面積
 *
 * @param input - 統合計算の入力値
 * @returns 法規制計算の統合結果
 */
export const estimateVolume = (input: VolumeEstimatorInput): RegulatoryResult => {
  const params = STRUCTURE_PARAMS[input.structureType];

  // 1. 建蔽率計算
  const buildingCoverage = calculateBuildingCoverage({
    zoneType: input.zoneType,
    designatedBCR: input.designatedBCR,
    isCornerLot: input.isCornerLot,
    fireZone: input.fireZone,
    isFireproofBuilding: input.isFireproofBuilding,
  });

  // 最大建築面積（㎡）
  const effectiveBCR = buildingCoverage.isUnlimited
    ? 100
    : buildingCoverage.reliefRate;
  const maxBuildingFootprint = (input.siteArea * effectiveBCR) / 100;

  // 2. 容積率計算
  const floorAreaRatio = calculateFloorAreaRatio({
    zoneType: input.zoneType,
    designatedFAR: input.designatedFAR,
    frontRoadWidth: input.frontRoadWidth,
  });

  // 最大延べ床面積（容積率算入ベース、㎡）
  const maxFloorAreaByFAR = (input.siteArea * floorAreaRatio.effectiveRate) / 100;

  // 3. 斜線制限計算（道路境界からの距離は建築面積の奥行きを考慮）
  // 【安全側の仮定】建物の奥行きは敷地面積÷前面幅員の概算値を使用
  const estimatedBuildingDepth = maxBuildingFootprint / Math.max(input.frontRoadWidth, 1);
  const setbackLine = calculateSetbackLine({
    zoneType: input.zoneType,
    frontRoadWidth: input.frontRoadWidth,
    distanceFromRoadBoundary: estimatedBuildingDepth / 2,
    distanceFromNorthBoundary: input.distanceFromNorthBoundary,
    distanceFromAdjacentBoundary: input.distanceFromAdjacentBoundary,
  });

  // 斜線制限から算出される最大階数
  const maxFloorsBySetback = Math.floor(
    setbackLine.limitingHeight / params.floorHeight,
  );
  const estimatedFloors = Math.max(1, maxFloorsBySetback);

  // 4. 斜線制限考慮後の最大延べ床面積
  const maxFloorAreaBySetback = maxBuildingFootprint * estimatedFloors;
  const maxTotalFloorArea = Math.min(maxFloorAreaByFAR, maxFloorAreaBySetback);

  // 5. 共用部・バルコニー・駐車場の面積を概算して不算入を計算
  const commonCorridorArea = (maxTotalFloorArea * params.commonAreaRatio) / 100;
  const balconyArea = (maxTotalFloorArea * params.balconyRatio) / 100;
  // エントランスは標準的に各階床面積の2%程度
  const entranceHallArea = maxBuildingFootprint * 0.02;
  // 駐車場は建築面積の15%程度（地上駐車場がある場合の概算）
  const parkingArea = maxBuildingFootprint * 0.15;

  const floorAreaExclusion = calculateFloorAreaExclusion({
    totalFloorArea: maxTotalFloorArea,
    commonCorridorArea,
    balconyArea,
    entranceHallArea,
    parkingArea,
  });

  // 6. 住戸数推定
  // 容積率算入床面積から共用部を除いた専有面積を住戸面積で割る
  const netResidentialArea =
    floorAreaExclusion.effectiveFloorArea - commonCorridorArea;
  const estimatedUnits = Math.max(
    1,
    Math.floor(Math.max(0, netResidentialArea) / params.typicalUnitSize),
  );

  // 7. 地方条例
  const localRegulation = calculateLocalRegulations({
    city: input.city,
    totalFloorArea: maxTotalFloorArea,
    unitCount: estimatedUnits,
    siteArea: input.siteArea,
    userOverrides: input.userOverrides,
  });

  return {
    buildingCoverage,
    floorAreaRatio,
    setbackLine,
    floorAreaExclusion,
    localRegulation,
    maxBuildingFootprint,
    maxTotalFloorArea,
    estimatedFloors,
    estimatedUnits,
    disclaimer: DISCLAIMER,
  };
};
