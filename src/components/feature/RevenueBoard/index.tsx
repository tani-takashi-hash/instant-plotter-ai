"use client";

import type { SimulationResult } from "@/types/simulation";

interface RevenueBoardProps {
  result: SimulationResult;
}

function YieldBadge({ value, label }: { value: number; label: string }) {
  const color =
    value >= 7
      ? { bg: "#d1fae5", text: "#065f46", border: "#6ee7b7" }
      : value >= 5
        ? { bg: "#fef3c7", text: "#92400e", border: "#fcd34d" }
        : { bg: "#fee2e2", text: "#991b1b", border: "#fca5a5" };

  return (
    <div
      className="rounded-xl border px-4 py-3 text-center"
      style={{ backgroundColor: color.bg, borderColor: color.border }}
    >
      <div className="text-xs font-medium mb-1" style={{ color: color.text }}>
        {label}
      </div>
      <div className="text-2xl font-bold" style={{ color: color.text }}>
        {value.toFixed(1)}%
      </div>
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3
      className="text-sm font-semibold uppercase tracking-wide pb-2 mb-3 border-b"
      style={{ color: "var(--color-primary)", borderColor: "var(--color-border)" }}
    >
      {children}
    </h3>
  );
}

function StatRow({
  label,
  value,
  unit,
  note,
}: {
  label: string;
  value: string | number;
  unit?: string;
  note?: string;
}) {
  return (
    <div className="flex justify-between items-baseline py-1.5 border-b last:border-0"
      style={{ borderColor: "var(--color-border)" }}>
      <span className="text-sm" style={{ color: "var(--color-accent)" }}>
        {label}
      </span>
      <span className="text-sm font-semibold" style={{ color: "var(--color-charcoal)" }}>
        {value}
        {unit && (
          <span className="text-xs font-normal ml-0.5" style={{ color: "var(--color-accent)" }}>
            {unit}
          </span>
        )}
        {note && (
          <span className="text-xs font-normal ml-1" style={{ color: "var(--color-accent)" }}>
            ({note})
          </span>
        )}
      </span>
    </div>
  );
}

function formatManYen(manYen: number): string {
  if (manYen >= 10000) {
    return `${(manYen / 10000).toFixed(1)}億円`;
  }
  return `${manYen.toLocaleString()}万円`;
}

function formatYen(yen: number): string {
  if (yen >= 100_000_000) {
    return `${(yen / 100_000_000).toFixed(1)}億円`;
  }
  if (yen >= 10_000) {
    return `${(yen / 10_000).toFixed(0)}万円`;
  }
  return `${yen.toLocaleString()}円`;
}

export default function RevenueBoard({ result }: RevenueBoardProps) {
  const { volume, revenue } = result;

  const woodCost = revenue.constructionCosts.find((c) => c.structureType === "wood");
  const steelCost = revenue.constructionCosts.find((c) => c.structureType === "steel");
  const rcCost = revenue.constructionCosts.find((c) => c.structureType === "rc");

  return (
    <div className="flex flex-col gap-6">
      {/* 現実的なボリューム（ヒーロー） */}
      <div
        className="rounded-2xl p-6 text-center"
        style={{ backgroundColor: "var(--color-primary)", color: "#ffffff" }}
      >
        <p className="text-sm font-medium opacity-80 mb-2">現実的なボリューム（概算）</p>
        <div className="flex justify-center items-end gap-6 mb-3">
          <div>
            <div className="text-6xl font-bold leading-none">{volume.effectiveUnits}</div>
            <div className="text-lg opacity-80 mt-1">戸</div>
          </div>
          <div className="text-3xl opacity-50 mb-3">/</div>
          <div>
            <div className="text-4xl font-bold leading-none">{volume.floors}</div>
            <div className="text-base opacity-80 mt-1">階建て</div>
          </div>
        </div>
        <div className="text-sm opacity-70">
          延床面積 約{volume.effectiveFloorArea.toLocaleString()}㎡
        </div>
        <p className="text-xs opacity-60 mt-2">
          ※ 概算値です。実際の計画には建築士への確認が必要です。
        </p>
      </div>

      {/* 最大ボリューム */}
      <div
        className="rounded-xl p-5"
        style={{ backgroundColor: "var(--color-surface)", border: "1px solid var(--color-border)" }}
      >
        <SectionTitle>土地本来の最大ボリューム</SectionTitle>
        <StatRow
          label="容積率（道路幅員補正後）"
          value={volume.maxFloorAreaRatio}
          unit="%"
        />
        <StatRow
          label="建蔽率"
          value={volume.maxBuildingCoverageRatio}
          unit="%"
        />
        <StatRow
          label="最大延床面積"
          value={volume.maxTotalFloorArea.toLocaleString()}
          unit="㎡"
        />
        <StatRow
          label="最大建築面積"
          value={volume.maxBuildingArea.toLocaleString()}
          unit="㎡"
        />
        <StatRow label="純計算上の最大戸数" value={volume.maxUnits} unit="戸" />
      </div>

      {/* 減算内訳 */}
      <div
        className="rounded-xl p-5"
        style={{ backgroundColor: "var(--color-surface)", border: "1px solid var(--color-border)" }}
      >
        <SectionTitle>減算・控除内訳</SectionTitle>
        <div className="flex flex-col gap-1">
          {volume.deductions.map((d, i) => (
            <div
              key={i}
              className="flex justify-between items-center py-1.5 border-b last:border-0 text-sm"
              style={{ borderColor: "var(--color-border)" }}
            >
              <span style={{ color: "var(--color-accent)" }}>
                {d.label}
              </span>
              <div className="text-right">
                <span className="font-medium" style={{ color: "var(--color-charcoal)" }}>
                  -{d.area.toLocaleString()}㎡
                </span>
                {d.units > 0 && (
                  <span className="text-xs ml-2" style={{ color: "var(--color-accent)" }}>
                    ({d.units}台分)
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 収益試算 */}
      <div
        className="rounded-xl p-5"
        style={{ backgroundColor: "var(--color-surface)", border: "1px solid var(--color-border)" }}
      >
        <SectionTitle>収益試算（想定）</SectionTitle>
        <StatRow
          label="想定賃料（1戸あたり）"
          value={revenue.monthlyRentPerUnit.toLocaleString()}
          unit="円/月"
        />
        <StatRow
          label="月間収入（満室時）"
          value={formatYen(revenue.monthlyRevenue)}
        />
        <StatRow
          label="年間収入（満室時）"
          value={formatYen(revenue.annualRevenue)}
        />
        <p className="text-xs mt-3" style={{ color: "var(--color-accent)" }}>
          ※ 賃料は想定相場（㎡単価2,800円/月）を使用した概算です。実際の賃料は立地・設備等により異なります。
        </p>
      </div>

      {/* 建築コスト比較 */}
      <div
        className="rounded-xl p-5"
        style={{ backgroundColor: "var(--color-surface)", border: "1px solid var(--color-border)" }}
      >
        <SectionTitle>建築コスト比較（目安）</SectionTitle>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: "2px solid var(--color-border)" }}>
                <th
                  className="text-left py-2 pr-4 font-medium"
                  style={{ color: "var(--color-accent)" }}
                >
                  構造
                </th>
                <th
                  className="text-right py-2 pr-4 font-medium"
                  style={{ color: "var(--color-accent)" }}
                >
                  単価
                </th>
                <th
                  className="text-right py-2 font-medium"
                  style={{ color: "var(--color-accent)" }}
                >
                  概算工事費
                </th>
              </tr>
            </thead>
            <tbody>
              {[woodCost, steelCost, rcCost].map((c) => {
                if (!c) return null;
                return (
                  <tr
                    key={c.structureType}
                    style={{ borderBottom: "1px solid var(--color-border)" }}
                  >
                    <td className="py-2.5 pr-4 font-medium" style={{ color: "var(--color-charcoal)" }}>
                      {c.label}
                    </td>
                    <td className="py-2.5 pr-4 text-right" style={{ color: "var(--color-accent)" }}>
                      {c.costPerSqm}万円/㎡
                    </td>
                    <td className="py-2.5 text-right font-bold" style={{ color: "var(--color-charcoal)" }}>
                      {formatManYen(c.totalCostManYen)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="text-xs mt-3" style={{ color: "var(--color-accent)" }}>
          ※ 地域・仕様・設計内容により実際のコストは大幅に異なります。複数の建設会社に見積を依頼してください。
        </p>
      </div>

      {/* 利回りバッジ */}
      <div
        className="rounded-xl p-5"
        style={{ backgroundColor: "var(--color-surface)", border: "1px solid var(--color-border)" }}
      >
        <SectionTitle>利回り（木造ベース）</SectionTitle>
        <div className="grid grid-cols-2 gap-3">
          <YieldBadge
            value={woodCost?.grossYield ?? 0}
            label="表面利回り"
          />
          <YieldBadge
            value={woodCost?.netYield ?? 0}
            label="実質利回り（概算）"
          />
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
          {[
            { color: "#d1fae5", border: "#6ee7b7", text: "#065f46", label: "7%以上　優秀" },
            { color: "#fef3c7", border: "#fcd34d", text: "#92400e", label: "5〜7%　標準" },
            { color: "#fee2e2", border: "#fca5a5", text: "#991b1b", label: "5%未満　要検討" },
          ].map((b) => (
            <div
              key={b.label}
              className="rounded-md px-2 py-1 text-center border"
              style={{ backgroundColor: b.color, borderColor: b.border, color: b.text }}
            >
              {b.label}
            </div>
          ))}
        </div>
        <p className="text-xs mt-3" style={{ color: "var(--color-accent)" }}>
          ※ 実質利回りは表面利回りの80%で概算しています（管理費・修繕費・空室損失等を考慮）。
        </p>
      </div>
    </div>
  );
}
