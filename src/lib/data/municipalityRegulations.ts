import type { ZoningFetchResult, ZoningType } from "@/types/simulation";

interface MunicipalityKey {
  prefecture: string;
  city: string;
}

type MunicipalityData = Omit<ZoningFetchResult, "source">;

const MUNICIPALITY_DATA: Array<MunicipalityKey & MunicipalityData> = [
  // ── 東京23区 ──────────────────────────────────────────────
  { prefecture: "東京都", city: "千代田区", zoningType: "commercial", buildingCoverageRatio: 80, floorAreaRatio: 800, parkingObligationRate: 100, minUnitArea: 25, greenRatio: 15 },
  { prefecture: "東京都", city: "中央区", zoningType: "commercial", buildingCoverageRatio: 80, floorAreaRatio: 600, parkingObligationRate: 100, minUnitArea: 25, greenRatio: 15 },
  { prefecture: "東京都", city: "港区", zoningType: "commercial", buildingCoverageRatio: 80, floorAreaRatio: 500, parkingObligationRate: 100, minUnitArea: 25, greenRatio: 15 },
  { prefecture: "東京都", city: "新宿区", zoningType: "commercial", buildingCoverageRatio: 80, floorAreaRatio: 500, parkingObligationRate: 100, minUnitArea: 25, greenRatio: 15 },
  { prefecture: "東京都", city: "文京区", zoningType: "first_residential", buildingCoverageRatio: 60, floorAreaRatio: 300, parkingObligationRate: 100, minUnitArea: 25, greenRatio: 15 },
  { prefecture: "東京都", city: "台東区", zoningType: "commercial", buildingCoverageRatio: 80, floorAreaRatio: 400, parkingObligationRate: 100, minUnitArea: 25, greenRatio: 15 },
  { prefecture: "東京都", city: "墨田区", zoningType: "first_residential", buildingCoverageRatio: 60, floorAreaRatio: 300, parkingObligationRate: 100, minUnitArea: 25, greenRatio: 15 },
  { prefecture: "東京都", city: "江東区", zoningType: "first_residential", buildingCoverageRatio: 60, floorAreaRatio: 300, parkingObligationRate: 100, minUnitArea: 25, greenRatio: 15 },
  { prefecture: "東京都", city: "品川区", zoningType: "first_mid_high_rise", buildingCoverageRatio: 60, floorAreaRatio: 300, parkingObligationRate: 100, minUnitArea: 25, greenRatio: 15 },
  { prefecture: "東京都", city: "目黒区", zoningType: "first_mid_high_rise", buildingCoverageRatio: 60, floorAreaRatio: 200, parkingObligationRate: 100, minUnitArea: 25, greenRatio: 15 },
  { prefecture: "東京都", city: "大田区", zoningType: "first_residential", buildingCoverageRatio: 60, floorAreaRatio: 200, parkingObligationRate: 100, minUnitArea: 25, greenRatio: 15 },
  { prefecture: "東京都", city: "世田谷区", zoningType: "first_mid_high_rise", buildingCoverageRatio: 60, floorAreaRatio: 200, parkingObligationRate: 100, minUnitArea: 25, greenRatio: 15 },
  { prefecture: "東京都", city: "渋谷区", zoningType: "commercial", buildingCoverageRatio: 80, floorAreaRatio: 500, parkingObligationRate: 100, minUnitArea: 25, greenRatio: 15 },
  { prefecture: "東京都", city: "中野区", zoningType: "first_mid_high_rise", buildingCoverageRatio: 60, floorAreaRatio: 300, parkingObligationRate: 100, minUnitArea: 25, greenRatio: 15 },
  { prefecture: "東京都", city: "杉並区", zoningType: "first_mid_high_rise", buildingCoverageRatio: 60, floorAreaRatio: 200, parkingObligationRate: 100, minUnitArea: 25, greenRatio: 15 },
  { prefecture: "東京都", city: "豊島区", zoningType: "commercial", buildingCoverageRatio: 80, floorAreaRatio: 400, parkingObligationRate: 100, minUnitArea: 25, greenRatio: 15 },
  { prefecture: "東京都", city: "北区", zoningType: "first_mid_high_rise", buildingCoverageRatio: 60, floorAreaRatio: 300, parkingObligationRate: 100, minUnitArea: 25, greenRatio: 15 },
  { prefecture: "東京都", city: "荒川区", zoningType: "first_residential", buildingCoverageRatio: 60, floorAreaRatio: 300, parkingObligationRate: 100, minUnitArea: 25, greenRatio: 15 },
  { prefecture: "東京都", city: "板橋区", zoningType: "first_mid_high_rise", buildingCoverageRatio: 60, floorAreaRatio: 200, parkingObligationRate: 100, minUnitArea: 25, greenRatio: 15 },
  { prefecture: "東京都", city: "練馬区", zoningType: "first_mid_high_rise", buildingCoverageRatio: 60, floorAreaRatio: 200, parkingObligationRate: 100, minUnitArea: 25, greenRatio: 15 },
  { prefecture: "東京都", city: "足立区", zoningType: "first_residential", buildingCoverageRatio: 60, floorAreaRatio: 200, parkingObligationRate: 100, minUnitArea: 25, greenRatio: 15 },
  { prefecture: "東京都", city: "葛飾区", zoningType: "first_residential", buildingCoverageRatio: 60, floorAreaRatio: 200, parkingObligationRate: 100, minUnitArea: 25, greenRatio: 15 },
  { prefecture: "東京都", city: "江戸川区", zoningType: "first_residential", buildingCoverageRatio: 60, floorAreaRatio: 200, parkingObligationRate: 100, minUnitArea: 25, greenRatio: 15 },
  // ── 大阪市 ────────────────────────────────────────────────
  { prefecture: "大阪府", city: "大阪市", zoningType: "commercial", buildingCoverageRatio: 80, floorAreaRatio: 400, parkingObligationRate: 100, minUnitArea: 18, greenRatio: 10 },
  { prefecture: "大阪府", city: "堺市", zoningType: "first_residential", buildingCoverageRatio: 60, floorAreaRatio: 200, parkingObligationRate: 50, minUnitArea: 18, greenRatio: 10 },
  { prefecture: "大阪府", city: "豊中市", zoningType: "first_mid_high_rise", buildingCoverageRatio: 60, floorAreaRatio: 200, parkingObligationRate: 50, minUnitArea: 18, greenRatio: 10 },
  { prefecture: "大阪府", city: "吹田市", zoningType: "first_mid_high_rise", buildingCoverageRatio: 60, floorAreaRatio: 200, parkingObligationRate: 50, minUnitArea: 18, greenRatio: 10 },
  { prefecture: "大阪府", city: "高槻市", zoningType: "first_residential", buildingCoverageRatio: 60, floorAreaRatio: 200, parkingObligationRate: 50, minUnitArea: 18, greenRatio: 10 },
  { prefecture: "大阪府", city: "東大阪市", zoningType: "first_residential", buildingCoverageRatio: 60, floorAreaRatio: 200, parkingObligationRate: 50, minUnitArea: 18, greenRatio: 10 },
  // ── 愛知県 ───────────────────────────────────────────────
  { prefecture: "愛知県", city: "名古屋市", zoningType: "commercial", buildingCoverageRatio: 80, floorAreaRatio: 400, parkingObligationRate: 100, minUnitArea: 20, greenRatio: 10 },
  { prefecture: "愛知県", city: "豊田市", zoningType: "first_residential", buildingCoverageRatio: 60, floorAreaRatio: 200, parkingObligationRate: 50, minUnitArea: null, greenRatio: 5 },
  { prefecture: "愛知県", city: "岡崎市", zoningType: "first_residential", buildingCoverageRatio: 60, floorAreaRatio: 200, parkingObligationRate: 50, minUnitArea: null, greenRatio: 5 },
  // ── 神奈川県 ─────────────────────────────────────────────
  { prefecture: "神奈川県", city: "横浜市", zoningType: "first_mid_high_rise", buildingCoverageRatio: 60, floorAreaRatio: 200, parkingObligationRate: 100, minUnitArea: 25, greenRatio: 15 },
  { prefecture: "神奈川県", city: "川崎市", zoningType: "first_mid_high_rise", buildingCoverageRatio: 60, floorAreaRatio: 300, parkingObligationRate: 100, minUnitArea: 25, greenRatio: 10 },
  { prefecture: "神奈川県", city: "相模原市", zoningType: "first_residential", buildingCoverageRatio: 60, floorAreaRatio: 200, parkingObligationRate: 50, minUnitArea: null, greenRatio: 10 },
  // ── 埼玉県 ───────────────────────────────────────────────
  { prefecture: "埼玉県", city: "さいたま市", zoningType: "first_mid_high_rise", buildingCoverageRatio: 60, floorAreaRatio: 300, parkingObligationRate: 100, minUnitArea: 25, greenRatio: 10 },
  { prefecture: "埼玉県", city: "川口市", zoningType: "first_mid_high_rise", buildingCoverageRatio: 60, floorAreaRatio: 200, parkingObligationRate: 50, minUnitArea: null, greenRatio: 10 },
  // ── 千葉県 ───────────────────────────────────────────────
  { prefecture: "千葉県", city: "千葉市", zoningType: "first_mid_high_rise", buildingCoverageRatio: 60, floorAreaRatio: 200, parkingObligationRate: 50, minUnitArea: null, greenRatio: 10 },
  { prefecture: "千葉県", city: "船橋市", zoningType: "first_residential", buildingCoverageRatio: 60, floorAreaRatio: 200, parkingObligationRate: 50, minUnitArea: null, greenRatio: 10 },
  // ── 北海道 ───────────────────────────────────────────────
  { prefecture: "北海道", city: "札幌市", zoningType: "first_residential", buildingCoverageRatio: 60, floorAreaRatio: 200, parkingObligationRate: 100, minUnitArea: null, greenRatio: null },
  // ── 福岡県 ───────────────────────────────────────────────
  { prefecture: "福岡県", city: "福岡市", zoningType: "first_mid_high_rise", buildingCoverageRatio: 60, floorAreaRatio: 200, parkingObligationRate: 100, minUnitArea: 18, greenRatio: 10 },
  { prefecture: "福岡県", city: "北九州市", zoningType: "first_residential", buildingCoverageRatio: 60, floorAreaRatio: 200, parkingObligationRate: 50, minUnitArea: null, greenRatio: null },
  // ── 京都府 ───────────────────────────────────────────────
  { prefecture: "京都府", city: "京都市", zoningType: "first_mid_high_rise", buildingCoverageRatio: 60, floorAreaRatio: 200, parkingObligationRate: 100, minUnitArea: 18, greenRatio: 10 },
  // ── 兵庫県 ───────────────────────────────────────────────
  { prefecture: "兵庫県", city: "神戸市", zoningType: "first_residential", buildingCoverageRatio: 60, floorAreaRatio: 200, parkingObligationRate: 100, minUnitArea: 18, greenRatio: 10 },
  // ── 滋賀県 ───────────────────────────────────────────────
  { prefecture: "滋賀県", city: "草津市", zoningType: "first_residential", buildingCoverageRatio: 60, floorAreaRatio: 200, parkingObligationRate: 50, minUnitArea: null, greenRatio: 5 },
  { prefecture: "滋賀県", city: "大津市", zoningType: "first_residential", buildingCoverageRatio: 60, floorAreaRatio: 200, parkingObligationRate: 50, minUnitArea: null, greenRatio: 5 },
  // ── 宮城県 ───────────────────────────────────────────────
  { prefecture: "宮城県", city: "仙台市", zoningType: "first_residential", buildingCoverageRatio: 60, floorAreaRatio: 200, parkingObligationRate: 100, minUnitArea: null, greenRatio: null },
  // ── 広島県 ───────────────────────────────────────────────
  { prefecture: "広島県", city: "広島市", zoningType: "first_residential", buildingCoverageRatio: 60, floorAreaRatio: 200, parkingObligationRate: 50, minUnitArea: null, greenRatio: null },
  // ── 静岡県 ───────────────────────────────────────────────
  { prefecture: "静岡県", city: "静岡市", zoningType: "first_residential", buildingCoverageRatio: 60, floorAreaRatio: 200, parkingObligationRate: 50, minUnitArea: null, greenRatio: null },
  { prefecture: "静岡県", city: "浜松市", zoningType: "first_residential", buildingCoverageRatio: 60, floorAreaRatio: 200, parkingObligationRate: 50, minUnitArea: null, greenRatio: null },
];

export function findMunicipalityRegulation(
  prefecture: string,
  city: string,
): ZoningFetchResult | null {
  // 完全一致
  const exact = MUNICIPALITY_DATA.find(
    (d) => d.prefecture === prefecture && d.city === city,
  );
  if (exact) {
    return {
      zoningType: exact.zoningType as ZoningType,
      buildingCoverageRatio: exact.buildingCoverageRatio,
      floorAreaRatio: exact.floorAreaRatio,
      parkingObligationRate: exact.parkingObligationRate,
      minUnitArea: exact.minUnitArea,
      greenRatio: exact.greenRatio,
      source: "static",
    };
  }

  // 都道府県のみ一致（主要都市がない場合のフォールバック）
  const prefectureMatch = MUNICIPALITY_DATA.find(
    (d) => d.prefecture === prefecture,
  );
  if (prefectureMatch) {
    return {
      zoningType: prefectureMatch.zoningType as ZoningType,
      buildingCoverageRatio: prefectureMatch.buildingCoverageRatio,
      floorAreaRatio: prefectureMatch.floorAreaRatio,
      parkingObligationRate: prefectureMatch.parkingObligationRate,
      minUnitArea: prefectureMatch.minUnitArea,
      greenRatio: prefectureMatch.greenRatio,
      source: "static",
    };
  }

  return null;
}
