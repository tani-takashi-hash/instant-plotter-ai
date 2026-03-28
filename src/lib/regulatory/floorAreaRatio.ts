import type {
  FloorAreaRatioInput,
  FloorAreaRatioResult,
  ZoneType,
} from "@/types/regulatory";

/**
 * 道路幅員制限の乗数（法52条2項）
 * 住居系地域: 4/10、その他: 6/10
 * 【安全側の仮定】準住居地域は住居系として4/10を適用
 */
const getRoadWidthMultiplier = (zone: ZoneType): number => {
  const residentialZones: ZoneType[] = [
    "category1LowRise",
    "category2LowRise",
    "category1MidHighRise",
    "category2MidHighRise",
    "category1Residential",
    "category2Residential",
    "quasiResidential",
  ];
  return residentialZones.includes(zone) ? 40 : 60; // %換算（m × 係数 = %）
};

/**
 * 容積率を計算する
 *
 * 前面道路幅員が12m未満の場合、幅員×乗数と指定容積率の小さい方を適用（法52条2項）
 *
 * @param input - 容積率計算の入力値
 * @returns 容積率計算の結果
 */
export const calculateFloorAreaRatio = (
  input: FloorAreaRatioInput,
): FloorAreaRatioResult => {
  const multiplier = getRoadWidthMultiplier(input.zoneType);

  // 道路幅員による容積率（%）= 道路幅員(m) × 乗数(%)
  // 前面道路が12m以上なら道路幅員制限は適用されない（指定容積率のみ）
  const roadBasedRate =
    input.frontRoadWidth < 12
      ? input.frontRoadWidth * multiplier
      : input.designatedFAR;

  const effectiveRate = Math.min(input.designatedFAR, roadBasedRate);
  const limitingFactor: "designated" | "roadBased" =
    input.designatedFAR <= roadBasedRate ? "designated" : "roadBased";

  return {
    designatedRate: input.designatedFAR,
    roadBasedRate,
    effectiveRate,
    limitingFactor,
  };
};
