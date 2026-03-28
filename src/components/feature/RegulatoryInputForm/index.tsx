"use client";

import { useState } from "react";
import type { FloorPlanType, RegulatoryInput, StructureType, ZoningType } from "@/types/simulation";
import {
  FLOOR_PLAN_TYPE_INFO,
  STRUCTURE_TYPE_INFO,
  ZONING_TYPES,
} from "@/types/simulation";

interface RegulatoryInputFormProps {
  initialValues?: Partial<RegulatoryInput>;
  onBack: () => void;
  onSubmit: (data: RegulatoryInput) => void;
}

const inputClass =
  "w-full rounded-md border px-3 py-2 text-sm outline-none transition-colors focus:border-[#4a5c4a] focus:ring-1 focus:ring-[#4a5c4a]";
const labelClass = "block text-sm font-medium mb-1";
const fieldClass = "flex flex-col gap-1";

const ZONING_TYPE_KEYS = Object.keys(ZONING_TYPES) as ZoningType[];
const FLOOR_PLAN_KEYS = Object.keys(FLOOR_PLAN_TYPE_INFO) as FloorPlanType[];
const STRUCTURE_KEYS = Object.keys(STRUCTURE_TYPE_INFO) as StructureType[];

export default function RegulatoryInputForm({
  initialValues,
  onBack,
  onSubmit,
}: RegulatoryInputFormProps) {
  const [zoningType, setZoningType] = useState<ZoningType>(
    initialValues?.zoningType ?? "first_mid_high_rise",
  );
  const [roadWidth, setRoadWidth] = useState(
    initialValues?.roadWidth?.toString() ?? "4",
  );
  const [floorPlanType, setFloorPlanType] = useState<FloorPlanType>(
    initialValues?.floorPlanType ?? "1K",
  );
  const [parkingObligationRate, setParkingObligationRate] = useState(
    initialValues?.parkingObligationRate?.toString() ?? "0",
  );
  const [parkingAreaPerUnit, setParkingAreaPerUnit] = useState(
    initialValues?.parkingAreaPerUnit?.toString() ?? "25",
  );
  const [structureType, setStructureType] = useState<StructureType>(
    initialValues?.structureType ?? "auto",
  );
  const [errors, setErrors] = useState<Partial<Record<keyof RegulatoryInput, string>>>({});

  function validate(): boolean {
    const next: Partial<Record<keyof RegulatoryInput, string>> = {};
    if (!roadWidth || Number(roadWidth) <= 0)
      next.roadWidth = "正の数値を入力してください";
    if (Number(parkingObligationRate) < 0 || Number(parkingObligationRate) > 100)
      next.parkingObligationRate = "0〜100の範囲で入力してください";
    if (!parkingAreaPerUnit || Number(parkingAreaPerUnit) <= 0)
      next.parkingAreaPerUnit = "正の数値を入力してください";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      zoningType,
      roadWidth: Number(roadWidth),
      floorPlanType,
      parkingObligationRate: Number(parkingObligationRate),
      parkingAreaPerUnit: Number(parkingAreaPerUnit),
      structureType,
    });
  }

  const selectedPlanInfo = FLOOR_PLAN_TYPE_INFO[floorPlanType];

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {/* 用途地域 */}
      <div className={fieldClass}>
        <label className={labelClass} style={{ color: "var(--color-charcoal)" }}>
          用途地域 <span className="text-red-500">*</span>
        </label>
        <select
          value={zoningType}
          onChange={(e) => setZoningType(e.target.value as ZoningType)}
          className={inputClass}
          style={{ borderColor: "var(--color-border)" }}
        >
          {ZONING_TYPE_KEYS.map((key) => (
            <option key={key} value={key}>
              {ZONING_TYPES[key]}
            </option>
          ))}
        </select>
        <p className="text-xs" style={{ color: "var(--color-accent)" }}>
          不明な場合は市区町村の都市計画情報またはZマップにてご確認ください
        </p>
      </div>

      {/* 前面道路幅員 */}
      <div className={fieldClass}>
        <label className={labelClass} style={{ color: "var(--color-charcoal)" }}>
          前面道路幅員（m）<span className="text-red-500">*</span>
        </label>
        <div className="relative max-w-48">
          <input
            type="number"
            value={roadWidth}
            onChange={(e) => setRoadWidth(e.target.value)}
            placeholder="例：4.0"
            min={2}
            max={50}
            step="0.1"
            className={inputClass}
            style={{
              borderColor: errors.roadWidth ? "#dc2626" : "var(--color-border)",
              paddingRight: "2rem",
            }}
          />
          <span
            className="absolute right-3 top-1/2 -translate-y-1/2 text-sm pointer-events-none"
            style={{ color: "var(--color-primary-light)" }}
          >
            m
          </span>
        </div>
        {errors.roadWidth && <p className="text-xs text-red-500">{errors.roadWidth}</p>}
        <p className="text-xs" style={{ color: "var(--color-accent)" }}>
          住居系地域では道路幅員×40/10が容積率の上限となります（道路斜線制限）
        </p>
      </div>

      {/* 間取りタイプ */}
      <div className={fieldClass}>
        <label className={labelClass} style={{ color: "var(--color-charcoal)" }}>
          間取りタイプ <span className="text-red-500">*</span>
        </label>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {FLOOR_PLAN_KEYS.map((key) => {
            const info = FLOOR_PLAN_TYPE_INFO[key];
            const selected = floorPlanType === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setFloorPlanType(key)}
                className="rounded-lg border py-3 px-2 text-center transition-colors"
                style={{
                  borderColor: selected ? "var(--color-primary)" : "var(--color-border)",
                  backgroundColor: selected ? "var(--color-primary)" : "var(--color-surface)",
                  color: selected ? "#ffffff" : "var(--color-charcoal)",
                }}
              >
                <div className="text-sm font-bold">{info.label}</div>
                <div
                  className="text-xs mt-0.5"
                  style={{ color: selected ? "rgba(255,255,255,0.8)" : "var(--color-accent)" }}
                >
                  {info.areaMin}〜{info.areaMax}㎡
                </div>
              </button>
            );
          })}
        </div>
        <div
          className="rounded-md px-3 py-2 text-sm"
          style={{ backgroundColor: "var(--color-surface-muted)", color: "var(--color-accent)" }}
        >
          選択中：<strong>{selectedPlanInfo.label}</strong>　想定面積：
          {selectedPlanInfo.areaMin}〜{selectedPlanInfo.areaMax}㎡（平均{selectedPlanInfo.avgArea}㎡で試算）
        </div>
      </div>

      {/* 駐車場付置義務 */}
      <div className={fieldClass}>
        <label className={labelClass} style={{ color: "var(--color-charcoal)" }}>
          駐車場付置義務
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className={fieldClass}>
            <label className="text-xs" style={{ color: "var(--color-accent)" }}>
              付置義務率（%）
            </label>
            <div className="relative">
              <input
                type="number"
                value={parkingObligationRate}
                onChange={(e) => setParkingObligationRate(e.target.value)}
                placeholder="例：100"
                min={0}
                max={100}
                step={1}
                className={inputClass}
                style={{
                  borderColor: errors.parkingObligationRate ? "#dc2626" : "var(--color-border)",
                  paddingRight: "2rem",
                }}
              />
              <span
                className="absolute right-3 top-1/2 -translate-y-1/2 text-sm pointer-events-none"
                style={{ color: "var(--color-primary-light)" }}
              >
                %
              </span>
            </div>
            {errors.parkingObligationRate && (
              <p className="text-xs text-red-500">{errors.parkingObligationRate}</p>
            )}
          </div>
          <div className={fieldClass}>
            <label className="text-xs" style={{ color: "var(--color-accent)" }}>
              1台あたり面積（㎡）
            </label>
            <div className="relative">
              <input
                type="number"
                value={parkingAreaPerUnit}
                onChange={(e) => setParkingAreaPerUnit(e.target.value)}
                placeholder="例：25"
                min={1}
                step="0.1"
                className={inputClass}
                style={{
                  borderColor: errors.parkingAreaPerUnit ? "#dc2626" : "var(--color-border)",
                  paddingRight: "2.5rem",
                }}
              />
              <span
                className="absolute right-3 top-1/2 -translate-y-1/2 text-sm pointer-events-none"
                style={{ color: "var(--color-primary-light)" }}
              >
                ㎡
              </span>
            </div>
            {errors.parkingAreaPerUnit && (
              <p className="text-xs text-red-500">{errors.parkingAreaPerUnit}</p>
            )}
          </div>
        </div>
        <p className="text-xs" style={{ color: "var(--color-accent)" }}>
          条例で定められていない場合は0%。自治体の条例をご確認ください。
        </p>
      </div>

      {/* 建築構造 */}
      <div className={fieldClass}>
        <label className={labelClass} style={{ color: "var(--color-charcoal)" }}>
          建築構造
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {STRUCTURE_KEYS.map((key) => {
            const info = STRUCTURE_TYPE_INFO[key];
            const selected = structureType === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setStructureType(key)}
                className="rounded-lg border py-3 px-3 text-left transition-colors"
                style={{
                  borderColor: selected ? "var(--color-accent)" : "var(--color-border)",
                  backgroundColor: selected ? "#fdf5ec" : "var(--color-surface)",
                  color: selected ? "var(--color-accent)" : "var(--color-charcoal)",
                }}
              >
                <div className="text-sm font-semibold">{info.label}</div>
                {key !== "auto" && (
                  <div
                    className="text-xs mt-0.5"
                    style={{ color: "var(--color-accent)" }}
                  >
                    約{info.costPerSqm}万円/㎡
                  </div>
                )}
                {key === "auto" && (
                  <div className="text-xs mt-0.5" style={{ color: "var(--color-accent)" }}>
                    階数で自動判定
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ナビゲーション */}
      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          className="flex-1 rounded-lg border py-3 px-6 text-base font-semibold transition-colors hover:opacity-80"
          style={{
            borderColor: "var(--color-border-dark)",
            color: "var(--color-charcoal)",
            backgroundColor: "var(--color-surface)",
          }}
        >
          ← 戻る
        </button>
        <button
          type="submit"
          className="flex-[2] rounded-lg py-3 px-6 text-base font-semibold text-white transition-colors hover:opacity-90 active:opacity-80"
          style={{ backgroundColor: "var(--color-primary)" }}
        >
          シミュレーション開始 →
        </button>
      </div>
    </form>
  );
}
