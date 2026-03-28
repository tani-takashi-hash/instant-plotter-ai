/**
 * 建築シミュレーションに関する型定義
 * ※本シミュレーションは概算であり、実際の建築には設計士の確認が必要です
 */

/** 用途地域 */
export type ZoningType =
  | "category1LowRise" // 第一種低層住居専用地域
  | "category2LowRise" // 第二種低層住居専用地域
  | "category1MidRise" // 第一種中高層住居専用地域
  | "category2MidRise" // 第二種中高層住居専用地域
  | "category1Residential" // 第一種住居地域
  | "category2Residential" // 第二種住居地域
  | "quasiResidential" // 準住居地域
  | "nearbyCommercial" // 近隣商業地域
  | "commercial" // 商業地域
  | "quasiIndustrial" // 準工業地域
  | "industrial" // 工業地域
  | "exclusiveIndustrial" // 工業専用地域

/** 間取りタイプ */
export type RoomType = "1K" | "1DK" | "1LDK" | "2K" | "2DK" | "2LDK" | "3LDK"

/** 土地入力パラメータ */
export interface LandInput {
  /** 土地面積 (m²) */
  landArea: number
  /** 前面道路幅員 (m) */
  roadWidth: number
  /** 用途地域 */
  zoningType: ZoningType
  /** 指定建蔽率 (%) 例: 60 */
  designatedCoverageRatio: number
  /** 指定容積率 (%) 例: 200 */
  designatedFloorAreaRatio: number
  /** 希望間取りタイプ */
  preferredRoomType: RoomType
  /** 希望最大階数 (1〜10) */
  preferredMaxFloors: number
  /** 外壁後退距離 (m) ※安全側: 1.0m仮定 */
  setbackDistance: number
}

/** 各階の床面積情報 */
export interface FloorPlan {
  floor: number
  floorArea: number
  roomCount: number
}

/** シミュレーション結果 */
export interface SimulationResult {
  /** 建築面積 (m²) */
  buildingArea: number
  /** 延床面積 (m²) */
  totalFloorArea: number
  /** 最大建蔽率 (%) */
  effectiveCoverageRatio: number
  /** 最大容積率 (%) */
  effectiveFloorAreaRatio: number
  /** 階数 */
  floors: number
  /** 総戸数 */
  totalRooms: number
  /** 各階プラン */
  floorPlans: FloorPlan[]
  /** 道路斜線制限による最高高さ (m) */
  maxHeightByRoadSetback: number
  /** 概算建物高さ (m) */
  estimatedHeight: number
  /** 免責メッセージ */
  disclaimer: string
}

/** 間取りタイプごとの基準専有面積 (m²) */
export const ROOM_AREA_MAP: Record<RoomType, number> = {
  "1K": 25,
  "1DK": 30,
  "1LDK": 40,
  "2K": 35,
  "2DK": 45,
  "2LDK": 55,
  "3LDK": 70,
}

/** 階高の仮定値 (m/階) — 安全側として3.0mを使用 */
export const FLOOR_HEIGHT_M = 3.0

/** 共用部・廊下等の係数（専有面積に対する割増）— 安全側: 1.25倍 */
export const COMMON_AREA_FACTOR = 1.25
