"use client";

import { useEffect, useRef } from "react";
import type { SimulationResult } from "@/types/simulation";

interface SitePlanViewerProps {
  result: SimulationResult;
  landArea: number;
}

function drawSitePlan(
  canvas: HTMLCanvasElement,
  landArea: number,
  buildingArea: number,
  parkingUnits: number,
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

  const pad = 32;
  const innerW = width - pad * 2;
  const innerH = height - pad * 2;

  // 敷地（外周）
  ctx.fillStyle = "#e8e4dc";
  ctx.fillRect(pad, pad, innerW, innerH);
  ctx.strokeStyle = "#4a5c4a";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(pad, pad, innerW, innerH);

  // 前面道路（下辺）
  ctx.fillStyle = "#c0bdb5";
  ctx.fillRect(pad - 20, pad + innerH, innerW + 40, 24);
  ctx.fillStyle = "#a8a49c";
  ctx.font = "11px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("前面道路", width / 2, pad + innerH + 16);

  // 道路境界線ハッチ
  ctx.strokeStyle = "#4a5c4a";
  ctx.lineWidth = 1;
  for (let x = pad; x < pad + innerW; x += 12) {
    ctx.beginPath();
    ctx.moveTo(x, pad + innerH);
    ctx.lineTo(x + 6, pad + innerH + 4);
    ctx.stroke();
  }

  // 建物フットプリント（中央寄り、セットバック考慮）
  const setback = {
    front: innerH * 0.05,
    back: innerH * 0.05,
    left: innerW * 0.06,
    right: innerW * 0.06,
  };

  const bldgRatio = buildingArea / landArea;
  const bldgW = innerW * Math.sqrt(bldgRatio) * 0.95;
  const bldgH = innerH * Math.sqrt(bldgRatio) * 0.95;
  const bldgX = pad + (innerW - bldgW) / 2;
  const bldgY = pad + setback.back + (innerH - setback.front - setback.back - bldgH) / 2;

  // 建物影
  ctx.fillStyle = "rgba(0,0,0,0.1)";
  ctx.fillRect(bldgX + 6, bldgY + 6, bldgW, bldgH);

  // 建物本体
  ctx.fillStyle = "#8b9a8b";
  ctx.fillRect(bldgX, bldgY, bldgW, bldgH);

  // 建物ハッチ（斜線）
  ctx.save();
  ctx.beginPath();
  ctx.rect(bldgX, bldgY, bldgW, bldgH);
  ctx.clip();
  ctx.strokeStyle = "rgba(74,92,74,0.25)";
  ctx.lineWidth = 1;
  for (let i = -bldgH; i < bldgW + bldgH; i += 12) {
    ctx.beginPath();
    ctx.moveTo(bldgX + i, bldgY);
    ctx.lineTo(bldgX + i + bldgH, bldgY + bldgH);
    ctx.stroke();
  }
  ctx.restore();

  // 建物枠
  ctx.strokeStyle = "#2d4a2d";
  ctx.lineWidth = 2;
  ctx.strokeRect(bldgX, bldgY, bldgW, bldgH);

  // 建物ラベル
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 12px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("建物", bldgX + bldgW / 2, bldgY + bldgH / 2 - 6);
  ctx.font = "10px sans-serif";
  ctx.fillText(`${Math.round(buildingArea)}㎡`, bldgX + bldgW / 2, bldgY + bldgH / 2 + 8);

  // 駐車場（前面に配置）
  if (parkingUnits > 0) {
    const parkH = Math.min(innerH * 0.18, 40);
    const parkW = Math.min(innerW * 0.8, parkingUnits * 30);
    const parkX = pad + (innerW - parkW) / 2;
    const parkY = pad + innerH - setback.front - parkH;

    ctx.fillStyle = "#d8d4cc";
    ctx.fillRect(parkX, parkY, parkW, parkH);
    ctx.strokeStyle = "#8b8480";
    ctx.lineWidth = 1;
    ctx.strokeRect(parkX, parkY, parkW, parkH);

    // 駐車枠
    const slotW = parkW / parkingUnits;
    for (let i = 1; i < parkingUnits; i++) {
      ctx.beginPath();
      ctx.moveTo(parkX + i * slotW, parkY);
      ctx.lineTo(parkX + i * slotW, parkY + parkH);
      ctx.stroke();
    }

    ctx.fillStyle = "#5a5450";
    ctx.font = "9px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`駐車場 ${parkingUnits}台`, parkX + parkW / 2, parkY + parkH / 2 + 4);
  }

  // セットバック寸法線
  ctx.strokeStyle = "#8b6f47";
  ctx.lineWidth = 0.5;
  ctx.setLineDash([4, 4]);

  // 前面セットバック
  const sbFrontY = bldgY + bldgH;
  ctx.beginPath();
  ctx.moveTo(pad + innerW * 0.75, sbFrontY);
  ctx.lineTo(pad + innerW * 0.75, pad + innerH);
  ctx.stroke();
  ctx.setLineDash([]);

  // 敷地面積ラベル
  ctx.fillStyle = "#4a5c4a";
  ctx.font = "bold 10px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`敷地: ${landArea}㎡`, pad + 6, pad + 16);

  // 方位記号
  const nx = width - pad + 8;
  const ny = pad + 24;
  ctx.fillStyle = "#4a5c4a";
  ctx.font = "bold 11px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("N", nx, ny - 8);

  ctx.beginPath();
  ctx.moveTo(nx, ny - 4);
  ctx.lineTo(nx + 6, ny + 10);
  ctx.lineTo(nx, ny + 6);
  ctx.lineTo(nx - 6, ny + 10);
  ctx.closePath();
  ctx.fillStyle = "#4a5c4a";
  ctx.fill();
}

export default function SitePlanViewer({ result, landArea }: SitePlanViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const parkingUnits = result.volume.deductions.find((d) =>
    d.label.includes("駐車場"),
  )?.units ?? 0;

  useEffect(() => {
    if (!canvasRef.current) return;
    drawSitePlan(
      canvasRef.current,
      landArea,
      result.volume.maxBuildingArea,
      parkingUnits,
    );
  }, [result, landArea, parkingUnits]);

  return (
    <div
      className="rounded-xl overflow-hidden border"
      style={{ borderColor: "var(--color-border)", backgroundColor: "var(--color-surface)" }}
    >
      {/* ヘッダー */}
      <div
        className="px-4 py-3 border-b flex items-center justify-between"
        style={{ borderColor: "var(--color-border)" }}
      >
        <span className="text-sm font-semibold" style={{ color: "var(--color-primary)" }}>
          配置図（概略）
        </span>
        <div
          className="flex gap-3 text-xs"
          style={{ color: "var(--color-accent)" }}
        >
          <span>敷地: {landArea}㎡</span>
          <span>建築面積: {result.volume.maxBuildingArea}㎡</span>
        </div>
      </div>

      {/* 凡例 */}
      <div
        className="flex gap-4 px-4 py-2 text-xs"
        style={{ backgroundColor: "var(--color-surface-muted)", color: "var(--color-accent)" }}
      >
        <span className="flex items-center gap-1">
          <span
            className="inline-block w-4 h-3 border border-[#2d4a2d]"
            style={{ backgroundColor: "#8b9a8b" }}
          />
          建物フットプリント
        </span>
        <span className="flex items-center gap-1">
          <span
            className="inline-block w-4 h-3 border border-[#8b8480]"
            style={{ backgroundColor: "#d8d4cc" }}
          />
          駐車場
        </span>
        <span>※ 概略イメージ図</span>
      </div>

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
