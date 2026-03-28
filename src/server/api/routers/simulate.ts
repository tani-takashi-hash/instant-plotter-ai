import { z } from "zod"
import { publicProcedure, router, TRPCError } from "@/server/api/trpc"
import type {
  SimulationResult,
  FloorPlan,
  RoomType,
} from "@/types/land"
import {
  COMMON_AREA_FACTOR,
  FLOOR_HEIGHT_M,
  ROOM_AREA_MAP,
} from "@/types/land"
import type { RevenueEstimate } from "@/types/market"
import {
  CONSTRUCTION_COST_PER_SQM,
  DEFAULT_RENT_TABLE,
} from "@/types/market"

const zoningTypeSchema = z.enum([
  "category1LowRise",
  "category2LowRise",
  "category1MidRise",
  "category2MidRise",
  "category1Residential",
  "category2Residential",
  "quasiResidential",
  "nearbyCommercial",
  "commercial",
  "quasiIndustrial",
  "industrial",
  "exclusiveIndustrial",
])

const roomTypeSchema = z.enum([
  "1K",
  "1DK",
  "1LDK",
  "2K",
  "2DK",
  "2LDK",
  "3LDK",
])

const landInputSchema = z.object({
  landArea: z.number().min(30).max(10000),
  roadWidth: z.number().min(4).max(30),
  zoningType: zoningTypeSchema,
  designatedCoverageRatio: z.number().min(30).max(80),
  designatedFloorAreaRatio: z.number().min(50).max(1300),
  preferredRoomType: roomTypeSchema,
  preferredMaxFloors: z.number().int().min(1).max(10),
  setbackDistance: z.number().min(0).max(3).default(0.5),
})

const DISCLAIMER =
  "※本結果は概算であり、実際の建築には建築士・設計事務所による正式な確認が必要です。建築基準法の適用は個別の敷地条件により異なります。"

/**
 * 道路斜線制限による最高高さを算出（簡易計算）
 * 斜線勾配は用途地域により異なる（住居系1.25、その他1.5）
 * ※安全側として住居系はすべて1.25を採用
 */
function calcMaxHeightByRoadSetback(
  zoningType: z.infer<typeof zoningTypeSchema>,
  roadWidth: number,
  setbackDistance: number,
): number {
  const isResidential = [
    "category1LowRise",
    "category2LowRise",
    "category1MidRise",
    "category2MidRise",
    "category1Residential",
    "category2Residential",
    "quasiResidential",
  ].includes(zoningType)

  const gradient = isResidential ? 1.25 : 1.5
  return (roadWidth + setbackDistance) * gradient
}

/**
 * 有効容積率を算出（前面道路幅員による制限）
 * 住居系: 道路幅員(m) × 4/10、その他: × 6/10
 * ※安全側として採用
 */
function calcEffectiveFAR(
  zoningType: z.infer<typeof zoningTypeSchema>,
  roadWidth: number,
  designatedFAR: number,
): number {
  const isResidential = [
    "category1LowRise",
    "category2LowRise",
    "category1MidRise",
    "category2MidRise",
    "category1Residential",
    "category2Residential",
    "quasiResidential",
  ].includes(zoningType)

  const roadFAR = roadWidth * (isResidential ? 0.4 : 0.6) * 100
  return Math.min(designatedFAR, roadFAR)
}

function calculateSimulation(
  input: z.infer<typeof landInputSchema>,
): SimulationResult {
  const {
    landArea,
    roadWidth,
    zoningType,
    designatedCoverageRatio,
    designatedFloorAreaRatio,
    preferredRoomType,
    preferredMaxFloors,
    setbackDistance,
  } = input

  // 有効容積率・建蔽率
  const effectiveFAR = calcEffectiveFAR(
    zoningType,
    roadWidth,
    designatedFloorAreaRatio,
  )
  const effectiveCoverage = designatedCoverageRatio

  // 建築面積・最大延床面積
  const buildingArea = landArea * (effectiveCoverage / 100)
  const maxTotalFloorArea = landArea * (effectiveFAR / 100)

  // 道路斜線制限による最高高さ
  const maxHeight = calcMaxHeightByRoadSetback(
    zoningType,
    roadWidth,
    setbackDistance,
  )
  const maxFloorsByHeight = Math.floor(maxHeight / FLOOR_HEIGHT_M)

  // 実際の階数（希望・高さ制限の小さい方）
  const actualFloors = Math.min(preferredMaxFloors, maxFloorsByHeight)

  if (actualFloors < 1) {
    throw new TRPCError({
      code: "UNPROCESSABLE_CONTENT",
      message:
        "道路斜線制限により建築可能な階数が取れません。前面道路幅員または斜線後退を見直してください。",
    })
  }

  // 各階プラン生成
  const floorArea = Math.min(buildingArea, maxTotalFloorArea / actualFloors)
  const roomArea = ROOM_AREA_MAP[preferredRoomType as RoomType]
  const roomsPerFloor = Math.max(
    1,
    Math.floor(floorArea / (roomArea * COMMON_AREA_FACTOR)),
  )

  const floorPlans: FloorPlan[] = Array.from(
    { length: actualFloors },
    (_, i) => ({
      floor: i + 1,
      floorArea: Math.round(floorArea * 10) / 10,
      roomCount: roomsPerFloor,
    }),
  )

  const totalFloorArea = floorArea * actualFloors
  const totalRooms = roomsPerFloor * actualFloors
  const estimatedHeight = actualFloors * FLOOR_HEIGHT_M

  return {
    buildingArea: Math.round(buildingArea * 10) / 10,
    totalFloorArea: Math.round(totalFloorArea * 10) / 10,
    effectiveCoverageRatio: effectiveCoverage,
    effectiveFloorAreaRatio: Math.round(effectiveFAR * 10) / 10,
    floors: actualFloors,
    totalRooms,
    floorPlans,
    maxHeightByRoadSetback: Math.round(maxHeight * 10) / 10,
    estimatedHeight,
    disclaimer: DISCLAIMER,
  }
}

function calculateRevenue(
  totalRooms: number,
  roomType: RoomType,
  totalFloorArea: number,
): RevenueEstimate {
  const rent = DEFAULT_RENT_TABLE.suburban[roomType]
  const occupancyRate = 0.9
  const monthlyGross = rent * totalRooms
  const annualGross = monthlyGross * 12
  const annualEffective = annualGross * occupancyRate
  const constructionCost = totalFloorArea * CONSTRUCTION_COST_PER_SQM
  const grossYield =
    constructionCost > 0
      ? Math.round((annualEffective / constructionCost) * 1000) / 10
      : 0

  return {
    monthlyGrossIncome: monthlyGross,
    annualGrossIncome: annualGross,
    annualEffectiveIncome: Math.round(annualEffective),
    grossYield,
    disclaimer:
      "※収益試算は概算です。実際の収益は立地・築年・管理費等により大きく異なります。",
  }
}

export const simulateRouter = router({
  calculate: publicProcedure
    .input(landInputSchema)
    .query(({ input }) => {
      const result = calculateSimulation(input)
      const revenue = calculateRevenue(
        result.totalRooms,
        input.preferredRoomType as RoomType,
        result.totalFloorArea,
      )
      return { simulation: result, revenue }
    }),
})
