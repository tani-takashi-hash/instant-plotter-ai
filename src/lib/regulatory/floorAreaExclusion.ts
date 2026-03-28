import type {
  FloorAreaExclusionInput,
  FloorAreaExclusionResult,
} from "@/types/regulatory";

/**
 * 容積率不算入面積を計算する（法52条6項・法52条3項）
 *
 * 各不算入上限：
 * - 共用廊下・階段: 総床面積の1/3（法52条6項）
 * - バルコニー: 各バルコニー面積の1/2（法52条6項。実際は2m突出以内のみが原則だが概算として1/2を適用）
 * - エントランスホール: 全面積（住宅の用に供しない共用部として全額不算入扱い）
 *   【安全側の仮定】法令上はエントランスも共用廊下に含まれるが、本ツールでは別途入力として全額不算入とする
 * - 駐車場: 総床面積の1/5（法52条3項）
 *
 * @param input - 容積率不算入計算の入力値
 * @returns 容積率不算入計算の結果
 */
export const calculateFloorAreaExclusion = (
  input: FloorAreaExclusionInput,
): FloorAreaExclusionResult => {
  // 共用廊下・階段の不算入上限: 総床面積 × 1/3
  const commonCorridorLimit = input.totalFloorArea / 3;
  const excludedCommonArea = Math.min(
    input.commonCorridorArea,
    commonCorridorLimit,
  );

  // バルコニーの不算入上限: バルコニー面積 × 1/2
  const excludedBalconyArea = input.balconyArea / 2;

  // エントランスホール: 全面積不算入
  const excludedEntranceArea = input.entranceHallArea;

  // 駐車場の不算入上限: 総床面積 × 1/5
  const parkingLimit = input.totalFloorArea / 5;
  const excludedParkingArea = Math.min(input.parkingArea, parkingLimit);

  const totalExcluded =
    excludedCommonArea +
    excludedBalconyArea +
    excludedEntranceArea +
    excludedParkingArea;

  const effectiveFloorArea = Math.max(0, input.totalFloorArea - totalExcluded);

  return {
    excludedCommonArea,
    excludedBalconyArea,
    excludedEntranceArea,
    excludedParkingArea,
    totalExcluded,
    effectiveFloorArea,
  };
};
