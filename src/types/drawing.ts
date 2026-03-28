/**
 * 図面描画システム共通型定義
 * Vision Agent (Geometry) が使用するドメイン型
 */

/** 間取りタイプ（図面描画用） */
export type DrawingRoomType = "1R" | "1K" | "1DK" | "1LDK" | "2DK" | "2LDK";

/** 構造種別（図面描画用 — 日本語表記） */
export type DrawingStructureType = "木造" | "S造" | "RC造";

/** 方位 */
export type Direction = "N" | "S" | "E" | "W";

/** 2D座標 */
export interface Point {
  x: number;
  y: number;
}

/** 矩形（左上原点） */
export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** 敷地情報（単位: m） */
export interface SiteParams {
  /** 敷地幅（道路に面する辺） */
  widthM: number;
  /** 敷地奥行き */
  depthM: number;
  /** 道路幅員 (m) */
  roadWidthM: number;
  /** 道路方向（どの辺が道路に面するか） */
  roadDirection: Direction;
  /** 用途地域 */
  zoneType: string;
  /** 建蔽率 (0〜1) */
  buildingCoverageRatio: number;
  /** 容積率 (0〜1) */
  floorAreaRatio: number;
}

/** 建物パラメータ */
export interface BuildingParams {
  /** 間取りタイプ */
  roomType: DrawingRoomType;
  /** 階数 */
  floors: number;
  /** 総戸数 */
  totalUnits: number;
  /** 1戸あたり専有面積 (㎡) */
  unitAreaM2: number;
  /** 構造種別 */
  structure: DrawingStructureType;
  /** 建物幅 (m) */
  buildingWidthM: number;
  /** 建物奥行き (m) */
  buildingDepthM: number;
}

/** 建物配置計算結果 */
export interface BuildingPlacement {
  /** キャンバス上の建物矩形（ピクセル） */
  buildingRect: Rect;
  /** キャンバス上の敷地矩形（ピクセル） */
  siteRect: Rect;
  /** 駐車場矩形リスト（ピクセル） */
  parkingSpaces: Rect[];
  /** 駐輪場矩形 */
  bicycleParkingRect: Rect;
  /** ゴミ置き場矩形 */
  garbageRect: Rect;
  /** セットバック距離 (m) */
  setbacks: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
  /** スケール (px/m) */
  scale: number;
}

/** 平面図描画パラメータ */
export interface FloorPlanParams {
  roomType: DrawingRoomType;
  unitAreaM2: number;
  /** Canvas描画スケール (px/m) */
  scale: number;
  /** 描画原点 */
  origin: Point;
}

/** 立面図描画パラメータ */
export interface ElevationParams {
  structure: DrawingStructureType;
  floors: number;
  buildingWidthM: number;
  /** 道路幅員 (m) */
  roadWidthM: number;
  /** 北側基点高さ (m) — 低層5m / 中高層10m */
  northSkylineBaseM: number;
  /** Canvas描画スケール (px/m) */
  scale: number;
  /** 描画原点 */
  origin: Point;
}

/** 配置図描画パラメータ */
export interface SitePlanParams {
  site: SiteParams;
  building: BuildingParams;
  placement: BuildingPlacement;
  /** Canvas描画スケール (px/m) */
  scale: number;
  /** 描画原点 */
  origin: Point;
}

/** 部屋定義 */
export interface RoomDefinition {
  /** 部屋名（例: "洋室", "LDK"） */
  name: string;
  /** 部屋矩形（スケール適用前のm比率での相対位置 0〜1） */
  relativeRect: Rect;
  /** 床色 */
  floorColor: string;
  /** 面積 (㎡) */
  areaM2: number;
}

/** 間取り定義 */
export interface FloorPlanLayout {
  roomType: DrawingRoomType;
  rooms: RoomDefinition[];
  /** 開き戸定義 */
  doors: DoorDefinition[];
  /** 窓定義 */
  windows: WindowDefinition[];
  /** 家具定義 */
  furniture: FurnitureDefinition[];
}

/** 開き戸 */
export interface DoorDefinition {
  /** 蝶番位置（相対 0〜1） */
  hingePoint: Point;
  /** 開口幅 (m) — 実寸 */
  widthM: number;
  /** 扇形開口角度 (deg) */
  swingAngleDeg: number;
  /** 扇形の向き（回転基準角度 deg） */
  baseAngleDeg: number;
}

/** 窓 */
export interface WindowDefinition {
  /** 窓中心（相対 0〜1） */
  centerPoint: Point;
  /** 窓幅 (m) */
  widthM: number;
  /** 外壁辺（N/S/E/W） */
  wallSide: Direction;
}

/** 家具種別 */
export type FurnitureType =
  | "bed_single"
  | "bed_double"
  | "sofa"
  | "kitchen"
  | "unitBath"
  | "toilet"
  | "washstand";

/** 家具 */
export interface FurnitureDefinition {
  type: FurnitureType;
  /** 配置矩形（相対 0〜1） */
  relativeRect: Rect;
}
