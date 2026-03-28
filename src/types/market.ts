import type { RoomType } from "./land"

/** エリア区分 */
export type AreaCategory = "urban" | "suburban" | "rural"

/** 家賃推定データ */
export interface RentEstimate {
  roomType: RoomType
  monthlyRentMin: number
  monthlyRentMax: number
  monthlyRentAvg: number
  /** 想定稼働率 (%) 例: 90 */
  occupancyRate: number
}

/** 収益概算 */
export interface RevenueEstimate {
  /** 月間想定収入 (円) */
  monthlyGrossIncome: number
  /** 年間想定収入 (円) */
  annualGrossIncome: number
  /** 年間実効収入 (円) — 稼働率考慮後 */
  annualEffectiveIncome: number
  /** 粗利回り (%) */
  grossYield: number
  /** 免責メッセージ */
  disclaimer: string
}

/** 市場データ入力 */
export interface MarketDataInput {
  areaCategory: AreaCategory
  roomType: RoomType
  /** 概算建設コスト (円) — 外部入力またはデフォルト値 */
  constructionCostEstimate?: number
  totalRooms: number
}

/** エリア別・間取り別の標準家賃テーブル (円/月) — 概算値 */
export const DEFAULT_RENT_TABLE: Record<AreaCategory, Record<RoomType, number>> =
  {
    urban: {
      "1K": 80000,
      "1DK": 95000,
      "1LDK": 110000,
      "2K": 85000,
      "2DK": 100000,
      "2LDK": 130000,
      "3LDK": 160000,
    },
    suburban: {
      "1K": 55000,
      "1DK": 65000,
      "1LDK": 75000,
      "2K": 60000,
      "2DK": 70000,
      "2LDK": 90000,
      "3LDK": 110000,
    },
    rural: {
      "1K": 35000,
      "1DK": 42000,
      "1LDK": 50000,
      "2K": 38000,
      "2DK": 45000,
      "2LDK": 60000,
      "3LDK": 75000,
    },
  }

/** 概算建設単価 (円/m²) — 安全側として高めに設定 */
export const CONSTRUCTION_COST_PER_SQM = 250000
