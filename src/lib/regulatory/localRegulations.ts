import type {
  LocalRegulationInput,
  LocalRegulationResult,
} from "@/types/regulatory";

/**
 * 都市別条例パラメータの静的データ
 * 【出典】各自治体の建築基準関係条例・指導要綱を参考とした概算値
 * 実際の申請には各自治体の最新条例を確認すること
 */
interface CityRegulation {
  /** 駐車場付置義務の閾値（㎡）: この床面積以上なら1台/戸 */
  parkingThresholdFloorArea: number;
  /** 駐車場付置義務の閾値（住戸数）: この戸数以上なら1台/戸 */
  parkingThresholdUnits: number;
  /** 最低住戸面積（㎡） */
  minimumUnitSize: number;
  /** 緑化義務率（%）: 敷地面積に対する割合 */
  requiredGreenRatio: number;
  /** ごみ置き場の必要面積算出係数（㎡/戸） */
  trashAreaPerUnit: number;
}

const CITY_REGULATIONS: Record<string, CityRegulation> = {
  tokyo: {
    parkingThresholdFloorArea: 1000,
    parkingThresholdUnits: 5,
    minimumUnitSize: 25,
    requiredGreenRatio: 15,
    trashAreaPerUnit: 0.8,
  },
  osaka: {
    parkingThresholdFloorArea: 800,
    parkingThresholdUnits: 5,
    minimumUnitSize: 18,
    requiredGreenRatio: 10,
    trashAreaPerUnit: 0.6,
  },
  nagoya: {
    parkingThresholdFloorArea: 1000,
    parkingThresholdUnits: 6,
    minimumUnitSize: 20,
    requiredGreenRatio: 10,
    trashAreaPerUnit: 0.7,
  },
  yokohama: {
    parkingThresholdFloorArea: 1000,
    parkingThresholdUnits: 5,
    minimumUnitSize: 25,
    requiredGreenRatio: 15,
    trashAreaPerUnit: 0.8,
  },
  sapporo: {
    parkingThresholdFloorArea: 1200,
    parkingThresholdUnits: 6,
    minimumUnitSize: 25,
    requiredGreenRatio: 10,
    trashAreaPerUnit: 0.7,
  },
  fukuoka: {
    parkingThresholdFloorArea: 1000,
    parkingThresholdUnits: 5,
    minimumUnitSize: 20,
    requiredGreenRatio: 10,
    trashAreaPerUnit: 0.7,
  },
  /** その他の市区町村にはデフォルト値を適用 */
  default: {
    parkingThresholdFloorArea: 1000,
    parkingThresholdUnits: 5,
    minimumUnitSize: 20,
    requiredGreenRatio: 10,
    trashAreaPerUnit: 0.7,
  },
};

/**
 * 都市名の正規化（英小文字・前後スペース除去）
 */
const normalizeCity = (city: string): string => city.toLowerCase().trim();

/**
 * 都市の条例パラメータを取得する
 * 未登録の都市はデフォルト値を返す
 */
const getCityRegulation = (city: string): { reg: CityRegulation; appliedCity: string } => {
  const key = normalizeCity(city);
  const reg = CITY_REGULATIONS[key] ?? CITY_REGULATIONS["default"];
  const appliedCity = CITY_REGULATIONS[key] ? key : "default";
  return { reg, appliedCity };
};

/**
 * 必要駐車台数を算出する
 * 床面積または住戸数のどちらかが閾値を超えたら1台/戸
 */
const calcRequiredParking = (
  reg: CityRegulation,
  totalFloorArea: number,
  unitCount: number,
): number => {
  const required =
    totalFloorArea >= reg.parkingThresholdFloorArea ||
    unitCount >= reg.parkingThresholdUnits;
  return required ? unitCount : 0;
};

/**
 * 地方条例に基づく制限値を計算する
 *
 * @param input - 地方条例計算の入力値
 * @returns 地方条例計算の結果
 */
export const calculateLocalRegulations = (
  input: LocalRegulationInput,
): LocalRegulationResult => {
  const { reg, appliedCity } = getCityRegulation(input.city);

  const baseParking = calcRequiredParking(
    reg,
    input.totalFloorArea,
    input.unitCount,
  );
  const baseMinUnitSize = reg.minimumUnitSize;
  const requiredGreenArea = (input.siteArea * reg.requiredGreenRatio) / 100;
  const requiredTrashArea = input.unitCount * reg.trashAreaPerUnit;

  // ユーザー入力値によるオーバーライド
  const overrides = input.userOverrides ?? {};
  const isUserOverridden = Object.keys(overrides).length > 0;

  const requiredParkingSpaces = overrides.requiredParkingSpaces ?? baseParking;
  const minimumUnitSize = overrides.minimumUnitSize ?? baseMinUnitSize;
  const finalGreenArea =
    overrides.requiredGreenRatio !== undefined
      ? (input.siteArea * overrides.requiredGreenRatio) / 100
      : requiredGreenArea;

  return {
    requiredParkingSpaces,
    minimumUnitSize,
    requiredGreenArea: finalGreenArea,
    requiredTrashArea,
    appliedCity,
    isUserOverridden,
  };
};
