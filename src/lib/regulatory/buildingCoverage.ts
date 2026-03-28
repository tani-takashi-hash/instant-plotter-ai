import type {
  BuildingCoverageInput,
  BuildingCoverageResult,
  ZoneType,
} from "@/types/regulatory";

/**
 * 商業地域かどうか判定（建蔽率80%の指定が一般的な地域）
 */
const isCommercialZone = (zone: ZoneType): boolean =>
  zone === "commercial";

/**
 * 防火地域内で建蔽率80%かつ耐火建築物の場合、制限なし（法53条6項1号）
 * 【安全側の仮定】指定80%の商業地域のみ制限なし扱いとする
 */
const isUnlimitedCase = (input: BuildingCoverageInput): boolean =>
  input.fireZone === "fireZone" &&
  input.isFireproofBuilding &&
  isCommercialZone(input.zoneType) &&
  input.designatedBCR === 80;

/**
 * 角地緩和の適用可否（法53条3項1号）
 * 特定行政庁が指定する角地。ここでは isCornerLot フラグで管理。
 */
const applyCornerLotRelief = (input: BuildingCoverageInput): boolean =>
  input.isCornerLot;

/**
 * 防火地域内耐火建築物緩和の適用可否（法53条3項2号）
 * 準防火地域内の耐火または準耐火建築物も対象（+10%）
 */
const applyFireZoneRelief = (input: BuildingCoverageInput): boolean => {
  if (input.fireZone === "fireZone" && input.isFireproofBuilding) return true;
  if (input.fireZone === "quasiFireZone" && input.isFireproofBuilding)
    return true;
  return false;
};

/**
 * 建蔽率を計算する
 *
 * @param input - 建蔽率計算の入力値
 * @returns 建蔽率計算の結果
 */
export const calculateBuildingCoverage = (
  input: BuildingCoverageInput,
): BuildingCoverageResult => {
  const appliedRelief: string[] = [];

  // 制限なし（商業地域×防火地域×耐火建築物×80%）
  if (isUnlimitedCase(input)) {
    return {
      designatedRate: input.designatedBCR,
      reliefRate: 100,
      isUnlimited: true,
      appliedRelief: ["防火地域内耐火建築物（商業地域80%）のため建蔽率制限なし"],
    };
  }

  let relief = 0;

  if (applyCornerLotRelief(input)) {
    relief += 10;
    appliedRelief.push("角地緩和 +10%");
  }

  if (applyFireZoneRelief(input)) {
    relief += 10;
    const label =
      input.fireZone === "fireZone"
        ? "防火地域内耐火建築物緩和 +10%"
        : "準防火地域内耐火建築物緩和 +10%";
    appliedRelief.push(label);
  }

  const reliefRate = Math.min(input.designatedBCR + relief, 100);

  return {
    designatedRate: input.designatedBCR,
    reliefRate,
    isUnlimited: false,
    appliedRelief,
  };
};
