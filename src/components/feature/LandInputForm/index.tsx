"use client";

import { useRef, useState } from "react";
import type { GeoPoint, LandInput, Prefecture } from "@/types/simulation";
import { PREFECTURES } from "@/types/simulation";
import dynamic from "next/dynamic";

const GoogleMapPlot = dynamic(() => import("./GoogleMapPlot"), { ssr: false });

interface LandInputFormProps {
  initialValues?: Partial<LandInput>;
  onSubmit: (data: LandInput) => void;
}

const inputClass =
  "w-full rounded-md border px-3 py-2 text-sm outline-none transition-colors focus:border-[#4a5c4a] focus:ring-1 focus:ring-[#4a5c4a]";
const labelClass = "block text-sm font-medium mb-1";
const fieldClass = "flex flex-col gap-1";

export default function LandInputForm({ initialValues, onSubmit }: LandInputFormProps) {
  const [prefecture, setPrefecture] = useState<Prefecture>(
    initialValues?.prefecture ?? "東京都",
  );
  const [city, setCity] = useState(initialValues?.city ?? "");
  const [streetAddress, setStreetAddress] = useState(initialValues?.streetAddress ?? "");
  const [landArea, setLandArea] = useState(
    initialValues?.landArea?.toString() ?? "",
  );
  const [frontageWidth, setFrontageWidth] = useState(
    initialValues?.frontageWidth?.toString() ?? "",
  );
  const [isCornerLot, setIsCornerLot] = useState(initialValues?.isCornerLot ?? false);
  const [surveyFile, setSurveyFile] = useState<File | null>(
    initialValues?.surveyFile ?? null,
  );
  const [polygon, setPolygon] = useState<GeoPoint[]>(
    initialValues?.polygon ?? [],
  );
  const [errors, setErrors] = useState<Partial<Record<keyof LandInput, string>>>({});

  const fileInputRef = useRef<HTMLInputElement>(null);

  const fullAddress = [prefecture, city, streetAddress].filter(Boolean).join("");

  function validate(): boolean {
    const next: Partial<Record<keyof LandInput, string>> = {};
    if (!city.trim()) next.city = "市区町村を入力してください";
    if (!landArea || Number(landArea) <= 0)
      next.landArea = "正の数値を入力してください";
    if (frontageWidth && Number(frontageWidth) <= 0)
      next.frontageWidth = "正の数値を入力してください";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      prefecture,
      city: city.trim(),
      streetAddress: streetAddress.trim(),
      landArea: Number(landArea),
      frontageWidth: frontageWidth ? Number(frontageWidth) : null,
      isCornerLot,
      surveyFile,
      polygon: polygon.length >= 3 ? polygon : undefined,
    });
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    setSurveyFile(file);
  }

  function handleAreaCalculated(areaSqm: number) {
    setLandArea(areaSqm.toString());
  }

  function handleFrontageCalculated(frontageM: number) {
    setFrontageWidth(frontageM.toString());
  }

  function handlePolygonChanged(pts: GeoPoint[]) {
    setPolygon(pts);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* 都道府県 */}
        <div className={fieldClass}>
          <label className={labelClass} style={{ color: "var(--color-charcoal)" }}>
            都道府県 <span className="text-red-500">*</span>
          </label>
          <select
            value={prefecture}
            onChange={(e) => setPrefecture(e.target.value as Prefecture)}
            className={inputClass}
            style={{ borderColor: "var(--color-border)" }}
          >
            {PREFECTURES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        {/* 市区町村 */}
        <div className={fieldClass}>
          <label className={labelClass} style={{ color: "var(--color-charcoal)" }}>
            市区町村 <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="例：世田谷区"
            className={inputClass}
            style={{ borderColor: errors.city ? "#dc2626" : "var(--color-border)" }}
          />
          {errors.city && <p className="text-xs text-red-500">{errors.city}</p>}
        </div>
      </div>

      {/* 丁目・番地 */}
      <div className={fieldClass}>
        <label className={labelClass} style={{ color: "var(--color-charcoal)" }}>
          丁目・番地（任意）
        </label>
        <input
          type="text"
          value={streetAddress}
          onChange={(e) => setStreetAddress(e.target.value)}
          placeholder="例：太子堂4-1-1"
          className={inputClass}
          style={{ borderColor: "var(--color-border)" }}
        />
      </div>

      {/* Google Maps 敷地プロット */}
      <div className={fieldClass}>
        <label className={labelClass} style={{ color: "var(--color-charcoal)" }}>
          地図で敷地を指定（任意）
        </label>
        <GoogleMapPlot
          onAreaCalculated={handleAreaCalculated}
          onFrontageCalculated={handleFrontageCalculated}
          onPolygonChanged={handlePolygonChanged}
          initialAddress={fullAddress || undefined}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* 土地面積 */}
        <div className={fieldClass}>
          <label className={labelClass} style={{ color: "var(--color-charcoal)" }}>
            土地面積（㎡）<span className="text-red-500">*</span>
            {polygon.length >= 3 && (
              <span
                className="ml-2 text-xs font-normal px-1.5 py-0.5 rounded"
                style={{ backgroundColor: "#dcfce7", color: "#166534" }}
              >
                地図から自動入力
              </span>
            )}
          </label>
          <div className="relative">
            <input
              type="number"
              value={landArea}
              onChange={(e) => setLandArea(e.target.value)}
              placeholder="例：200"
              min={1}
              step="0.01"
              className={inputClass}
              style={{
                borderColor: errors.landArea ? "#dc2626" : "var(--color-border)",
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
          {errors.landArea && (
            <p className="text-xs text-red-500">{errors.landArea}</p>
          )}
        </div>

        {/* 間口・接道長さ */}
        <div className={fieldClass}>
          <label className={labelClass} style={{ color: "var(--color-charcoal)" }}>
            間口・接道長さ（m）
            <span className="ml-1 text-xs font-normal" style={{ color: "var(--color-accent)" }}>
              任意
            </span>
            {polygon.length >= 3 && (
              <span
                className="ml-2 text-xs font-normal px-1.5 py-0.5 rounded"
                style={{ backgroundColor: "#dcfce7", color: "#166534" }}
              >
                地図から自動入力
              </span>
            )}
          </label>
          <div className="relative">
            <input
              type="number"
              value={frontageWidth}
              onChange={(e) => setFrontageWidth(e.target.value)}
              placeholder="例：10"
              min={0}
              step="0.1"
              className={inputClass}
              style={{
                borderColor: errors.frontageWidth ? "#dc2626" : "var(--color-border)",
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
          {errors.frontageWidth && (
            <p className="text-xs text-red-500">{errors.frontageWidth}</p>
          )}
        </div>
      </div>

      {/* 角地チェックボックス */}
      <div className="flex items-start gap-3">
        <input
          id="corner-lot"
          type="checkbox"
          checked={isCornerLot}
          onChange={(e) => setIsCornerLot(e.target.checked)}
          className="mt-0.5 w-4 h-4 rounded accent-[#4a5c4a]"
        />
        <label htmlFor="corner-lot" className="flex flex-col gap-0.5 cursor-pointer">
          <span className="text-sm font-medium" style={{ color: "var(--color-charcoal)" }}>
            角地である
          </span>
          <span className="text-xs" style={{ color: "var(--color-accent)" }}>
            2面以上が道路に接している場合、建蔽率が+10%緩和される場合があります
          </span>
        </label>
      </div>

      {/* 地積測量図アップロード */}
      <div className={fieldClass}>
        <label className={labelClass} style={{ color: "var(--color-charcoal)" }}>
          地積測量図（PDF・画像）
          <span className="ml-1 text-xs font-normal" style={{ color: "var(--color-accent)" }}>
            任意
          </span>
        </label>
        <div
          className="rounded-lg border-2 border-dashed p-6 text-center cursor-pointer transition-colors hover:border-[#4a5c4a]"
          style={{ borderColor: "var(--color-border)", backgroundColor: "var(--color-surface-muted)" }}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") fileInputRef.current?.click();
          }}
          role="button"
          tabIndex={0}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          {surveyFile ? (
            <div className="flex flex-col items-center gap-2">
              <span className="text-2xl">📄</span>
              <span className="text-sm font-medium" style={{ color: "var(--color-primary)" }}>
                {surveyFile.name}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSurveyFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                className="text-xs underline"
                style={{ color: "var(--color-accent)" }}
              >
                削除
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <span className="text-2xl" style={{ color: "var(--color-border-dark)" }}>
                ⬆
              </span>
              <span className="text-sm" style={{ color: "var(--color-accent)" }}>
                クリックしてファイルを選択
              </span>
              <span className="text-xs" style={{ color: "var(--color-border-dark)" }}>
                PDF・JPG・PNG（最大10MB）
              </span>
            </div>
          )}
        </div>
        <p className="text-xs" style={{ color: "var(--color-accent)" }}>
          ※ アップロードは土地形状の参考用です。現時点では境界自動抽出は準備中です。
        </p>
      </div>

      <button
        type="submit"
        className="w-full rounded-lg py-3 px-6 text-base font-semibold text-white transition-colors hover:opacity-90 active:opacity-80"
        style={{ backgroundColor: "var(--color-primary)" }}
      >
        次へ：法規情報の入力 →
      </button>
    </form>
  );
}
