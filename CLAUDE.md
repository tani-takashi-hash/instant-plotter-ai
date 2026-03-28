このファイルはClaude Codeがセッション開始時に読み込む最重要コンテキストです

1. プロジェクト概要

一般ユーザー（土地所有者）が、設計事務所に正式依頼する前の「事前検討」として、自分の土地にどれくらいのボリューム（階数・部屋数）のアパートが建築可能かを数秒で可視化するセルフシミュレーター。
精度よりも「直感的な体験」と「ボリューム感の把握」を最優先とするSaaSプロダクト。

2. 開発の最優先指針（フィロソフィー）

精度よりも体験: 厳密な法規チェックではなく「だいたいこれくらい」という納得感を優先。

免責事項の徹底: 「本結果は概算であり、実際の建築には設計士の確認が必要」であることを全画面で明示。

直感的なUI/UX: 建築用語を噛み砕き、スライダーや3D/2D図解でリアルタイムに結果を反映させる。

3. 技術スタック & バージョン

Runtime: Bun (Preferred) / Node.js 22 LTS

Frontend: Next.js 15 (App Router完全採用)

Language: TypeScript 5.4+ (Strict mode)

API: tRPC v11 / @trpc/react-query

Database: Prisma 5.x + PostgreSQL

Styling: Tailwind CSS 4.0 + shadcn/ui (最新)

Visualization: Three.js (3D表示) / Canvas API (2D図面)

State Management: Zustand (UI状態管理)

Formatter/Linter: Biome

4. エージェントチーム構成と役割

Claude CodeのAgent機能を使用する際は、以下の役割を割り当てて並列作業を行ってください。

[Architect Agent (Leader)]: 全体設計、ディレクトリ構造、統合、免責事項の配置管理。

[Regulatory Agent (Logic)]: 容積率・建蔽率・簡易斜線制限（道路・北側）の計算エンジン実装。

[Vision Agent (Geometry)]: 土地画像からの境界抽出、または簡易プロットUIのロジック担当。

[UI/UX Agent (Visualizer)]: Three.js/Canvasを用いた3Dボリューム可視化とリアクティブなフォームの実装。

5. 命名規則・コードスタイル

コンポーネント: PascalCase (UserProfile.tsx)、基本named export。

ユーティリティ: camelCase (calculateVolume.ts)。

APIルート: /server/api/ 配下にtRPC procedureとして実装。

絶対パス: @/* → src/* を使用。

禁止事項: any型の使用、console.logの放置、shadcn/uiの直接編集（ラッパーを作成すること）。

6. 重要ファイル・ディレクトリマップ

src/
├── app/                # Next.js App Router (Pages, Layouts)
├── components/         # shadcn + 自作UI
│   ├── ui/             # shadcn（編集禁止）
│   ├── feature/        # ドメイン（法規計算・3D表示等）ごとのUI
│   └── shared/         # 共通パーツ
├── lib/                # 法規計算ロジック、純粋関数
├── server/             # tRPC router, procedures
├── hooks/              # シミュレーション状態管理（Zustand等）
└── types/              # 建築・法規関連の型定義


7. 常に守ってほしい最重要ルール

API原則: 新しいデータ通信は必ずtRPCを使用し、throw new TRPCErrorで処理する。

Server Components優先: データ取得はServer Componentで行い、インタラクティブな部分のみ"use client"を分離する。

免責事項: ボリューム算出結果の近くには必ず免責テキストをコンポーネントとして埋め込む。

テスト: 主要な計算ロジック（容積率・面積計算）には必ずVitestでテストを書く。

コミット: Conventional Commits形式を厳守。

8. よく使うコマンド集

bun run dev : 開発サーバー起動

bun run build : ビルド

bun test : テスト実行

bun db:migrate : DBマイグレーション

9. Claudeへのメタ指示

実装前に必ず「実装計画」を日本語で簡潔に提示してください。

1ファイルの変更量は小さく保ち、レビューしやすくしてください。

建築基準法の解釈に迷った場合は、最も一般的な「安全側（厳しめ）」の数値を仮定として明示してください。