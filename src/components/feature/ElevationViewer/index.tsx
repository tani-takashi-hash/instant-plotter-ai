"use client";

import { useEffect, useRef, useState } from "react";
import type { SimulationResult } from "@/types/simulation";

type Direction = "south" | "north" | "east" | "west";

interface ElevationViewerProps {
  result: SimulationResult;
}

const DIRECTION_LABELS: Record<Direction, string> = {
  south: "南立面",
  north: "北立面",
  east: "東立面",
  west: "西立面",
};

const DIRECTIONS: Direction[] = ["south", "north", "east", "west"];

function drawElevation(
  canvas: HTMLCanvasElement,
  floors: number,
  unitsPerFloor: number,
  direction: Direction,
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

  const padX = 32;
  const padTop = 16;
  const padBottom = 32;
  const groundY = height - padBottom;

  const bldgW = width - padX * 2;
  const floorH = Math.min(50, (groundY - padTop) / floors);
  const bldgH = floorH * floors;
  const bldgX = padX;
  const bldgY = groundY - bldgH;

  // 空のグラデーション
  const skyGrad = ctx.createLinearGradient(0, 0, 0, bldgY);
  skyGrad.addColorStop(0, "#d4e8f8");
  skyGrad.addColorStop(1, "#edf5fc");
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, groundY);

  // 地面
  ctx.fillStyle = "#c8c4b8";
  ctx.fillRect(0, groundY, width, padBottom);
  ctx.fillStyle = "#b0ac9e";
  ctx.fillRect(0, groundY, width, 2);

  // 建物シルエット
  const wallGrad = ctx.createLinearGradient(bldgX, 0, bldgX + bldgW, 0);
  if (direction === "south") {
    wallGrad.addColorStop(0, "#d4dcd4");
    wallGrad.addColorStop(1, "#c0c8c0");
  } else if (direction === "north") {
    wallGrad.addColorStop(0, "#b8c0b8");
    wallGrad.addColorStop(1, "#a8b0a8");
  } else {
    wallGrad.addColorStop(0, "#c8d0c8");
    wallGrad.addColorStop(1, "#b8c0b8");
  }
  ctx.fillStyle = wallGrad;
  ctx.fillRect(bldgX, bldgY, bldgW, bldgH);

  // 屋上パラペット
  ctx.fillStyle = "#8b9a8b";
  ctx.fillRect(bldgX - 4, bldgY - 6, bldgW + 8, 8);

  // 外壁線
  ctx.strokeStyle = "#4a5c4a";
  ctx.lineWidth = 2;
  ctx.strokeRect(bldgX, bldgY, bldgW, bldgH);

  // 各階の窓
  const cols = Math.max(2, Math.min(unitsPerFloor, 6));
  const windowW = Math.min(40, (bldgW / cols) * 0.55);
  const windowH = floorH * 0.45;
  const windowY = (floorH - windowH) / 2;

  for (let f = 0; f < floors; f++) {
    const floorTopY = bldgY + f * floorH;

    // 階境界線
    ctx.strokeStyle = "#7a8a7a";
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(bldgX, floorTopY + floorH);
    ctx.lineTo(bldgX + bldgW, floorTopY + floorH);
    ctx.stroke();

    // 窓
    for (let c = 0; c < cols; c++) {
      const colW = bldgW / cols;
      const wx = bldgX + c * colW + (colW - windowW) / 2;
      const wy = floorTopY + windowY;

      // 窓サッシ
      ctx.fillStyle = "#90c4e0";
      ctx.fillRect(wx, wy, windowW, windowH);

      // 窓反射
      ctx.fillStyle = "rgba(255,255,255,0.5)";
      ctx.fillRect(wx + 2, wy + 2, windowW / 2 - 3, windowH / 2 - 3);

      // 窓枠
      ctx.strokeStyle = "#4a7a9a";
      ctx.lineWidth = 1;
      ctx.strokeRect(wx, wy, windowW, windowH);

      // 縦桟
      ctx.beginPath();
      ctx.moveTo(wx + windowW / 2, wy);
      ctx.lineTo(wx + windowW / 2, wy + windowH);
      ctx.stroke();

      // 横桟
      ctx.beginPath();
      ctx.moveTo(wx, wy + windowH / 2);
      ctx.lineTo(wx + windowW, wy + windowH / 2);
      ctx.stroke();
    }

    // 階数ラベル（左端）
    ctx.fillStyle = "#4a5c4a";
    ctx.font = `${Math.min(10, floorH * 0.4)}px sans-serif`;
    ctx.textAlign = "right";
    ctx.fillText(`${floors - f}F`, bldgX - 4, floorTopY + floorH / 2 + 4);
  }

  // 地面ライン
  ctx.strokeStyle = "#4a5c4a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX - 20, groundY);
  ctx.lineTo(width - padX + 20, groundY);
  ctx.stroke();

  // GL表示
  ctx.fillStyle = "#4a5c4a";
  ctx.font = "9px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("GL", padX - 28, groundY + 10);

  // 方位ラベル
  ctx.fillStyle = "rgba(74,92,74,0.7)";
  ctx.font = "bold 11px sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(DIRECTION_LABELS[direction], width - 8, 20);
}

export default function ElevationViewer({ result }: ElevationViewerProps) {
  const [activeDir, setActiveDir] = useState<Direction>("south");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const floors = result.volume.floors;
  const unitsPerFloor = Math.ceil(result.volume.effectiveUnits / floors);

  useEffect(() => {
    if (!canvasRef.current) return;
    drawElevation(canvasRef.current, floors, unitsPerFloor, activeDir);
  }, [activeDir, floors, unitsPerFloor]);

  return (
    <div
      className="rounded-xl overflow-hidden border"
      style={{ borderColor: "var(--color-border)", backgroundColor: "var(--color-surface)" }}
    >
      {/* タブ */}
      <div
        className="flex border-b px-4 pt-3 gap-1 overflow-x-auto"
        style={{ borderColor: "var(--color-border)" }}
      >
        {DIRECTIONS.map((dir) => (
          <button
            key={dir}
            type="button"
            onClick={() => setActiveDir(dir)}
            className="shrink-0 rounded-t-md px-3 py-1.5 text-sm font-medium transition-colors"
            style={{
              backgroundColor:
                activeDir === dir ? "var(--color-primary)" : "transparent",
              color: activeDir === dir ? "#ffffff" : "var(--color-accent)",
            }}
          >
            {DIRECTION_LABELS[dir]}
          </button>
        ))}
      </div>

      {/* 情報バー */}
      <div
        className="flex gap-4 px-4 py-2 text-xs"
        style={{ backgroundColor: "var(--color-surface-muted)", color: "var(--color-accent)" }}
      >
        <span>{floors}階建て</span>
        <span>軒高 約{floors * 3}m（3m/階で概算）</span>
        <span>※ 概略イメージ図</span>
      </div>

      {/* Canvas */}
      <div className="relative" style={{ paddingBottom: "50%" }}>
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full"
          style={{ display: "block" }}
        />
      </div>
    </div>
  );
}
