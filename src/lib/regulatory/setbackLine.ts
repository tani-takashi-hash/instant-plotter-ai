import type {
  SetbackLineInput,
  SetbackLineResult,
  ZoneType,
} from "@/types/regulatory";

/**
 * 道路斜線の勾配係数（法56条1項1号、別表第三）
 * 住居系: 1.25、商業系・工業系: 1.5
 */
const getRoadSlopeRatio = (zone: ZoneType): number => {
  const slope125Zones: ZoneType[] = [
    "category1LowRise",
    "category2LowRise",
    "category1MidHighRise",
    "category2MidHighRise",
    "category1Residential",
    "category2Residential",
    "quasiResidential",
  ];
  return slope125Zones.includes(zone) ? 1.25 : 1.5;
};

/**
 * 北側斜線の起点高さ（法56条1項3号）
 * 第一種・第二種低層住居専用地域: 5m
 * 第一種・第二種中高層住居専用地域: 10m
 * その他の地域: 北側斜線なし（null）
 */
const getNorthBaseHeight = (zone: ZoneType): number | null => {
  if (zone === "category1LowRise" || zone === "category2LowRise") return 5;
  if (zone === "category1MidHighRise" || zone === "category2MidHighRise")
    return 10;
  return null;
};

/**
 * 隣地斜線の起点高さと勾配（法56条1項2号）
 * 住居系: 20m基点・勾配1.25
 * その他: 31m基点・勾配2.5
 * 【安全側の仮定】低層住居専用地域は絶対高さ制限が優先するが、隣地斜線も計算する
 */
const getAdjacentSlopeParams = (
  zone: ZoneType,
): { baseHeight: number; ratio: number } => {
  const residential20Zones: ZoneType[] = [
    "category1LowRise",
    "category2LowRise",
    "category1MidHighRise",
    "category2MidHighRise",
    "category1Residential",
    "category2Residential",
    "quasiResidential",
  ];
  if (residential20Zones.includes(zone)) {
    return { baseHeight: 20, ratio: 1.25 };
  }
  return { baseHeight: 31, ratio: 2.5 };
};

/**
 * 斜線制限を計算する
 *
 * 各斜線制限による最大高さを算出し、最も厳しい制限を適用する。
 * 北側斜線が適用されない地域では roadBased と adjacent の小さい方を返す。
 *
 * @param input - 斜線制限の入力値
 * @returns 斜線制限の結果
 */
export const calculateSetbackLine = (
  input: SetbackLineInput,
): SetbackLineResult => {
  // 道路斜線: (前面道路幅員/2 + 道路境界からの距離) × 勾配
  const roadRatio = getRoadSlopeRatio(input.zoneType);
  const roadSetbackHeight =
    (input.frontRoadWidth / 2 + input.distanceFromRoadBoundary) * roadRatio;

  // 北側斜線: 基点高さ + 距離 × 1.25
  const northBaseHeight = getNorthBaseHeight(input.zoneType);
  const northSetbackHeight =
    northBaseHeight !== null
      ? northBaseHeight + input.distanceFromNorthBoundary * 1.25
      : null;

  // 隣地斜線: 基点高さ + 距離 × 勾配
  const { baseHeight: adjBase, ratio: adjRatio } = getAdjacentSlopeParams(
    input.zoneType,
  );
  const adjacentSetbackHeight =
    adjBase + input.distanceFromAdjacentBoundary * adjRatio;

  // 最も厳しい制限（最小値）を選ぶ
  const candidates: { label: "road" | "north" | "adjacent"; value: number }[] =
    [
      { label: "road", value: roadSetbackHeight },
      { label: "adjacent", value: adjacentSetbackHeight },
    ];
  if (northSetbackHeight !== null) {
    candidates.push({ label: "north", value: northSetbackHeight });
  }

  const limiting = candidates.reduce((prev, cur) =>
    cur.value < prev.value ? cur : prev,
  );

  return {
    roadSetbackHeight,
    northSetbackHeight,
    adjacentSetbackHeight,
    limitingHeight: limiting.value,
    limitingFactor: limiting.label,
  };
};
