"use client";

import { useEffect, useRef, useState } from "react";
import type { FloorPlan } from "@/types/simulation";

interface FloorPlanViewerProps {
  floorPlans: FloorPlan[];
}

const UNIT_COLORS: Record<string, string> = {
  "1R": "#d4e6d4",
  "1K": "#c8dfc8",
  "1DK": "#b8d4b8",
  "1LDK": "#a8c8a8",
  "2DK": "#98bc98",
  "2LDK": "#88b088",
};

function drawFloorPlan(
  canvas: HTMLCanvasElement,
  floorPlan: FloorPlan,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const dpr = window.devicePixelRatio || 1;
  const width = canvas.offsetWidth;
  const height = canvas.offsetHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.scale(dpr, dpr);

  ctx.clearRect(0, 0, width, height);

  const padding = 24;
  const drawWidth = width - padding * 2;
  const drawHeight = height - padding * 2;

  const { gridCols, gridRows, units } = floorPlan;
  if (gridCols === 0 || gridRows === 0) return;

  const cellW = drawWidth / gridCols;
  const cellH = drawHeight / gridRows;

  // 廊下（共用部）
  ctx.fillStyle = "#f0ede8";
  ctx.fillRect(padding, padding + drawHeight - 18, drawWidth, 18);
  ctx.strokeStyle = "#c8c4be";
  ctx.lineWidth = 1;
  ctx.strokeRect(padding, padding + drawHeight - 18, drawWidth, 18);
  ctx.fillStyle = "#8b6f47";
  ctx.font = "10px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("共用廊下", padding + drawWidth / 2, padding + drawHeight - 6);

  // 各部屋
  for (const unit of units) {
    const x = padding + unit.col * cellW;
    const y = padding + unit.row * cellH;
    const w = cellW * unit.colSpan;
    const h = (drawHeight - 18) / gridRows;

    const baseColor = UNIT_COLORS[unit.type] ?? "#c8dfc8";

    // 壁（外枠）
    ctx.fillStyle = "#4a5c4a";
    ctx.fillRect(x, y, w, h);

    // 室内
    ctx.fillStyle = baseColor;
    const wallThick = 4;
    ctx.fillRect(x + wallThick, y + wallThick, w - wallThick * 2, h - wallThick * 2);

    // 窓（上辺）
    ctx.fillStyle = "#90c4e0";
    ctx.fillRect(x + w * 0.2, y + wallThick, w * 0.6, 8);
    ctx.strokeStyle = "#60a0c0";
    ctx.lineWidth = 1;
    ctx.strokeRect(x + w * 0.2, y + wallThick, w * 0.6, 8);

    // バルコニー（下辺）
    ctx.fillStyle = "#e8f4e8";
    ctx.fillRect(x + wallThick, y + h - wallThick - 18, w - wallThick * 2, 14);
    ctx.strokeStyle = "#4a5c4a";
    ctx.lineWidth = 0.5;
    ctx.strokeRect(x + wallThick, y + h - wallThick - 18, w - wallThick * 2, 14);

    // ラベル
    ctx.fillStyle = "#2d2d2d";
    ctx.font = `bold ${Math.min(13, cellW / 5)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(unit.type, x + w / 2, y + h / 2 - 8);

    ctx.fillStyle = "#5a7a5a";
    ctx.font = `${Math.min(11, cellW / 6)}px sans-serif`;
    ctx.fillText(`${unit.area}㎡`, x + w / 2, y + h / 2 + 8);

    // 部屋番号
    ctx.fillStyle = "#8b6f47";
    ctx.font = `9px sans-serif`;
    ctx.textAlign = "left";
    ctx.fillText(unit.id, x + wallThick + 4, y + wallThick + 12);
  }

  // 方位記号（北）
  ctx.fillStyle = "#4a5c4a";
  ctx.font = "bold 11px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("N", width - 18, 22);
  ctx.beginPath();
  ctx.moveTo(width - 18, 26);
  ctx.lineTo(width - 13, 36);
  ctx.lineTo(width - 18, 34);
  ctx.lineTo(width - 23, 36);
  ctx.closePath();
  ctx.fillStyle = "#4a5c4a";
  ctx.fill();
}

export default function FloorPlanViewer({ floorPlans }: FloorPlanViewerProps) {
  const [activeFloor, setActiveFloor] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current || floorPlans.length === 0) return;
    const plan = floorPlans[activeFloor];
    if (!plan) return;
    drawFloorPlan(canvasRef.current, plan);
  }, [activeFloor, floorPlans]);

  if (floorPlans.length === 0) {
    return (
      <div
        className="rounded-xl p-8 text-center"
        style={{ backgroundColor: "var(--color-surface-muted)", color: "var(--color-accent)" }}
      >
        間取りデータがありません
      </div>
    );
  }

  const currentPlan = floorPlans[activeFloor];

  return (
    <div
      className="rounded-xl overflow-hidden border"
      style={{ borderColor: "var(--color-border)", backgroundColor: "var(--color-surface)" }}
    >
      {/* タブ */}
      <div
        className="flex overflow-x-auto border-b px-4 pt-3 gap-1"
        style={{ borderColor: "var(--color-border)" }}
      >
        {floorPlans.map((plan, i) => (
          <button
            key={plan.floor}
            type="button"
            onClick={() => setActiveFloor(i)}
            className="shrink-0 rounded-t-md px-3 py-1.5 text-sm font-medium transition-colors"
            style={{
              backgroundColor:
                activeFloor === i ? "var(--color-primary)" : "transparent",
              color:
                activeFloor === i ? "#ffffff" : "var(--color-accent)",
              borderBottom: activeFloor === i ? "2px solid var(--color-primary)" : "none",
            }}
          >
            {plan.floor}F
          </button>
        ))}
      </div>

      {/* 情報バー */}
      {currentPlan && (
        <div
          className="flex gap-4 px-4 py-2 text-xs"
          style={{ backgroundColor: "var(--color-surface-muted)", color: "var(--color-accent)" }}
        >
          <span>{currentPlan.floor}階</span>
          <span>{currentPlan.units.length}戸</span>
          <span>延床 約{Math.round(currentPlan.totalArea)}㎡</span>
        </div>
      )}

      {/* Canvas */}
      <div className="relative" style={{ paddingBottom: "60%" }}>
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full"
          style={{ display: "block" }}
        />
      </div>
    </div>
  );
}
