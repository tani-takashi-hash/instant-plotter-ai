/**
 * elevationRenderer.ts
 * 立面図描画エンジン（Canvas API）
 * Vision Agent (Geometry)
 *
 * 描画仕様:
 * - 構造別階高（木造2.8m・S造3.0m・RC造3.0〜3.2m）
 * - パラペット高800mm
 * - バルコニー手すり1100mm以上
 * - 北側斜線（低層5m・中高層10m基点）
 * - 窓・バルコニーをグリッド配置
 */

import type { DrawingStructureType, ElevationParams } from "@/types/drawing";

// ─── 寸法定数 (m) ────────────────────────────────────────────
const PARAPET_HEIGHT_M = 0.8;
const BALCONY_RAILING_HEIGHT_M = 1.1;
const BALCONY_DEPTH_M = 1.2;
const BALCONY_WIDTH_RATIO = 0.55; // 開口部幅 / 階幅比率

// ─── 色定数 ─────────────────────────────────────────────────
const COLOR_WALL_FILL = "#F5F5F0";
const COLOR_WALL_STROKE = "#333333";
const COLOR_WINDOW_FILL = "#B3D9F7";
const COLOR_WINDOW_STROKE = "#1565C0";
const COLOR_BALCONY_FILL = "#E8F4FD";
const COLOR_BALCONY_STROKE = "#1976D2";
const COLOR_SKYLINE = "#E57373";
const COLOR_GROUND = "#8D6E63";
const COLOR_ROAD = "#BDBDBD";
const COLOR_ANNOTATION = "#333333";

/**
 * 構造種別から階高を返す (m)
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
 * 窓の高さ・幅 (m)
 */
function getWindowDimensions(structure: DrawingStructureType): {
  widthM: number;
  heightM: number;
  sillHeightM: number;
} {
  const floorH = getFloorHeightM(structure);
  return {
    widthM: 1.6,
    heightM: floorH * 0.45,
    sillHeightM: floorH * 0.25,
  };
}

/**
 * 北側斜線を描画
 * 低層: 基点5m / その他: 基点10m, 勾配1.25
 */
function drawNorthSkyline(
  ctx: CanvasRenderingContext2D,
  originX: number,
  groundY: number,
  buildingWidthPx: number,
  scale: number,
  baseM: number
): void {
  const slope = 1.25;
  const basePx = baseM * scale;
  // 斜線の終点高さ: 建物幅/2 × slope + base
  const halfWidthM = (buildingWidthPx / scale) / 2;
  const maxHeightFromBaseM = halfWidthM * slope;
  const maxHeightTotalM = baseM + maxHeightFromBaseM;

  ctx.save();
  ctx.strokeStyle = COLOR_SKYLINE;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([8, 4]);

  // 左から右へ斜め上がる斜線（北側斜線は北側から）
  ctx.beginPath();
  ctx.moveTo(originX, groundY - basePx);
  ctx.lineTo(
    originX + buildingWidthPx,
    groundY - (baseM + (buildingWidthPx / scale) * slope) * scale
  );
  ctx.stroke();

  // ラベル
  ctx.setLineDash([]);
  ctx.fillStyle = COLOR_SKYLINE;
  ctx.font = "11px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`北側斜線 (基点${baseM}m)`, originX + 4, groundY - basePx - 6);

  ctx.restore();
}

/**
 * 階高寸法線を描画
 */
function drawFloorHeightAnnotation(
  ctx: CanvasRenderingContext2D,
  x: number,
  floorBottomY: number,
  floorTopY: number,
  floorHeightM: number,
  floorIndex: number
): void {
  const annotX = x - 36;

  ctx.save();
  ctx.strokeStyle = COLOR_ANNOTATION;
  ctx.fillStyle = COLOR_ANNOTATION;
  ctx.lineWidth = 1;
  ctx.font = "10px sans-serif";
  ctx.textAlign = "right";

  // 寸法線
  ctx.beginPath();
  ctx.moveTo(annotX, floorBottomY);
  ctx.lineTo(annotX, floorTopY);
  ctx.stroke();

  // 端キャップ
  for (const capY of [floorBottomY, floorTopY]) {
    ctx.beginPath();
    ctx.moveTo(annotX - 4, capY);
    ctx.lineTo(annotX + 4, capY);
    ctx.stroke();
  }

  // テキスト
  const midY = (floorBottomY + floorTopY) / 2;
  ctx.fillText(`${floorHeightM * 1000}`, annotX - 2, midY + 3);
  ctx.fillText("mm", annotX - 2, midY + 14);

  // 階番号
  ctx.fillStyle = "#666";
  ctx.textAlign = "left";
  ctx.fillText(`${floorIndex + 1}F`, annotX + 8, midY + 3);

  ctx.restore();
}

/**
 * 立面図をCanvasに描画する
 *
 * @param ctx - CanvasRenderingContext2D
 * @param params - ElevationParams
 */
export function renderElevation(
  ctx: CanvasRenderingContext2D,
  params: ElevationParams
): void {
  const {
    structure,
    floors,
    buildingWidthM,
    roadWidthM,
    northSkylineBaseM,
    scale,
    origin,
  } = params;

  const floorHeightM = getFloorHeightM(structure);
  const buildingHeightM = floorHeightM * floors + PARAPET_HEIGHT_M;
  const buildingWidthPx = buildingWidthM * scale;
  const buildingHeightPx = buildingHeightM * scale;

  const groundY = origin.y + buildingHeightPx + 20;
  const buildingX = origin.x + roadWidthM * scale + 20;
  const buildingTopY = groundY - buildingHeightPx;

  // ─── 地盤・道路 ──────────────────────────────────────────
  ctx.save();
  ctx.fillStyle = COLOR_GROUND;
  ctx.fillRect(origin.x, groundY, buildingX - origin.x + buildingWidthPx + 40, 8);

  ctx.fillStyle = COLOR_ROAD;
  ctx.fillRect(origin.x, groundY + 8, roadWidthM * scale, 16);

  ctx.font = "11px sans-serif";
  ctx.fillStyle = "#555";
  ctx.textAlign = "center";
  ctx.fillText(
    `道路 ${roadWidthM}m`,
    origin.x + (roadWidthM * scale) / 2,
    groundY + 22
  );
  ctx.restore();

  // ─── 北側斜線 ─────────────────────────────────────────────
  drawNorthSkyline(
    ctx,
    buildingX,
    groundY,
    buildingWidthPx,
    scale,
    northSkylineBaseM
  );

  // ─── 外壁 ─────────────────────────────────────────────────
  ctx.save();
  ctx.fillStyle = COLOR_WALL_FILL;
  ctx.fillRect(buildingX, buildingTopY, buildingWidthPx, buildingHeightPx);
  ctx.strokeStyle = COLOR_WALL_STROKE;
  ctx.lineWidth = 2;
  ctx.strokeRect(buildingX, buildingTopY, buildingWidthPx, buildingHeightPx);
  ctx.restore();

  // ─── 各階の窓・バルコニー ──────────────────────────────────
  const winDim = getWindowDimensions(structure);
  const windowCols = Math.max(1, Math.floor(buildingWidthM / 3.5));
  const colWidthM = buildingWidthM / windowCols;

  for (let f = 0; f < floors; f++) {
    const floorBottomY = groundY - f * floorHeightM * scale;
    const floorTopY = floorBottomY - floorHeightM * scale;

    // 寸法注釈
    drawFloorHeightAnnotation(
      ctx,
      buildingX,
      floorBottomY,
      floorTopY,
      floorHeightM,
      f
    );

    // 各列に窓・バルコニー配置
    for (let col = 0; col < windowCols; col++) {
      const colCenterX =
        buildingX + (col + 0.5) * colWidthM * scale;

      // バルコニー（2階以上・南側想定）
      if (f > 0) {
        const balconyWidthPx = colWidthM * BALCONY_WIDTH_RATIO * scale;
        const balconyX = colCenterX - balconyWidthPx / 2;
        const balconyTopY = floorBottomY - BALCONY_RAILING_HEIGHT_M * scale;
        const balconyDepthPx = BALCONY_DEPTH_M * scale * 0.15; // 立面での奥行き表現

        ctx.save();
        ctx.fillStyle = COLOR_BALCONY_FILL;
        ctx.strokeStyle = COLOR_BALCONY_STROKE;
        ctx.lineWidth = 1.5;

        // バルコニースラブ
        ctx.fillRect(balconyX, floorBottomY, balconyWidthPx, balconyDepthPx);
        ctx.strokeRect(balconyX, floorBottomY, balconyWidthPx, balconyDepthPx);

        // 手すり
        ctx.beginPath();
        ctx.moveTo(balconyX, balconyTopY);
        ctx.lineTo(balconyX + balconyWidthPx, balconyTopY);
        ctx.stroke();

        // 手すり縦格子
        const gridCount = Math.floor(balconyWidthPx / 12);
        for (let g = 0; g <= gridCount; g++) {
          const gx = balconyX + (g / gridCount) * balconyWidthPx;
          ctx.beginPath();
          ctx.moveTo(gx, balconyTopY);
          ctx.lineTo(gx, floorBottomY);
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }

        ctx.restore();
      }

      // 窓
      const winWidthPx = winDim.widthM * scale;
      const winHeightPx = winDim.heightM * scale;
      const winX = colCenterX - winWidthPx / 2;
      const winY = floorTopY + winDim.sillHeightM * scale;

      ctx.save();
      ctx.fillStyle = COLOR_WINDOW_FILL;
      ctx.strokeStyle = COLOR_WINDOW_STROKE;
      ctx.lineWidth = 1.5;
      ctx.fillRect(winX, winY, winWidthPx, winHeightPx);
      ctx.strokeRect(winX, winY, winWidthPx, winHeightPx);

      // 窓十字桟
      ctx.beginPath();
      ctx.moveTo(winX + winWidthPx / 2, winY);
      ctx.lineTo(winX + winWidthPx / 2, winY + winHeightPx);
      ctx.moveTo(winX, winY + winHeightPx / 2);
      ctx.lineTo(winX + winWidthPx, winY + winHeightPx / 2);
      ctx.lineWidth = 0.8;
      ctx.stroke();

      ctx.restore();
    }
  }

  // ─── パラペット ───────────────────────────────────────────
  const parapetY = buildingTopY;
  const parapetHeightPx = PARAPET_HEIGHT_M * scale;

  ctx.save();
  ctx.fillStyle = "#E0E0DB";
  ctx.strokeStyle = COLOR_WALL_STROKE;
  ctx.lineWidth = 2;
  ctx.fillRect(buildingX, parapetY, buildingWidthPx, parapetHeightPx);
  ctx.strokeRect(buildingX, parapetY, buildingWidthPx, parapetHeightPx);

  ctx.font = "10px sans-serif";
  ctx.fillStyle = COLOR_ANNOTATION;
  ctx.textAlign = "left";
  ctx.fillText(
    `PH ${PARAPET_HEIGHT_M * 1000}mm`,
    buildingX + buildingWidthPx + 6,
    parapetY + parapetHeightPx / 2 + 4
  );
  ctx.restore();

  // ─── GL・建物高さ寸法線 ───────────────────────────────────
  ctx.save();
  ctx.strokeStyle = COLOR_ANNOTATION;
  ctx.fillStyle = COLOR_ANNOTATION;
  ctx.lineWidth = 1;
  ctx.font = "11px sans-serif";
  ctx.textAlign = "left";
  ctx.setLineDash([4, 3]);

  // GL線
  ctx.beginPath();
  ctx.moveTo(origin.x, groundY);
  ctx.lineTo(buildingX + buildingWidthPx + 60, groundY);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillText("GL±0", buildingX + buildingWidthPx + 4, groundY + 4);

  // 建物最高高さ
  const totalHeightM = floorHeightM * floors + PARAPET_HEIGHT_M;
  ctx.fillText(
    `最高高 ${totalHeightM.toFixed(1)}m`,
    buildingX + buildingWidthPx + 4,
    buildingTopY + 4
  );

  ctx.restore();
}
