/**
 * sitePlanRenderer.ts
 * 配置図描画エンジン（Canvas API）
 * Vision Agent (Geometry)
 *
 * 描画仕様:
 * - 敷地境界線（黒点線）
 * - 建物を北側に寄せて配置
 * - 道路側に駐車場（2.5m×5.0m・白線区画）
 * - 駐輪場（1台1.5㎡・戸数×1台）
 * - ゴミ置き場・アプローチ
 * - 北方向矢印・道路表示
 */

import type { BuildingPlacement, Rect, SitePlanParams } from "@/types/drawing";

// ─── 色定数 ─────────────────────────────────────────────────
const COLOR_SITE_BG = "#F9F6EF";          // 敷地背景（明るい土色）
const COLOR_BUILDING_FILL = "#E0D8C8";    // 建物塗り
const COLOR_BUILDING_STROKE = "#333333";  // 建物輪郭
const COLOR_BOUNDARY = "#333333";         // 敷地境界線
const COLOR_PARKING_LINE = "#FFFFFF";     // 駐車区画白線
const COLOR_PARKING_FILL = "#D8D8D0";     // 駐車場舗装
const COLOR_BICYCLE_FILL = "#C8DCC8";     // 駐輪場
const COLOR_GARBAGE_FILL = "#D8C8A8";     // ゴミ置き場
const COLOR_ROAD = "#C8C8C0";             // 道路
const COLOR_APPROACH = "#E8E0D0";         // アプローチ
const COLOR_ANNOTATION = "#333333";       // 注釈文字
const COLOR_SETBACK_LINE = "#AAAAAA";     // セットバック補助線

/**
 * 建物ハッチング（斜線）を描画
 */
function drawBuildingHatch(
  ctx: CanvasRenderingContext2D,
  rect: Rect
): void {
  ctx.save();
  ctx.strokeStyle = "#B0A898";
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  const step = 8;
  for (let i = -rect.height; i < rect.width + rect.height; i += step) {
    ctx.moveTo(rect.x + i, rect.y);
    ctx.lineTo(rect.x + i + rect.height, rect.y + rect.height);
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * 駐車スペースを描画（白線区画）
 */
function drawParkingSpace(
  ctx: CanvasRenderingContext2D,
  rect: Rect,
  index: number
): void {
  ctx.save();

  // 舗装
  ctx.fillStyle = COLOR_PARKING_FILL;
  ctx.fillRect(rect.x, rect.y, rect.width, rect.height);

  // 区画線
  ctx.strokeStyle = COLOR_PARKING_LINE;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(rect.x, rect.y, rect.width, rect.height);

  // ナンバリング
  ctx.fillStyle = COLOR_PARKING_LINE;
  ctx.font = "bold 11px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(
    `P${index + 1}`,
    rect.x + rect.width / 2,
    rect.y + rect.height / 2
  );

  ctx.restore();
}

/**
 * 駐輪場を描画
 */
function drawBicycleParking(
  ctx: CanvasRenderingContext2D,
  rect: Rect,
  unitCount: number
): void {
  ctx.save();
  ctx.fillStyle = COLOR_BICYCLE_FILL;
  ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
  ctx.strokeStyle = COLOR_ANNOTATION;
  ctx.lineWidth = 1;
  ctx.strokeRect(rect.x, rect.y, rect.width, rect.height);

  // 自転車ラック線（縦）
  const rackCount = Math.min(unitCount, Math.floor(rect.width / 8));
  if (rackCount > 1) {
    for (let i = 1; i < rackCount; i++) {
      const lx = rect.x + (i / rackCount) * rect.width;
      ctx.beginPath();
      ctx.moveTo(lx, rect.y);
      ctx.lineTo(lx, rect.y + rect.height);
      ctx.lineWidth = 0.5;
      ctx.strokeStyle = "#7A9A7A";
      ctx.stroke();
    }
  }

  ctx.fillStyle = COLOR_ANNOTATION;
  ctx.font = "10px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(
    `駐輪場 ${unitCount}台`,
    rect.x + rect.width / 2,
    rect.y + rect.height / 2
  );

  ctx.restore();
}

/**
 * ゴミ置き場を描画
 */
function drawGarbageArea(
  ctx: CanvasRenderingContext2D,
  rect: Rect
): void {
  ctx.save();
  ctx.fillStyle = COLOR_GARBAGE_FILL;
  ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
  ctx.strokeStyle = COLOR_ANNOTATION;
  ctx.lineWidth = 1;
  ctx.strokeRect(rect.x, rect.y, rect.width, rect.height);

  ctx.fillStyle = COLOR_ANNOTATION;
  ctx.font = "9px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("ゴミ", rect.x + rect.width / 2, rect.y + rect.height / 2);

  ctx.restore();
}

/**
 * 寸法注釈を描画（水平）
 */
function drawDimensionH(
  ctx: CanvasRenderingContext2D,
  x1: number,
  x2: number,
  y: number,
  labelM: number
): void {
  ctx.save();
  ctx.strokeStyle = COLOR_ANNOTATION;
  ctx.fillStyle = COLOR_ANNOTATION;
  ctx.lineWidth = 0.8;
  ctx.font = "10px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "bottom";

  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x2, y);
  ctx.stroke();

  for (const ex of [x1, x2]) {
    ctx.beginPath();
    ctx.moveTo(ex, y - 3);
    ctx.lineTo(ex, y + 3);
    ctx.stroke();
  }

  ctx.fillText(`${labelM.toFixed(1)}m`, (x1 + x2) / 2, y - 2);
  ctx.restore();
}

/**
 * 寸法注釈を描画（垂直）
 */
function drawDimensionV(
  ctx: CanvasRenderingContext2D,
  x: number,
  y1: number,
  y2: number,
  labelM: number
): void {
  ctx.save();
  ctx.strokeStyle = COLOR_ANNOTATION;
  ctx.fillStyle = COLOR_ANNOTATION;
  ctx.lineWidth = 0.8;
  ctx.font = "10px sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";

  ctx.beginPath();
  ctx.moveTo(x, y1);
  ctx.lineTo(x, y2);
  ctx.stroke();

  for (const ey of [y1, y2]) {
    ctx.beginPath();
    ctx.moveTo(x - 3, ey);
    ctx.lineTo(x + 3, ey);
    ctx.stroke();
  }

  ctx.fillText(`${labelM.toFixed(1)}m`, x + 4, (y1 + y2) / 2);
  ctx.restore();
}

/**
 * 北方向矢印を描画
 */
function drawNorthArrow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number
): void {
  const size = 22;
  ctx.save();

  // 円
  ctx.beginPath();
  ctx.arc(cx, cy, size, 0, Math.PI * 2);
  ctx.strokeStyle = COLOR_ANNOTATION;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // 矢印（上向き = 北）
  ctx.fillStyle = COLOR_ANNOTATION;
  ctx.beginPath();
  ctx.moveTo(cx, cy - size + 4);
  ctx.lineTo(cx - 6, cy + size * 0.3);
  ctx.lineTo(cx, cy);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.moveTo(cx, cy - size + 4);
  ctx.lineTo(cx + 6, cy + size * 0.3);
  ctx.lineTo(cx, cy);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = COLOR_ANNOTATION;
  ctx.lineWidth = 0.8;
  ctx.stroke();

  // "N"
  ctx.fillStyle = COLOR_ANNOTATION;
  ctx.font = "bold 11px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("N", cx, cy - size - 10);

  ctx.restore();
}

/**
 * 配置図をCanvasに描画する
 *
 * @param ctx - CanvasRenderingContext2D
 * @param params - SitePlanParams
 */
export function renderSitePlan(
  ctx: CanvasRenderingContext2D,
  params: SitePlanParams
): void {
  const { site, building, placement, scale, origin } = params;
  const { buildingRect, siteRect, parkingSpaces, bicycleParkingRect, garbageRect, setbacks } =
    placement;

  // オフセット補正（originに合わせる）
  const offsetX = origin.x - siteRect.x;
  const offsetY = origin.y - siteRect.y;

  function shifted(rect: Rect): Rect {
    return { ...rect, x: rect.x + offsetX, y: rect.y + offsetY };
  }

  const sSite = shifted(siteRect);
  const sBuilding = shifted(buildingRect);
  const sParkings = parkingSpaces.map(shifted);
  const sBicycle = shifted(bicycleParkingRect);
  const sGarbage = shifted(garbageRect);

  // ─── 道路 ────────────────────────────────────────────────
  const roadWidthPx = site.roadWidthM * scale;
  ctx.fillStyle = COLOR_ROAD;

  switch (site.roadDirection) {
    case "S":
      ctx.fillRect(sSite.x, sSite.y + sSite.height, sSite.width, roadWidthPx);
      break;
    case "N":
      ctx.fillRect(sSite.x, sSite.y - roadWidthPx, sSite.width, roadWidthPx);
      break;
    case "E":
      ctx.fillRect(sSite.x + sSite.width, sSite.y, roadWidthPx, sSite.height);
      break;
    case "W":
      ctx.fillRect(sSite.x - roadWidthPx, sSite.y, roadWidthPx, sSite.height);
      break;
  }

  // 道路ラベル
  ctx.fillStyle = "#666";
  ctx.font = "11px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  switch (site.roadDirection) {
    case "S":
      ctx.fillText(
        `道路 W=${site.roadWidthM}m`,
        sSite.x + sSite.width / 2,
        sSite.y + sSite.height + roadWidthPx / 2
      );
      break;
    case "N":
      ctx.fillText(
        `道路 W=${site.roadWidthM}m`,
        sSite.x + sSite.width / 2,
        sSite.y - roadWidthPx / 2
      );
      break;
  }

  // ─── 敷地背景 ─────────────────────────────────────────────
  ctx.fillStyle = COLOR_SITE_BG;
  ctx.fillRect(sSite.x, sSite.y, sSite.width, sSite.height);

  // アプローチ（道路側）
  ctx.fillStyle = COLOR_APPROACH;
  const approachDepthPx = 1.5 * scale;
  switch (site.roadDirection) {
    case "S":
      ctx.fillRect(sSite.x, sSite.y + sSite.height - approachDepthPx, sSite.width, approachDepthPx);
      break;
    case "N":
      ctx.fillRect(sSite.x, sSite.y, sSite.width, approachDepthPx);
      break;
    case "E":
      ctx.fillRect(sSite.x + sSite.width - approachDepthPx, sSite.y, approachDepthPx, sSite.height);
      break;
    case "W":
      ctx.fillRect(sSite.x, sSite.y, approachDepthPx, sSite.height);
      break;
  }

  // ─── セットバック補助線 ───────────────────────────────────
  ctx.save();
  ctx.strokeStyle = COLOR_SETBACK_LINE;
  ctx.lineWidth = 0.8;
  ctx.setLineDash([4, 4]);

  // 北側
  ctx.beginPath();
  ctx.moveTo(sSite.x, sSite.y + setbacks.north * scale);
  ctx.lineTo(sSite.x + sSite.width, sSite.y + setbacks.north * scale);
  ctx.stroke();
  // 南側
  ctx.beginPath();
  ctx.moveTo(sSite.x, sSite.y + sSite.height - setbacks.south * scale);
  ctx.lineTo(sSite.x + sSite.width, sSite.y + sSite.height - setbacks.south * scale);
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.restore();

  // ─── 駐車場 ───────────────────────────────────────────────
  sParkings.forEach((p, i) => {
    drawParkingSpace(ctx, p, i);
  });

  // ─── 駐輪場 ───────────────────────────────────────────────
  drawBicycleParking(ctx, sBicycle, building.totalUnits);

  // ─── ゴミ置き場 ───────────────────────────────────────────
  drawGarbageArea(ctx, sGarbage);

  // ─── 建物（ハッチング）────────────────────────────────────
  ctx.save();
  ctx.beginPath();
  ctx.rect(sBuilding.x, sBuilding.y, sBuilding.width, sBuilding.height);
  ctx.clip();
  ctx.fillStyle = COLOR_BUILDING_FILL;
  ctx.fillRect(sBuilding.x, sBuilding.y, sBuilding.width, sBuilding.height);
  drawBuildingHatch(ctx, sBuilding);
  ctx.restore();

  ctx.strokeStyle = COLOR_BUILDING_STROKE;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(sBuilding.x, sBuilding.y, sBuilding.width, sBuilding.height);

  // 建物ラベル
  ctx.fillStyle = COLOR_ANNOTATION;
  ctx.font = "bold 12px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(
    `${building.floors}F / ${building.totalUnits}戸`,
    sBuilding.x + sBuilding.width / 2,
    sBuilding.y + sBuilding.height / 2
  );

  // ─── 敷地境界線（黒点線・最前面）───────────────────────────
  ctx.save();
  ctx.strokeStyle = COLOR_BOUNDARY;
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 4]);
  ctx.strokeRect(sSite.x, sSite.y, sSite.width, sSite.height);
  ctx.setLineDash([]);
  ctx.restore();

  // ─── 寸法線 ───────────────────────────────────────────────
  drawDimensionH(
    ctx,
    sSite.x,
    sSite.x + sSite.width,
    sSite.y - 18,
    site.widthM
  );
  drawDimensionV(
    ctx,
    sSite.x + sSite.width + 18,
    sSite.y,
    sSite.y + sSite.height,
    site.depthM
  );

  // ─── 北方向矢印 ───────────────────────────────────────────
  drawNorthArrow(
    ctx,
    sSite.x + sSite.width + 50,
    sSite.y + 34
  );

  // ─── スケールバー ─────────────────────────────────────────
  const barLengthM = 5;
  const barLengthPx = barLengthM * scale;
  const barX = sSite.x;
  const barY = sSite.y + sSite.height + (site.roadDirection === "S" ? roadWidthPx + 12 : 20);

  ctx.save();
  ctx.strokeStyle = COLOR_ANNOTATION;
  ctx.fillStyle = COLOR_ANNOTATION;
  ctx.lineWidth = 2;
  ctx.font = "11px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";

  ctx.beginPath();
  ctx.moveTo(barX, barY);
  ctx.lineTo(barX + barLengthPx, barY);
  ctx.stroke();

  for (const ex of [barX, barX + barLengthPx / 2, barX + barLengthPx]) {
    ctx.beginPath();
    ctx.moveTo(ex, barY - 4);
    ctx.lineTo(ex, barY + 4);
    ctx.stroke();
  }

  ctx.fillText("0", barX, barY + 5);
  ctx.fillText(`${barLengthM / 2}m`, barX + barLengthPx / 2, barY + 5);
  ctx.fillText(`${barLengthM}m`, barX + barLengthPx, barY + 5);

  ctx.restore();
}
