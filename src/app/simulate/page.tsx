import type { Metadata } from "next"
import { DisclaimerBanner } from "@/components/shared/DisclaimerBanner"
import SimulateClient from "@/components/feature/SimulateClient"

export const metadata: Metadata = {
  title: "建築ボリュームシミュレーター | Instant Plotter AI",
  description:
    "土地情報を入力するだけで、建築可能なアパートのボリューム（階数・戸数）を即座に可視化します。",
}

export default function SimulatePage() {
  return (
    <main className="min-h-screen flex flex-col">
      <DisclaimerBanner />
      <div className="flex-1 container mx-auto px-4 py-6 max-w-7xl">
        <h1 className="text-2xl font-bold tracking-tight mb-1">
          建築ボリュームシミュレーター
        </h1>
        <p className="text-sm text-muted-foreground mb-6">
          土地情報を入力すると、建築可能なアパートの概算ボリュームをリアルタイムで確認できます。
        </p>
        <SimulateClient />
      </div>
    </main>
  )
}
