"use client";

import { useState } from "react";
import { DisclaimerBanner } from "@/components/shared/DisclaimerBanner";
import LandInputForm from "@/components/feature/LandInputForm";
import RegulatoryInputForm from "@/components/feature/RegulatoryInputForm";
import RevenueBoard from "@/components/feature/RevenueBoard";
import FloorPlanViewer from "@/components/feature/FloorPlanViewer";
import ElevationViewer from "@/components/feature/ElevationViewer";
import SitePlanViewer from "@/components/feature/SitePlanViewer";
import { runSimulation } from "@/lib/simulationMock";
import type {
  LandInput,
  RegulatoryInput,
  SimulationResult,
  ZoningFetchResult,
} from "@/types/simulation";
import { trpc } from "@/lib/trpc/client";

type Step = 1 | 2 | 3;

interface VisualizerTab {
  id: "floor" | "elevation" | "site";
  label: string;
}

const VISUALIZER_TABS: VisualizerTab[] = [
  { id: "floor", label: "間取り図" },
  { id: "elevation", label: "立面図" },
  { id: "site", label: "配置図" },
];

function StepIndicator({ current }: { current: Step }) {
  const steps = [
    { n: 1 as Step, label: "土地情報" },
    { n: 2 as Step, label: "法規情報" },
    { n: 3 as Step, label: "シミュレーション結果" },
  ];

  return (
    <div className="flex items-center gap-0">
      {steps.map((s, i) => (
        <div key={s.n} className="flex items-center">
          <div className="flex flex-col items-center">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors"
              style={{
                backgroundColor:
                  current > s.n
                    ? "var(--color-primary)"
                    : current === s.n
                      ? "var(--color-primary)"
                      : "var(--color-border)",
                color: current >= s.n ? "#ffffff" : "var(--color-accent)",
              }}
            >
              {current > s.n ? "✓" : s.n}
            </div>
            <span
              className="text-xs mt-1 whitespace-nowrap hidden sm:block"
              style={{
                color:
                  current >= s.n ? "var(--color-primary)" : "var(--color-accent)",
                fontWeight: current === s.n ? 600 : 400,
              }}
            >
              {s.label}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div
              className="h-0.5 w-12 sm:w-24 mx-1 mb-4"
              style={{
                backgroundColor:
                  current > s.n ? "var(--color-primary)" : "var(--color-border)",
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
}

function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-6">
      <div
        className="w-16 h-16 rounded-full border-4 border-t-transparent animate-spin"
        style={{
          borderColor: "var(--color-border)",
          borderTopColor: "var(--color-primary)",
        }}
      />
      <div className="flex flex-col items-center gap-2">
        <p className="text-base font-semibold" style={{ color: "var(--color-primary)" }}>
          シミュレーション中...
        </p>
        <p className="text-sm" style={{ color: "var(--color-accent)" }}>
          容積率・建蔽率・収益を計算しています
        </p>
      </div>
    </div>
  );
}

export default function SimulateClient() {
  const [step, setStep] = useState<Step>(1);
  const [landInput, setLandInput] = useState<LandInput | null>(null);
  const [regulatoryInput, setRegulatoryInput] = useState<RegulatoryInput | null>(null);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<VisualizerTab["id"]>("floor");
  const [zoningFetchResult, setZoningFetchResult] = useState<ZoningFetchResult | null | undefined>(
    undefined,
  );
  const [isZoningLoading, setIsZoningLoading] = useState(false);

  const fetchZoning = trpc.zoning.fetchByAddress.useMutation();

  async function handleLandSubmit(data: LandInput) {
    setLandInput(data);
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });

    // Gemini / 静的データで条例情報を取得
    setIsZoningLoading(true);
    setZoningFetchResult(undefined);
    try {
      const result = await fetchZoning.mutateAsync({
        prefecture: data.prefecture,
        city: data.city,
        streetAddress: data.streetAddress,
      });
      setZoningFetchResult(result);
    } catch {
      // NOT_FOUND または Gemini 失敗 → null で手入力を促す
      setZoningFetchResult(null);
    } finally {
      setIsZoningLoading(false);
    }
  }

  async function handleRegulatorySubmit(data: RegulatoryInput) {
    if (!landInput) return;
    setRegulatoryInput(data);
    setStep(3);
    setIsLoading(true);
    setError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });

    try {
      const res = await runSimulation({
        land: {
          prefecture: landInput.prefecture,
          city: landInput.city,
          streetAddress: landInput.streetAddress,
          landArea: landInput.landArea,
          frontageWidth: landInput.frontageWidth,
          isCornerLot: landInput.isCornerLot,
        },
        regulatory: data,
      });
      setResult(res);
    } catch {
      setError("シミュレーションに失敗しました。入力内容をご確認のうえ、再度お試しください。");
      setStep(2);
    } finally {
      setIsLoading(false);
    }
  }

  function handleReset() {
    setStep(1);
    setLandInput(null);
    setRegulatoryInput(null);
    setResult(null);
    setError(null);
    setZoningFetchResult(undefined);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleBackToStep2() {
    setStep(2);
    setResult(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: "var(--color-background)" }}>
      <DisclaimerBanner />

      {/* ヘッダー */}
      <header
        className="border-b py-4 px-4 sm:px-6"
        style={{
          backgroundColor: "var(--color-surface)",
          borderColor: "var(--color-border)",
        }}
      >
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div>
            <h1
              className="text-xl font-bold"
              style={{ color: "var(--color-primary)" }}
            >
              Instant Plotter AI
            </h1>
            <p className="text-xs mt-0.5" style={{ color: "var(--color-accent)" }}>
              アパート建築ボリュームシミュレーター
            </p>
          </div>
          {step === 3 && (
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border px-4 py-2 text-sm font-medium transition-colors hover:opacity-80"
              style={{
                borderColor: "var(--color-border-dark)",
                color: "var(--color-accent)",
                backgroundColor: "var(--color-surface)",
              }}
            >
              最初からやり直す
            </button>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {/* ステップインジケーター */}
        <div className="flex justify-center mb-8">
          <StepIndicator current={step} />
        </div>

        {/* エラー表示 */}
        {error && (
          <div
            className="rounded-lg px-4 py-3 mb-6 text-sm"
            style={{
              backgroundColor: "#fee2e2",
              color: "#991b1b",
              border: "1px solid #fca5a5",
            }}
          >
            {error}
          </div>
        )}

        {/* Step 1: 土地情報 */}
        {step === 1 && (
          <div className="max-w-2xl mx-auto">
            <div className="mb-6">
              <h2 className="text-xl font-bold mb-1" style={{ color: "var(--color-charcoal)" }}>
                STEP 1：土地情報の入力
              </h2>
              <p className="text-sm" style={{ color: "var(--color-accent)" }}>
                シミュレーションしたい土地の基本情報を入力してください
              </p>
            </div>
            <div
              className="rounded-2xl p-6 sm:p-8 border"
              style={{
                backgroundColor: "var(--color-surface)",
                borderColor: "var(--color-border)",
              }}
            >
              <LandInputForm
                initialValues={landInput ?? undefined}
                onSubmit={handleLandSubmit}
              />
            </div>
          </div>
        )}

        {/* Step 2: 法規情報 */}
        {step === 2 && (
          <div className="max-w-2xl mx-auto">
            <div className="mb-6">
              <h2 className="text-xl font-bold mb-1" style={{ color: "var(--color-charcoal)" }}>
                STEP 2：法規・計画情報の入力
              </h2>
              <p className="text-sm" style={{ color: "var(--color-accent)" }}>
                用途地域や間取りタイプを入力してください
              </p>
            </div>
            <div
              className="rounded-2xl p-6 sm:p-8 border"
              style={{
                backgroundColor: "var(--color-surface)",
                borderColor: "var(--color-border)",
              }}
            >
              <RegulatoryInputForm
                initialValues={regulatoryInput ?? undefined}
                zoningFetchResult={zoningFetchResult}
                isZoningLoading={isZoningLoading}
                onBack={() => setStep(1)}
                onSubmit={handleRegulatorySubmit}
              />
            </div>
          </div>
        )}

        {/* Step 3: 結果 */}
        {step === 3 && (
          <>
            {isLoading && <LoadingSpinner />}

            {!isLoading && result && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* 左カラム: 収益ボード */}
                <div className="flex flex-col gap-6">
                  <div className="mb-2">
                    <h2
                      className="text-xl font-bold mb-1"
                      style={{ color: "var(--color-charcoal)" }}
                    >
                      STEP 3：シミュレーション結果
                    </h2>
                    <p className="text-sm" style={{ color: "var(--color-accent)" }}>
                      {landInput?.city}　{landInput?.landArea}㎡の土地
                    </p>
                  </div>

                  {/* 戻るボタン群 */}
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleBackToStep2}
                      className="rounded-lg border px-4 py-2 text-sm font-medium transition-colors hover:opacity-80"
                      style={{
                        borderColor: "var(--color-border-dark)",
                        color: "var(--color-charcoal)",
                        backgroundColor: "var(--color-surface)",
                      }}
                    >
                      ← 条件を修正する
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="rounded-lg border px-4 py-2 text-sm font-medium transition-colors hover:opacity-80"
                      style={{
                        borderColor: "var(--color-border-dark)",
                        color: "var(--color-accent)",
                        backgroundColor: "var(--color-surface)",
                      }}
                    >
                      最初からやり直す
                    </button>
                  </div>

                  <RevenueBoard result={result} />
                </div>

                {/* 右カラム: ビジュアライザー */}
                <div className="flex flex-col gap-4">
                  {/* タブ */}
                  <div
                    className="flex rounded-xl overflow-hidden border"
                    style={{ borderColor: "var(--color-border)" }}
                  >
                    {VISUALIZER_TABS.map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className="flex-1 py-3 text-sm font-medium transition-colors"
                        style={{
                          backgroundColor:
                            activeTab === tab.id
                              ? "var(--color-primary)"
                              : "var(--color-surface)",
                          color:
                            activeTab === tab.id ? "#ffffff" : "var(--color-accent)",
                          borderRight:
                            tab.id !== "site"
                              ? `1px solid var(--color-border)`
                              : "none",
                        }}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* ビジュアライザー */}
                  {activeTab === "floor" && (
                    <FloorPlanViewer floorPlans={result.floorPlans} />
                  )}
                  {activeTab === "elevation" && (
                    <ElevationViewer result={result} />
                  )}
                  {activeTab === "site" && (
                    <SitePlanViewer
                      result={result}
                      landArea={landInput?.landArea ?? 0}
                    />
                  )}

                  {/* 専門家への相談誘導 */}
                  <div
                    className="rounded-xl p-5 border"
                    style={{
                      backgroundColor: "#fdf5ec",
                      borderColor: "#e8c898",
                    }}
                  >
                    <p
                      className="text-sm font-semibold mb-2"
                      style={{ color: "var(--color-accent)" }}
                    >
                      次のステップ
                    </p>
                    <p className="text-xs mb-3" style={{ color: "#7a5c30" }}>
                      この概算結果をもとに、建築士・不動産専門家に正式な事前調査をご依頼ください。
                      実際の建築可否・容積率・収益は専門家による詳細調査が必要です。
                    </p>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* フッター */}
      <footer
        className="border-t mt-16 py-6 px-4 text-center text-xs"
        style={{
          borderColor: "var(--color-border)",
          color: "var(--color-accent)",
          backgroundColor: "var(--color-surface)",
        }}
      >
        <p>
          本サービスの計算結果はあくまで概算値です。実際の建築計画には必ず建築士・不動産専門家にご相談ください。
        </p>
        <p className="mt-1">© 2026 Instant Plotter AI</p>
      </footer>
    </div>
  );
}
