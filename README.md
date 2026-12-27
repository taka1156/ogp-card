# OGP-Card

> [!NOTE]
> 以下に統合しました
> https://github.com/taka1156/mono-kit

OGP-Card は、URL から OGP/Twitter Card 情報を取得して表示するサンプルアプリです。
Worker の API と、Lit ベースの Web Component を組み合わせて構成されています。

## 概要

- バックエンド: Cloudflare Workers + Hono
- API: OGP 取得用の `/api/ogp`
- コンポーネント: `ogp-card` Web Component
- アセット配信: Workers の static assets を利用
- ビルド: Vite（Rolldown）でライブラリと Worker を生成（`@cloudflare/vite-plugin`）

## 必要環境

- Node.js 18+
- pnpm
- Wrangler

## セットアップ

依存関係をインストールします。

```bash
pnpm install
```

## 開発コマンド

```bash
pnpm build:lib
```

`vite.config.lib.ts` を使って、`src/components/OGPCard/index.ts` からライブラリをビルドします。
生成物は `public/lib/` 配下に出力されます。

```bash
pnpm build
```

`pnpm build:lib` の後、`vite.config.ts`（`@cloudflare/vite-plugin`）で Worker と静的アセットを `dist/` にビルドします。

```bash
pnpm dev
```

`pnpm build:lib` でライブラリをビルドした後、`vite dev` で Worker を起動します（workerd 上で実行）。
`localhost:3000` でサンプルページにアクセスできます。

```bash
pnpm deploy
```

`pnpm build` の後、`wrangler deploy` でデプロイします。
`wrangler deploy` 単体ではビルドされないため、デプロイにはこちらを使用してください。

## API

### GET /health

サーバー状態を返します。

### GET /api/ogp?url=https://example.com

対象 URL の OGP 情報を取得して JSON で返します。

戻り値の例:

```json
{
  "title": "Example",
  "description": "Example description",
  "image": "https://example.com/ogp.png",
  "url": "https://example.com",
  "cardType": "summary_large_image"
}
```

## サンプルページ

`/sample` で OGP カードのデモが表示されます。
サンプル側では `ogp-card` を使用し、バックエンド API を叩いて情報を取得します。

## プロジェクト構成

```text
.
├── public/
│   └── lib/
│       ├── ogp-card.es.js
│       └── ogp-card.umd.js
├── src/
│   ├── backend/
│   │   ├── services/
│   │   │   ├── ogp/
│   │   │   │   └── index.ts
│   │   │   └── sample/
│   │   │       └── index.tsx
│   │   └── index.ts
│   ├── components/
│   │   └── OGPCard/
│   │       └── index.ts
│   └── types/
│       └── index.d.ts
├── biome.json
├── package.json
├── tsconfig.json
├── vite.config.ts
├── vite.config.lib.ts
├── wrangler.jsonc
├── README.md
├── pnpm-lock.yaml
└── pnpm-workspace.yaml
```

## アセット配信について

`src/components/OGPCard/index.ts` をライブラリ化して、`public/lib/` に出力します。
Vite が `public/` を静的アセットとして扱うため、`/lib/ogp-card.es.js` で公開されます。

この構成により、Worker 本体は API 処理に集中し、静的 JavaScript は軽量に配信できます。

## 注意点

- `ogp-card.es.js` は ESM 形式のため、HTML 側では `type="module"` で読み込む必要があります。
- OGP 取得先のサイトによっては CORS 制約やビューポイントの差異があり、取得できない場合があります。
- API で受け取る URL はエンコード済みの値として扱うようにしてください。

