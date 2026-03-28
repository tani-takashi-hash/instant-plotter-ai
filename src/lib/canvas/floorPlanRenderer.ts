/**
 * floorPlanRenderer.ts
 * 平面図描画エンジン（Canvas API）
 * Vision Agent (Geometry)
 *
 * 描画仕様:
 * - 外壁 8px・内壁 4px（黒）
 * - 開き戸: 扇形＋円弧
 * - 窓: 水色二重線
 * - 家具シルエット（ベッド・ソファ・キッチン・UB・WC）
 * - 床色（LDK:クリーム / 洋室:ベージュ / 水回り:薄ブルー）
 * - 北方位マーク・スケールバー
 * - 各部屋の㎡表示（bold 14px・白背景ラベル）
 */

import type {
  DoorDefinition,
  DrawingRoomType,
  FloorPlanLayout,
  FloorPlanParams,
  FurnitureDefinition,
  Point,
  Rect,
  RoomDefinition,
  WindowDefinition,
} from "@/types/drawing";

// ─── 色定数 ────────────────────────────────────────────────
const COLOR_FLOOR_LDK = "#FFF8E7";       // クリーム
const COLOR_FLOOR_ROOM = "#F5ECD7";      // ベージュ
const COLOR_FLOOR_WET = "#E3F0F7";       // 薄ブルー
const COLOR_WALL = "#1A1A1A";            // 黒
const COLOR_WINDOW_LINE = "#4FC3F7";     // 水色
const COLOR_DOOR_SWING = "#8D6E63";      // 茶（扇形）
const COLOR_FURNITURE_FILL = "#D7CCC8";  // 家具シルエット塗り
const COLOR_FURNITURE_STROKE = "#795548"; // 家具枠線

// ─── 壁線幅 ─────────────────────────────────────────────────
const OUTER_WALL_WIDTH = 8;
const INNER_WALL_WIDTH = 4;

// ─── 間取りレイアウト定義 ────────────────────────────────────

/** 相対座標で間取りを定義（0〜1の範囲、後でスケール適用） */
function getLayoutForRoomType(
  roomType: DrawingRoomType,
  totalAreaM2: number
): FloorPlanLayout {
  switch (roomType) {
    case "1R":
      return layout1R(totalAreaM2);
    case "1K":
      return layout1K(totalAreaM2);
    case "1DK":
      return layout1DK(totalAreaM2);
    case "1LDK":
      return layout1LDK(totalAreaM2);
    case "2DK":
      return layout2DK(totalAreaM2);
    case "2LDK":
      return layout2LDK(totalAreaM2);
  }
}

function layout1R(areaM2: number): FloorPlanLayout {
  return {
    roomType: "1R",
    rooms: [
      {
        name: "居室",
        relativeRect: { x: 0, y: 0, width: 0.7, height: 1.0 },
        floorColor: COLOR_FLOOR_ROOM,
        areaM2: areaM2 * 0.55,
      },
      {
        name: "UB/WC",
        relativeRect: { x: 0.7, y: 0, width: 0.3, height: 0.5 },
        floorColor: COLOR_FLOOR_WET,
        areaM2: areaM2 * 0.15,
      },
      {
        name: "玄関",
        relativeRect: { x: 0.7, y: 0.5, width: 0.3, height: 0.5 },
        floorColor: COLOR_FLOOR_ROOM,
        areaM2: areaM2 * 0.1,
      },
    ],
    doors: [
      {
        hingePoint: { x: 0.7, y: 0.5 },
        widthM: 0.8,
        swingAngleDeg: 90,
        baseAngleDeg: 180,
      },
    ],
    windows: [
      { centerPoint: { x: 0.35, y: 0 }, widthM: 1.8, wallSide: "N" },
      { centerPoint: { x: 0.35, y: 1 }, widthM: 1.8, wallSide: "S" },
    ],
    furniture: [
      { type: "bed_single", relativeRect: { x: 0.02, y: 0.05, width: 0.28, height: 0.4 } },
      { type: "washstand", relativeRect: { x: 0.72, y: 0.02, width: 0.12, height: 0.12 } },
      { type: "unitBath", relativeRect: { x: 0.72, y: 0.14, width: 0.26, height: 0.34 } },
      { type: "toilet", relativeRect: { x: 0.84, y: 0.02, width: 0.14, height: 0.14 } },
    ],
  };
}

function layout1K(areaM2: number): FloorPlanLayout {
  return {
    roomType: "1K",
    rooms: [
      {
        name: "洋室",
        relativeRect: { x: 0, y: 0, width: 0.65, height: 0.75 },
        floorColor: COLOR_FLOOR_ROOM,
        areaM2: areaM2 * 0.5,
      },
      {
        name: "K",
        relativeRect: { x: 0.65, y: 0, width: 0.35, height: 0.5 },
        floorColor: COLOR_FLOOR_LDK,
        areaM2: areaM2 * 0.15,
      },
      {
        name: "UB/WC",
        relativeRect: { x: 0.65, y: 0.5, width: 0.35, height: 0.35 },
        floorColor: COLOR_FLOOR_WET,
        areaM2: areaM2 * 0.15,
      },
      {
        name: "玄関",
        relativeRect: { x: 0, y: 0.75, width: 0.65, height: 0.25 },
        floorColor: COLOR_FLOOR_ROOM,
        areaM2: areaM2 * 0.1,
      },
    ],
    doors: [
      {
        hingePoint: { x: 0, y: 0.75 },
        widthM: 0.8,
        swingAngleDeg: 90,
        baseAngleDeg: 270,
      },
      {
        hingePoint: { x: 0.65, y: 0.75 },
        widthM: 0.8,
        swingAngleDeg: 90,
        baseAngleDeg: 0,
      },
    ],
    windows: [
      { centerPoint: { x: 0.32, y: 0 }, widthM: 1.6, wallSide: "N" },
      { centerPoint: { x: 0.32, y: 0.75 }, widthM: 1.6, wallSide: "S" },
      { centerPoint: { x: 1, y: 0.25 }, widthM: 0.9, wallSide: "E" },
    ],
    furniture: [
      { type: "bed_single", relativeRect: { x: 0.02, y: 0.04, width: 0.28, height: 0.38 } },
      { type: "kitchen", relativeRect: { x: 0.67, y: 0.02, width: 0.3, height: 0.15 } },
      { type: "unitBath", relativeRect: { x: 0.67, y: 0.52, width: 0.3, height: 0.3 } },
    ],
  };
}

function layout1DK(areaM2: number): FloorPlanLayout {
  return {
    roomType: "1DK",
    rooms: [
      {
        name: "洋室",
        relativeRect: { x: 0, y: 0, width: 0.55, height: 0.65 },
        floorColor: COLOR_FLOOR_ROOM,
        areaM2: areaM2 * 0.45,
      },
      {
        name: "DK",
        relativeRect: { x: 0.55, y: 0, width: 0.45, height: 0.65 },
        floorColor: COLOR_FLOOR_LDK,
        areaM2: areaM2 * 0.3,
      },
      {
        name: "UB/WC",
        relativeRect: { x: 0, y: 0.65, width: 0.45, height: 0.35 },
        floorColor: COLOR_FLOOR_WET,
        areaM2: areaM2 * 0.15,
      },
      {
        name: "玄関",
        relativeRect: { x: 0.45, y: 0.65, width: 0.55, height: 0.35 },
        floorColor: COLOR_FLOOR_ROOM,
        areaM2: areaM2 * 0.1,
      },
    ],
    doors: [
      {
        hingePoint: { x: 0.55, y: 0.65 },
        widthM: 0.8,
        swingAngleDeg: 90,
        baseAngleDeg: 90,
      },
    ],
    windows: [
      { centerPoint: { x: 0.27, y: 0 }, widthM: 1.5, wallSide: "N" },
      { centerPoint: { x: 0.77, y: 0 }, widthM: 1.5, wallSide: "N" },
      { centerPoint: { x: 1, y: 0.32 }, widthM: 1.2, wallSide: "E" },
    ],
    furniture: [
      { type: "bed_single", relativeRect: { x: 0.02, y: 0.04, width: 0.25, height: 0.35 } },
      { type: "kitchen", relativeRect: { x: 0.57, y: 0.02, width: 0.4, height: 0.15 } },
      { type: "unitBath", relativeRect: { x: 0.02, y: 0.67, width: 0.2, height: 0.3 } },
      { type: "toilet", relativeRect: { x: 0.24, y: 0.67, width: 0.2, height: 0.15 } },
    ],
  };
}

function layout1LDK(areaM2: number): FloorPlanLayout {
  return {
    roomType: "1LDK",
    rooms: [
      {
        name: "洋室",
        relativeRect: { x: 0, y: 0, width: 0.45, height: 0.6 },
        floorColor: COLOR_FLOOR_ROOM,
        areaM2: areaM2 * 0.35,
      },
      {
        name: "LDK",
        relativeRect: { x: 0.45, y: 0, width: 0.55, height: 0.6 },
        floorColor: COLOR_FLOOR_LDK,
        areaM2: areaM2 * 0.4,
      },
      {
        name: "UB",
        relativeRect: { x: 0, y: 0.6, width: 0.3, height: 0.4 },
        floorColor: COLOR_FLOOR_WET,
        areaM2: areaM2 * 0.1,
      },
      {
        name: "WC",
        relativeRect: { x: 0.3, y: 0.6, width: 0.2, height: 0.4 },
        floorColor: COLOR_FLOOR_WET,
        areaM2: areaM2 * 0.05,
      },
      {
        name: "玄関",
        relativeRect: { x: 0.5, y: 0.6, width: 0.5, height: 0.4 },
        floorColor: COLOR_FLOOR_ROOM,
        areaM2: areaM2 * 0.1,
      },
    ],
    doors: [
      { hingePoint: { x: 0.45, y: 0.6 }, widthM: 0.8, swingAngleDeg: 90, baseAngleDeg: 0 },
      { hingePoint: { x: 0.5, y: 0.6 }, widthM: 0.8, swingAngleDeg: 90, baseAngleDeg: 270 },
    ],
    windows: [
      { centerPoint: { x: 0.22, y: 0 }, widthM: 1.6, wallSide: "N" },
      { centerPoint: { x: 0.72, y: 0 }, widthM: 2.0, wallSide: "N" },
      { centerPoint: { x: 1, y: 0.3 }, widthM: 1.5, wallSide: "E" },
    ],
    furniture: [
      { type: "bed_double", relativeRect: { x: 0.02, y: 0.03, width: 0.3, height: 0.42 } },
      { type: "sofa", relativeRect: { x: 0.48, y: 0.3, width: 0.4, height: 0.2 } },
      { type: "kitchen", relativeRect: { x: 0.48, y: 0.02, width: 0.5, height: 0.14 } },
      { type: "unitBath", relativeRect: { x: 0.02, y: 0.62, width: 0.26, height: 0.36 } },
      { type: "toilet", relativeRect: { x: 0.3, y: 0.62, width: 0.18, height: 0.2 } },
      { type: "washstand", relativeRect: { x: 0.3, y: 0.82, width: 0.18, height: 0.16 } },
    ],
  };
}

function layout2DK(areaM2: number): FloorPlanLayout {
  return {
    roomType: "2DK",
    rooms: [
      {
        name: "洋室①",
        relativeRect: { x: 0, y: 0, width: 0.45, height: 0.5 },
        floorColor: COLOR_FLOOR_ROOM,
        areaM2: areaM2 * 0.28,
      },
      {
        name: "洋室②",
        relativeRect: { x: 0.45, y: 0, width: 0.55, height: 0.5 },
        floorColor: COLOR_FLOOR_ROOM,
        areaM2: areaM2 * 0.3,
      },
      {
        name: "DK",
        relativeRect: { x: 0, y: 0.5, width: 0.6, height: 0.5 },
        floorColor: COLOR_FLOOR_LDK,
        areaM2: areaM2 * 0.25,
      },
      {
        name: "UB/WC",
        relativeRect: { x: 0.6, y: 0.5, width: 0.4, height: 0.5 },
        floorColor: COLOR_FLOOR_WET,
        areaM2: areaM2 * 0.17,
      },
    ],
    doors: [
      { hingePoint: { x: 0.45, y: 0.5 }, widthM: 0.8, swingAngleDeg: 90, baseAngleDeg: 90 },
      { hingePoint: { x: 0, y: 0.5 }, widthM: 0.8, swingAngleDeg: 90, baseAngleDeg: 270 },
    ],
    windows: [
      { centerPoint: { x: 0.22, y: 0 }, widthM: 1.4, wallSide: "N" },
      { centerPoint: { x: 0.72, y: 0 }, widthM: 1.4, wallSide: "N" },
      { centerPoint: { x: 1, y: 0.25 }, widthM: 1.2, wallSide: "E" },
      { centerPoint: { x: 0.3, y: 1 }, widthM: 1.6, wallSide: "S" },
    ],
    furniture: [
      { type: "bed_single", relativeRect: { x: 0.02, y: 0.03, width: 0.22, height: 0.3 } },
      { type: "bed_single", relativeRect: { x: 0.47, y: 0.03, width: 0.22, height: 0.3 } },
      { type: "kitchen", relativeRect: { x: 0.02, y: 0.52, width: 0.5, height: 0.14 } },
      { type: "unitBath", relativeRect: { x: 0.62, y: 0.52, width: 0.25, height: 0.35 } },
      { type: "toilet", relativeRect: { x: 0.87, y: 0.52, width: 0.12, height: 0.2 } },
    ],
  };
}

function layout2LDK(areaM2: number): FloorPlanLayout {
  return {
    roomType: "2LDK",
    rooms: [
      {
        name: "洋室①",
        relativeRect: { x: 0, y: 0, width: 0.4, height: 0.5 },
        floorColor: COLOR_FLOOR_ROOM,
        areaM2: areaM2 * 0.22,
      },
      {
        name: "洋室②",
        relativeRect: { x: 0.4, y: 0, width: 0.6, height: 0.45 },
        floorColor: COLOR_FLOOR_ROOM,
        areaM2: areaM2 * 0.25,
      },
      {
        name: "LDK",
        relativeRect: { x: 0, y: 0.5, width: 0.65, height: 0.5 },
        floorColor: COLOR_FLOOR_LDK,
        areaM2: areaM2 * 0.35,
      },
      {
        name: "UB",
        relativeRect: { x: 0.65, y: 0.5, width: 0.2, height: 0.5 },
        floorColor: COLOR_FLOOR_WET,
        areaM2: areaM2 * 0.08,
      },
      {
        name: "WC",
        relativeRect: { x: 0.85, y: 0.5, width: 0.15, height: 0.3 },
        floorColor: COLOR_FLOOR_WET,
        areaM2: areaM2 * 0.04,
      },
      {
        name: "玄関",
        relativeRect: { x: 0.4, y: 0.45, width: 0.45, height: 0.05 },
        floorColor: COLOR_FLOOR_ROOM,
        areaM2: areaM2 * 0.06,
      },
    ],
    doors: [
      { hingePoint: { x: 0, y: 0.5 }, widthM: 0.8, swingAngleDeg: 90, baseAngleDeg: 270 },
      { hingePoint: { x: 0.4, y: 0.45 }, widthM: 0.8, swingAngleDeg: 90, baseAngleDeg: 90 },
      { hingePoint: { x: 0.65, y: 0.5 }, widthM: 0.8, swingAngleDeg: 90, baseAngleDeg: 0 },
    ],
    windows: [
      { centerPoint: { x: 0.2, y: 0 }, widthM: 1.6, wallSide: "N" },
      { centerPoint: { x: 0.7, y: 0 }, widthM: 1.6, wallSide: "N" },
      { centerPoint: { x: 1, y: 0.22 }, widthM: 1.5, wallSide: "E" },
      { centerPoint: { x: 0.32, y: 1 }, widthM: 2.0, wallSide: "S" },
    ],
    furniture: [
      { type: "bed_double", relativeRect: { x: 0.02, y: 0.03, width: 0.26, height: 0.38 } },
      { type: "bed_single", relativeRect: { x: 0.42, y: 0.03, width: 0.22, height: 0.3 } },
      { type: "sofa", relativeRect: { x: 0.02, y: 0.62, width: 0.45, height: 0.2 } },
      { type: "kitchen", relativeRect: { x: 0.02, y: 0.52, width: 0.5, height: 0.14 } },
      { type: "unitBath", relativeRect: { x: 0.67, y: 0.52, width: 0.16, height: 0.44 } },
      { type: "toilet", relativeRect: { x: 0.87, y: 0.52, width: 0.12, height: 0.18 } },
      { type: "washstand", relativeRect: { x: 0.87, y: 0.7, width: 0.12, height: 0.14 } },
    ],
  };
}

// ─── 描画ヘルパー ────────────────────────────────────────────

function drawRoom(
  ctx: CanvasRenderingContext2D,
  room: RoomDefinition,
  drawRect: Rect
): void {
  ctx.fillStyle = room.floorColor;
  ctx.fillRect(drawRect.x, drawRect.y, drawRect.width, drawRect.height);
}

function drawAreaLabel(
  ctx: CanvasRenderingContext2D,
  room: RoomDefinition,
  drawRect: Rect
): void {
  const label = `${room.name}\n${room.areaM2.toFixed(1)}㎡`;
  const cx = drawRect.x + drawRect.width / 2;
  const cy = drawRect.y + drawRect.height / 2;

  ctx.font = "bold 12px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const lines = label.split("\n");
  const lineHeight = 16;
  const padding = 4;
  const maxWidth = Math.max(...lines.map((l) => ctx.measureText(l).width));
  const totalHeight = lines.length * lineHeight;

  // 白背景ラベル
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.fillRect(
    cx - maxWidth / 2 - padding,
    cy - totalHeight / 2 - padding,
    maxWidth + padding * 2,
    totalHeight + padding * 2
  );

  ctx.fillStyle = COLOR_WALL;
  lines.forEach((line, i) => {
    ctx.fillText(
      line,
      cx,
      cy - totalHeight / 2 + i * lineHeight + lineHeight / 2
    );
  });
}

function drawDoor(
  ctx: CanvasRenderingContext2D,
  door: DoorDefinition,
  drawRect: Rect,
  scalePxPerM: number
): void {
  const { hingePoint, widthM, swingAngleDeg, baseAngleDeg } = door;
  const hx = drawRect.x + hingePoint.x * drawRect.width;
  const hy = drawRect.y + hingePoint.y * drawRect.height;
  const radiusPx = widthM * scalePxPerM;

  const startRad = (baseAngleDeg * Math.PI) / 180;
  const endRad = ((baseAngleDeg + swingAngleDeg) * Math.PI) / 180;

  ctx.save();
  ctx.strokeStyle = COLOR_DOOR_SWING;
  ctx.fillStyle = `${COLOR_DOOR_SWING}30`;
  ctx.lineWidth = 1.5;

  // 扇形塗り
  ctx.beginPath();
  ctx.moveTo(hx, hy);
  ctx.arc(hx, hy, radiusPx, startRad, endRad);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 開口部直線（ドア本体）
  ctx.beginPath();
  ctx.moveTo(hx, hy);
  ctx.lineTo(
    hx + Math.cos(startRad) * radiusPx,
    hy + Math.sin(startRad) * radiusPx
  );
  ctx.lineWidth = 2;
  ctx.strokeStyle = COLOR_WALL;
  ctx.stroke();

  ctx.restore();
}

function drawWindow(
  ctx: CanvasRenderingContext2D,
  win: WindowDefinition,
  drawRect: Rect,
  scalePxPerM: number
): void {
  const { centerPoint, widthM, wallSide } = win;
  const cx = drawRect.x + centerPoint.x * drawRect.width;
  const cy = drawRect.y + centerPoint.y * drawRect.height;
  const halfWidthPx = (widthM * scalePxPerM) / 2;
  const lineGap = 4;

  ctx.save();
  ctx.strokeStyle = COLOR_WINDOW_LINE;
  ctx.lineWidth = 2;

  if (wallSide === "N" || wallSide === "S") {
    // 水平壁（上下）
    for (const offset of [-lineGap / 2, lineGap / 2]) {
      ctx.beginPath();
      ctx.moveTo(cx - halfWidthPx, cy + offset);
      ctx.lineTo(cx + halfWidthPx, cy + offset);
      ctx.stroke();
    }
  } else {
    // 垂直壁（左右）
    for (const offset of [-lineGap / 2, lineGap / 2]) {
      ctx.beginPath();
      ctx.moveTo(cx + offset, cy - halfWidthPx);
      ctx.lineTo(cx + offset, cy + halfWidthPx);
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawFurniture(
  ctx: CanvasRenderingContext2D,
  furniture: FurnitureDefinition,
  drawRect: Rect
): void {
  const fr = furniture.relativeRect;
  const x = drawRect.x + fr.x * drawRect.width;
  const y = drawRect.y + fr.y * drawRect.height;
  const w = fr.width * drawRect.width;
  const h = fr.height * drawRect.height;

  ctx.save();
  ctx.fillStyle = COLOR_FURNITURE_FILL;
  ctx.strokeStyle = COLOR_FURNITURE_STROKE;
  ctx.lineWidth = 1;

  switch (furniture.type) {
    case "bed_single":
    case "bed_double": {
      ctx.fillRect(x, y, w, h);
      ctx.strokeRect(x, y, w, h);
      // 枕
      const pillowW = furniture.type === "bed_double" ? w * 0.4 : w * 0.6;
      ctx.fillStyle = "#BCAAA4";
      ctx.fillRect(x + (w - pillowW) / 2, y + h * 0.05, pillowW, h * 0.2);
      break;
    }
    case "sofa": {
      ctx.fillRect(x, y, w, h);
      ctx.strokeRect(x, y, w, h);
      ctx.fillStyle = "#BCAAA4";
      ctx.fillRect(x, y, w, h * 0.3);
      break;
    }
    case "kitchen": {
      ctx.fillRect(x, y, w, h);
      ctx.strokeRect(x, y, w, h);
      // シンク円
      ctx.beginPath();
      ctx.arc(x + w * 0.15, y + h * 0.5, Math.min(w, h) * 0.2, 0, Math.PI * 2);
      ctx.strokeStyle = "#795548";
      ctx.stroke();
      // コンロ
      for (let i = 0; i < 2; i++) {
        ctx.beginPath();
        ctx.arc(
          x + w * 0.55 + i * w * 0.22,
          y + h * 0.5,
          Math.min(w, h) * 0.15,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }
      break;
    }
    case "unitBath": {
      ctx.fillRect(x, y, w, h);
      ctx.strokeRect(x, y, w, h);
      // 浴槽
      ctx.fillStyle = "#B3E5FC";
      ctx.fillRect(x + w * 0.1, y + h * 0.1, w * 0.8, h * 0.8);
      ctx.strokeRect(x + w * 0.1, y + h * 0.1, w * 0.8, h * 0.8);
      break;
    }
    case "toilet": {
      ctx.fillRect(x, y, w, h);
      ctx.strokeRect(x, y, w, h);
      // 便座楕円
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y + h * 0.65, w * 0.35, h * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case "washstand": {
      ctx.fillRect(x, y, w, h);
      ctx.strokeRect(x, y, w, h);
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h / 2, Math.min(w, h) * 0.3, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}

function drawNorthArrow(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  const size = 20;
  ctx.save();
  ctx.fillStyle = COLOR_WALL;
  ctx.strokeStyle = COLOR_WALL;
  ctx.lineWidth = 2;

  // 矢印（上向き）
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.lineTo(x - size * 0.4, y + size * 0.2);
  ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.lineTo(x + size * 0.4, y + size * 0.2);
  ctx.lineTo(x, y);
  ctx.closePath();
  ctx.stroke();

  // "N"ラベル
  ctx.font = "bold 14px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("N", x, y + size * 0.8);

  ctx.restore();
}

function drawScaleBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scalePxPerM: number
): void {
  const barLengthM = 2;
  const barLengthPx = barLengthM * scalePxPerM;

  ctx.save();
  ctx.strokeStyle = COLOR_WALL;
  ctx.fillStyle = COLOR_WALL;
  ctx.lineWidth = 2;
  ctx.font = "11px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";

  // バー本体
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + barLengthPx, y);
  ctx.stroke();

  // 端キャップ
  for (const ex of [x, x + barLengthPx]) {
    ctx.beginPath();
    ctx.moveTo(ex, y - 4);
    ctx.lineTo(ex, y + 4);
    ctx.stroke();
  }

  ctx.fillText(`${barLengthM}m`, x + barLengthPx / 2, y + 5);
  ctx.restore();
}

// ─── メイン描画関数 ──────────────────────────────────────────

/**
 * 平面図をCanvasに描画する
 *
 * @param ctx - CanvasRenderingContext2D
 * @param params - FloorPlanParams
 */
export function renderFloorPlan(
  ctx: CanvasRenderingContext2D,
  params: FloorPlanParams
): void {
  const { roomType, unitAreaM2, scale, origin } = params;
  const layout = getLayoutForRoomType(roomType, unitAreaM2);

  // 1戸の描画サイズ（概算）
  const totalWidthPx = Math.sqrt(unitAreaM2) * scale * 1.4;
  const totalHeightPx = Math.sqrt(unitAreaM2) * scale * 1.0;

  const drawRect: Rect = {
    x: origin.x,
    y: origin.y,
    width: totalWidthPx,
    height: totalHeightPx,
  };

  // 背景クリア
  ctx.clearRect(drawRect.x - 2, drawRect.y - 2, drawRect.width + 4, drawRect.height + 4);

  // 1. 床塗り（部屋ごと）
  for (const room of layout.rooms) {
    const roomRect: Rect = {
      x: drawRect.x + room.relativeRect.x * drawRect.width,
      y: drawRect.y + room.relativeRect.y * drawRect.height,
      width: room.relativeRect.width * drawRect.width,
      height: room.relativeRect.height * drawRect.height,
    };
    drawRoom(ctx, room, roomRect);
  }

  // 2. 家具
  for (const furniture of layout.furniture) {
    drawFurniture(ctx, furniture, drawRect);
  }

  // 3. 窓
  for (const win of layout.windows) {
    drawWindow(ctx, win, drawRect, scale);
  }

  // 4. 内壁（部屋境界）
  ctx.strokeStyle = COLOR_WALL;
  ctx.lineWidth = INNER_WALL_WIDTH;
  for (const room of layout.rooms) {
    const rx = drawRect.x + room.relativeRect.x * drawRect.width;
    const ry = drawRect.y + room.relativeRect.y * drawRect.height;
    const rw = room.relativeRect.width * drawRect.width;
    const rh = room.relativeRect.height * drawRect.height;
    ctx.strokeRect(rx, ry, rw, rh);
  }

  // 5. 開き戸
  for (const door of layout.doors) {
    drawDoor(ctx, door, drawRect, scale);
  }

  // 6. 外壁（最外周）
  ctx.strokeStyle = COLOR_WALL;
  ctx.lineWidth = OUTER_WALL_WIDTH;
  ctx.strokeRect(drawRect.x, drawRect.y, drawRect.width, drawRect.height);

  // 7. 各部屋㎡ラベル
  for (const room of layout.rooms) {
    const roomRect: Rect = {
      x: drawRect.x + room.relativeRect.x * drawRect.width,
      y: drawRect.y + room.relativeRect.y * drawRect.height,
      width: room.relativeRect.width * drawRect.width,
      height: room.relativeRect.height * drawRect.height,
    };
    drawAreaLabel(ctx, room, roomRect);
  }

  // 8. 北方位マーク（左上）
  drawNorthArrow(ctx, drawRect.x + 24, drawRect.y - 36);

  // 9. スケールバー（右下）
  drawScaleBar(
    ctx,
    drawRect.x + drawRect.width - 80,
    drawRect.y + drawRect.height + 12,
    scale
  );
}
