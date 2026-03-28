// 用途地域
export type ZoneType =
  | "category1LowRise" // 第一種低層住居専用地域
  | "category2LowRise" // 第二種低層住居専用地域
  | "category1MidHighRise" // 第一種中高層住居専用地域
  | "category2MidHighRise" // 第二種中高層住居専用地域
  | "category1Residential" // 第一種住居地域
  | "category2Residential" // 第二種住居地域
  | "quasiResidential" // 準住居地域
  | "nearbyCommercial" // 近隣商業地域
  | "commercial" // 商業地域
  | "quasiIndustrial" // 準工業地域
  | "industrial" // 工業地域
  | "exclusiveIndustrial"; // 工業専用地域

// 防火地域
export type FireZoneType = "fireZone" | "quasiFireZone" | "none";

// 構造種別
export type StructureType = "wood" | "lightSteel" | "rc" | "src";

// 建蔽率計算の入力
export interface BuildingCoverageInput {
  zoneType: ZoneType;
  designatedBCR: number; // 指定建蔽率（%）例: 60
  isCornerLot: boolean;
  fireZone: FireZoneType;
  isFireproofBuilding: boolean;
}

// 建蔽率計算の結果
export interface BuildingCoverageResult {
  designatedRate: number; // 指定建蔽率（%）
  reliefRate: number; // 緩和後建蔽率（%）
  isUnlimited: boolean; // 制限なし（商業地域耐火等）
  appliedRelief: string[]; // 適用された緩和の説明
}

// 容積率計算の入力
export interface FloorAreaRatioInput {
  zoneType: ZoneType;
  designatedFAR: number; // 指定容積率（%）例: 200
  frontRoadWidth: number; // 前面道路幅員（m）
}

// 容積率計算の結果
export interface FloorAreaRatioResult {
  designatedRate: number; // 指定容積率（%）
  roadBasedRate: number; // 道路幅員による容積率（%）
  effectiveRate: number; // 実際に適用される容積率（%）
  limitingFactor: "designated" | "roadBased"; // 制限要因
}

// 斜線制限の入力
export interface SetbackLineInput {
  zoneType: ZoneType;
  frontRoadWidth: number; // 前面道路幅員（m）
  distanceFromRoadBoundary: number; // 道路境界からの水平距離（m）
  distanceFromNorthBoundary: number; // 北側境界からの水平距離（m）
  distanceFromAdjacentBoundary: number; // 隣地境界からの水平距離（m）
}

// 斜線制限の結果（各境界からの最大高さ）
export interface SetbackLineResult {
  roadSetbackHeight: number; // 道路斜線による最大高さ（m）
  northSetbackHeight: number | null; // 北側斜線による最大高さ（m）。対象外はnull
  adjacentSetbackHeight: number; // 隣地斜線による最大高さ（m）
  limitingHeight: number; // 総合的な最大高さ（m）
  limitingFactor: "road" | "north" | "adjacent";
}

// 容積率不算入の入力
export interface FloorAreaExclusionInput {
  totalFloorArea: number; // 総床面積（㎡）
  commonCorridorArea: number; // 共用廊下・階段面積（㎡）
  balconyArea: number; // バルコニー面積（㎡）
  entranceHallArea: number; // エントランスホール面積（㎡）
  parkingArea: number; // 駐車場面積（㎡）
}

// 容積率不算入の結果
export interface FloorAreaExclusionResult {
  excludedCommonArea: number; // 不算入共用廊下・階段（㎡）
  excludedBalconyArea: number; // 不算入バルコニー（㎡）
  excludedEntranceArea: number; // 不算入エントランス（㎡）
  excludedParkingArea: number; // 不算入駐車場（㎡）
  totalExcluded: number; // 総不算入面積（㎡）
  effectiveFloorArea: number; // 容積率算入床面積（㎡）
}

// 地方条例の入力
export interface LocalRegulationInput {
  city: string; // 市区町村名（例: "tokyo", "osaka"）
  totalFloorArea: number; // 総床面積（㎡）
  unitCount: number; // 住戸数
  siteArea: number; // 敷地面積（㎡）
  userOverrides?: Partial<LocalRegulationOverrides>; // ユーザー入力値
}

// ユーザーがオーバーライドできる値
export interface LocalRegulationOverrides {
  requiredParkingSpaces: number;
  minimumUnitSize: number;
  requiredGreenRatio: number; // 緑化率（%）
}

// 地方条例の結果
export interface LocalRegulationResult {
  requiredParkingSpaces: number; // 必要駐車台数
  minimumUnitSize: number; // 最低住戸面積（㎡）
  requiredGreenArea: number; // 必要緑化面積（㎡）
  requiredTrashArea: number; // 必要ごみ置き場面積（㎡）
  appliedCity: string; // 適用した条例の市区町村名
  isUserOverridden: boolean; // ユーザー値が適用されているか
}

// 統合計算の入力
export interface VolumeEstimatorInput {
  siteArea: number; // 敷地面積（㎡）
  zoneType: ZoneType;
  designatedBCR: number; // 指定建蔽率（%）例: 60
  designatedFAR: number; // 指定容積率（%）例: 200
  frontRoadWidth: number; // 前面道路幅員（m）
  isCornerLot: boolean;
  fireZone: FireZoneType;
  isFireproofBuilding: boolean;
  distanceFromNorthBoundary: number; // 北側境界からの距離（m）
  distanceFromAdjacentBoundary: number; // 隣地境界からの距離（m）
  city: string; // 市区町村（条例適用）
  structureType: StructureType; // 構造種別
  userOverrides?: Partial<LocalRegulationOverrides>;
}

// 統合計算の結果
export interface RegulatoryResult {
  buildingCoverage: BuildingCoverageResult;
  floorAreaRatio: FloorAreaRatioResult;
  setbackLine: SetbackLineResult;
  floorAreaExclusion: FloorAreaExclusionResult;
  localRegulation: LocalRegulationResult;
  maxBuildingFootprint: number; // 最大建築面積（㎡）
  maxTotalFloorArea: number; // 最大総床面積（㎡）
  estimatedFloors: number; // 推定階数
  estimatedUnits: number; // 推定住戸数
  disclaimer: string; // 免責事項
}
