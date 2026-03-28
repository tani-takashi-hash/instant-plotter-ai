/**
 * buildingPlacer.ts
 * 建物配置計算エンジン（純粋関数・Canvas非依存）
 * Vision Agent (Geometry)
 */

import type {
  BuildingParams,
  BuildingPlacement,
  Direction,
  DrawingStructureType,
  Rect,
  SiteParams,
} from "@/types/drawing";

/** セットバック最小値 (m) */
const SETBACK_ADJACENT_MIN_M = 1.0;

/** 駐車スペース寸法 (m) */
const PARKING_WIDTH_M = 2.5;
const PARKING_DEPTH_M = 5.0;

/** 駐輪スペース 1台あたり (㎡) */
const BICYCLE_AREA_PER_UNIT_M2 = 1.5;

/** ゴミ置き場寸法 (m) */
const GARBAGE_WIDTH_M = 1.5;
const GARBAGE_DEPTH_M = 1.0;

/** アプローチ幅 (m) */
const APPROACH_DEPTH_M = 1.5;

/**
 * 北側斜線セットバック計算
 * 低層住居専用地域: 基点5m, 勾配1.25
 * その他: 基点10m, 勾配1.25（安全側）
 */
function calcNorthSetbackM(
  zoneType: string,
  buildingHeightM: number
): number {
  const isLowResidential =
    zoneType.includes("低層") || zoneType.includes("第一種低層") || zoneType.includes("第二種低層");
  const baseM = isLowResidential ? 5.0 : 10.0;
  const slope = 1.25;
  // 斜線制限から逆算: setback = (height - base) / slope
  // 建物高さがbase以下なら北側セットバック不要
  if (buildingHeightM <= baseM) return SETBACK_ADJACENT_MIN_M;
  const required = (buildingHeightM - baseM) / slope;
  return Math.max(required, SETBACK_ADJACENT_MIN_M);
}

/**
 * 構造種別から基準階高を返す (m)
 * 建築基準法安全側: 木造2.8m, S造3.0m, RC造3.2m
 */
function getFloorHeightM(structure: DrawingStructureType): number {
  switch (structure) {
    case "木造":
      return 2.8;
    case "S造":
      return 3.0;
    case "RC造":
      return 3.2;
  }
}

/**
 * 駐車台数を計算（戸数に応じた概算）
 * 安全側として戸数 × 1台
 */
function calcParkingCount(totalUnits: number): number {
  return Math.max(1, totalUnits);
}

/**
 * 道路方向に基づく南側セットバックを返す
 * 道路側は駐車場・アプローチのため広めに確保
 */
function calcRoadSideSetbackM(
  parkingCount: number,
  roadDirection: Direction
): number {
  // 駐車場を道路側に並べる場合の奥行き + アプローチ
  const parkingNeeded = parkingCount > 0 ? PARKING_DEPTH_M + APPROACH_DEPTH_M : APPROACH_DEPTH_M;
  return parkingNeeded;
}

/**
 * 建物配置を計算する
 *
 * @param site - 敷地情報
 * @param building - 建物パラメータ
 * @param canvasWidth - キャンバス幅 (px)
 * @param canvasHeight - キャンバス高 (px)
 * @param padding - キャンバス余白 (px)
 * @returns BuildingPlacement
 * @throws Error - 建物が敷地内に収まらない場合
 */
export function calcBuildingPlacement(
  site: SiteParams,
  building: BuildingParams,
  canvasWidth: number,
  canvasHeight: number,
  padding = 40
): BuildingPlacement {
  const floorHeightM = getFloorHeightM(building.structure);
  const buildingTotalHeightM = floorHeightM * building.floors;
  const parkingCount = calcParkingCount(building.totalUnits);

  // セットバック計算
  const northSetbackM = calcNorthSetbackM(site.zoneType, buildingTotalHeightM);
  const roadSideSetbackM = calcRoadSideSetbackM(parkingCount, site.roadDirection);

  const setbacks = (() => {
    switch (site.roadDirection) {
      case "S":
        return {
          north: northSetbackM,
          south: roadSideSetbackM,
          east: SETBACK_ADJACENT_MIN_M,
          west: SETBACK_ADJACENT_MIN_M,
        };
      case "N":
        return {
          north: roadSideSetbackM,
          south: northSetbackM,
          east: SETBACK_ADJACENT_MIN_M,
          west: SETBACK_ADJACENT_MIN_M,
        };
      case "E":
        return {
          north: northSetbackM,
          south: SETBACK_ADJACENT_MIN_M,
          east: roadSideSetbackM,
          west: SETBACK_ADJACENT_MIN_M,
        };
      case "W":
        return {
          north: northSetbackM,
          south: SETBACK_ADJACENT_MIN_M,
          east: SETBACK_ADJACENT_MIN_M,
          west: roadSideSetbackM,
        };
    }
  })();

  // 建物が敷地内に収まることをアサート
  const availableWidthM = site.widthM - setbacks.east - setbacks.west;
  const availableDepthM = site.depthM - setbacks.north - setbacks.south;

  if (building.buildingWidthM > availableWidthM) {
    throw new Error(
      `建物幅 ${building.buildingWidthM}m がセットバック後の有効幅 ${availableWidthM.toFixed(2)}m を超過しています`
    );
  }
  if (building.buildingDepthM > availableDepthM) {
    throw new Error(
      `建物奥行き ${building.buildingDepthM}m がセットバック後の有効奥行き ${availableDepthM.toFixed(2)}m を超過しています`
    );
  }

  // スケール計算（敷地全体をpadding内に収める）
  const scaleX = (canvasWidth - padding * 2) / site.widthM;
  const scaleY = (canvasHeight - padding * 2) / site.depthM;
  const scale = Math.min(scaleX, scaleY);

  // 敷地矩形（px）
  const siteRect: Rect = {
    x: padding,
    y: padding,
    width: site.widthM * scale,
    height: site.depthM * scale,
  };

  // 建物を北側（上側）に寄せて配置
  // キャンバスはY軸下向き、北は上（y小さい方）
  const buildingX = siteRect.x + setbacks.west * scale;
  const buildingY = siteRect.y + setbacks.north * scale;

  const buildingRect: Rect = {
    x: buildingX,
    y: buildingY,
    width: building.buildingWidthM * scale,
    height: building.buildingDepthM * scale,
  };

  // 駐車場（道路側に優先配置）
  const parkingSpaces = calcParkingRects(
    site,
    setbacks,
    siteRect,
    scale,
    parkingCount
  );

  // 駐輪場（駐車場の横 or 建物脇）
  const bicycleAreaM2 = building.totalUnits * BICYCLE_AREA_PER_UNIT_M2;
  const bicycleWidthM = Math.min(bicycleAreaM2 / 1.0, availableWidthM * 0.3);
  const bicycleDepthM = bicycleAreaM2 / bicycleWidthM;

  const bicycleParkingRect: Rect = calcBicycleParkingRect(
    site,
    setbacks,
    siteRect,
    scale,
    parkingSpaces,
    bicycleWidthM,
    bicycleDepthM
  );

  // ゴミ置き場（道路側の隅）
  const garbageRect: Rect = calcGarbageRect(
    site,
    setbacks,
    siteRect,
    scale,
    parkingSpaces,
    bicycleParkingRect
  );

  return {
    buildingRect,
    siteRect,
    parkingSpaces,
    bicycleParkingRect,
    garbageRect,
    setbacks,
    scale,
  };
}

function calcParkingRects(
  site: SiteParams,
  setbacks: BuildingPlacement["setbacks"],
  siteRect: Rect,
  scale: number,
  parkingCount: number
): Rect[] {
  const spaces: Rect[] = [];
  const parkingWidthPx = PARKING_WIDTH_M * scale;
  const parkingDepthPx = PARKING_DEPTH_M * scale;

  for (let i = 0; i < parkingCount; i++) {
    let x: number;
    let y: number;

    switch (site.roadDirection) {
      case "S":
        // 南側道路: 南側（下側）に並べる
        x = siteRect.x + setbacks.west * scale + i * parkingWidthPx;
        y = siteRect.y + siteRect.height - setbacks.south * scale;
        break;
      case "N":
        // 北側道路: 北側（上側）に並べる
        x = siteRect.x + setbacks.west * scale + i * parkingWidthPx;
        y = siteRect.y + (setbacks.north * scale - parkingDepthPx);
        break;
      case "E":
        // 東側道路: 東側（右側）に並べる
        x = siteRect.x + siteRect.width - setbacks.east * scale;
        y = siteRect.y + setbacks.north * scale + i * parkingDepthPx;
        break;
      case "W":
        // 西側道路: 西側（左側）に並べる
        x = siteRect.x + (setbacks.west * scale - parkingWidthPx);
        y = siteRect.y + setbacks.north * scale + i * parkingDepthPx;
        break;
    }

    // 敷地幅を超えない場合のみ追加
    if (
      x >= siteRect.x &&
      x + parkingWidthPx <= siteRect.x + siteRect.width
    ) {
      spaces.push({ x, y, width: parkingWidthPx, height: parkingDepthPx });
    }
  }

  return spaces;
}

function calcBicycleParkingRect(
  site: SiteParams,
  setbacks: BuildingPlacement["setbacks"],
  siteRect: Rect,
  scale: number,
  parkingSpaces: Rect[],
  bicycleWidthM: number,
  bicycleDepthM: number
): Rect {
  const widthPx = bicycleWidthM * scale;
  const depthPx = bicycleDepthM * scale;

  if (parkingSpaces.length > 0) {
    // 駐車場の右隣に配置
    const lastParking = parkingSpaces[parkingSpaces.length - 1];
    return {
      x: lastParking.x + lastParking.width,
      y: lastParking.y,
      width: widthPx,
      height: depthPx,
    };
  }

  // 駐車場なし: 道路側の隅
  return {
    x: siteRect.x + setbacks.west * scale,
    y:
      site.roadDirection === "N"
        ? siteRect.y
        : siteRect.y + siteRect.height - depthPx,
    width: widthPx,
    height: depthPx,
  };
}

function calcGarbageRect(
  site: SiteParams,
  setbacks: BuildingPlacement["setbacks"],
  siteRect: Rect,
  scale: number,
  parkingSpaces: Rect[],
  bicycleParkingRect: Rect
): Rect {
  const widthPx = GARBAGE_WIDTH_M * scale;
  const depthPx = GARBAGE_DEPTH_M * scale;

  // 駐輪場の右隣に配置
  return {
    x: bicycleParkingRect.x + bicycleParkingRect.width,
    y: bicycleParkingRect.y,
    width: widthPx,
    height: depthPx,
  };
}
