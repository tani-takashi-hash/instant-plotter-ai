export const PREFECTURES = [
  "北海道",
  "青森県",
  "岩手県",
  "宮城県",
  "秋田県",
  "山形県",
  "福島県",
  "茨城県",
  "栃木県",
  "群馬県",
  "埼玉県",
  "千葉県",
  "東京都",
  "神奈川県",
  "新潟県",
  "富山県",
  "石川県",
  "福井県",
  "山梨県",
  "長野県",
  "岐阜県",
  "静岡県",
  "愛知県",
  "三重県",
  "滋賀県",
  "京都府",
  "大阪府",
  "兵庫県",
  "奈良県",
  "和歌山県",
  "鳥取県",
  "島根県",
  "岡山県",
  "広島県",
  "山口県",
  "徳島県",
  "香川県",
  "愛媛県",
  "高知県",
  "福岡県",
  "佐賀県",
  "長崎県",
  "熊本県",
  "大分県",
  "宮崎県",
  "鹿児島県",
  "沖縄県",
] as const;

export type Prefecture = (typeof PREFECTURES)[number];

export const ZONING_TYPES = {
  first_low_rise: "第一種低層住居専用地域",
  second_low_rise: "第二種低層住居専用地域",
  first_mid_high_rise: "第一種中高層住居専用地域",
  second_mid_high_rise: "第二種中高層住居専用地域",
  first_residential: "第一種住居地域",
  second_residential: "第二種住居地域",
  quasi_residential: "準住居地域",
  neighborhood_commercial: "近隣商業地域",
  commercial: "商業地域",
  quasi_industrial: "準工業地域",
  industrial: "工業地域",
  exclusive_industrial: "工業専用地域",
} as const;

export type ZoningType = keyof typeof ZONING_TYPES;

export const FLOOR_PLAN_TYPE_INFO = {
  "1R": { label: "1R", areaMin: 18, areaMax: 25, avgArea: 22 },
  "1K": { label: "1K", areaMin: 25, areaMax: 30, avgArea: 27 },
  "1DK": { label: "1DK", areaMin: 30, areaMax: 40, avgArea: 35 },
  "1LDK": { label: "1LDK", areaMin: 40, areaMax: 55, avgArea: 47 },
  "2DK": { label: "2DK", areaMin: 45, areaMax: 55, avgArea: 50 },
  "2LDK": { label: "2LDK", areaMin: 55, areaMax: 75, avgArea: 65 },
} as const;

export type FloorPlanType = keyof typeof FLOOR_PLAN_TYPE_INFO;

export const STRUCTURE_TYPE_INFO = {
  wood: { label: "木造", costPerSqm: 25 },
  steel: { label: "S造（軽量鉄骨）", costPerSqm: 35 },
  rc: { label: "RC造（鉄筋コンクリート）", costPerSqm: 45 },
  auto: { label: "自動選択", costPerSqm: 30 },
} as const;

export type StructureType = keyof typeof STRUCTURE_TYPE_INFO;

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface ZoningFetchResult {
  zoningType: ZoningType | null;
  buildingCoverageRatio: number | null;
  floorAreaRatio: number | null;
  parkingObligationRate: number | null;
  minUnitArea: number | null;
  greenRatio: number | null;
  source: "gemini" | "static" | "manual";
}

export interface LandInput {
  prefecture: Prefecture;
  city: string;
  streetAddress: string;
  landArea: number;
  frontageWidth: number | null;
  isCornerLot: boolean;
  surveyFile: File | null;
  polygon?: GeoPoint[];
}

export interface RegulatoryInput {
  zoningType: ZoningType;
  roadWidth: number;
  floorPlanType: FloorPlanType;
  parkingObligationRate: number;
  parkingAreaPerUnit: number;
  structureType: StructureType;
}

export interface SimulationInput {
  land: Omit<LandInput, "surveyFile">;
  regulatory: RegulatoryInput;
}

export interface Deduction {
  label: string;
  area: number;
  units: number;
}

export interface VolumeResult {
  maxFloorAreaRatio: number;
  maxBuildingCoverageRatio: number;
  maxTotalFloorArea: number;
  maxBuildingArea: number;
  maxUnits: number;
  effectiveFloorArea: number;
  effectiveUnits: number;
  floors: number;
  deductions: Deduction[];
}

export interface ConstructionCost {
  structureType: Exclude<StructureType, "auto">;
  label: string;
  totalCostManYen: number;
  costPerSqm: number;
  grossYield: number;
  netYield: number;
}

export interface RevenueResult {
  monthlyRentPerUnit: number;
  monthlyRevenue: number;
  annualRevenue: number;
  constructionCosts: ConstructionCost[];
}

export interface FloorUnit {
  id: string;
  col: number;
  row: number;
  colSpan: number;
  rowSpan: number;
  type: FloorPlanType;
  area: number;
}

export interface FloorPlan {
  floor: number;
  units: FloorUnit[];
  gridCols: number;
  gridRows: number;
  totalArea: number;
}

export interface SimulationResult {
  volume: VolumeResult;
  revenue: RevenueResult;
  floorPlans: FloorPlan[];
}
