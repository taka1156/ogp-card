---
name: ogp-card
description: >
  Overview of the ogp-card project (Cloudflare Workers + Hono OGP API and
  the Lit `ogp-card` Web Component). Use when: starting work in this repo,
  locating where logic lives, choosing commands to build/run, or answering
  questions about the architecture, API, or deployment.
---

# Project Overview: ogp-card

Fetches OGP / Twitter Card metadata from a URL and renders it as a card.
A Cloudflare Worker serves the API plus static assets, and a Lit Web Component
(`<ogp-card>`) consumes the API on the client side.

## Stack

| Area | Tech |
|---|---|
| Runtime | Cloudflare Workers (`wrangler`, `nodejs_compat`) |
| Server framework | Hono |
| HTML parsing | cheerio |
| Web Component | Lit (peer dependency, decorators) |
| Build / dev server | Vite 8 (Rolldown + Oxc) with `@cloudflare/vite-plugin` |
| Library build | Vite lib mode (`vite.config.lib.ts`, ES + UMD) |
| Lint / Format | Biome (tabs, lineWidth 100) |
| Package manager | pnpm |
| Language | TypeScript |

## Directory Map

```text
src/
├── backend/
│   ├── index.ts                 # Worker entry (wrangler "main"): routes, CORS, caching
│   └── services/
│       ├── ogp/index.ts         # ogpParser(): fetch target URL, extract meta via cheerio
│       └── sample/index.tsx     # HTML for the /sample demo page
├── components/OGPCard/index.ts  # <ogp-card> Lit component (library entry)
└── types/index.d.ts             # Global `OGP` type (no import needed)
public/lib/                      # Library build output (ogp-card.es.js / .umd.js), served at /lib/
dist/                            # `vite build` output: dist/ogp_card (Worker) + dist/client (assets)
vite.config.ts                   # Worker build + dev server (cloudflare() plugin, port 3000)
vite.config.lib.ts               # <ogp-card> library build
```

## Routes (`src/backend/index.ts`)

| Route | Behavior |
|---|---|
| `GET /health` | Returns server status JSON |
| `GET /sample` | Demo page using `<ogp-card>` |
| `GET /api/ogp?url=<encoded URL>` | Returns `OGP` JSON. 400 if `url` missing, 502 on fetch failure or missing title (`Cache-Control: no-store`). Success is cached 1h (`Cache-Tag: ogp-data`) |
| `GET *` | Proxied to static assets (`ASSETS` binding, `run_worker_first: true`) |

- CORS: allows origins ending with `.taka1156.site` or starting with `ORIGIN_URL_DEV`; otherwise falls back to `ORIGIN_URL_PROD`. Methods: `GET`, `OPTIONS`.
- `url` is passed through `decodeURIComponent` in `ogpParser`, so callers must send it encoded.
- Meta fallback order: `og:*` → `twitter:*` → plain `<title>` / `description`; `cardType` defaults to `summary`.

## Component (`<ogp-card>`)

- Defined with `@customElement("ogp-card")`.
- Attribute `backend-url` points at the Worker; it calls `/api/ogp` with an AbortController.
- Distributed as ESM (`type="module"` required) and UMD from `/lib/`.

## Environment Variables

See `.example.vars` (copy to `.dev.vars` for local dev):

- `ORIGIN_URL_DEV` — allowed dev origin for CORS
- `ORIGIN_URL_PROD` — fallback CORS origin in production

## Commands

```bash
pnpm install
pnpm build:lib  # vite build --config vite.config.lib.ts -> public/lib/
pnpm build      # build:lib + vite build -> dist/
pnpm dev        # build:lib + vite dev on 0.0.0.0:3000 (Worker runs in workerd)
pnpm deploy     # build + wrangler deploy (uses dist/ogp_card/wrangler.json)
pnpm check      # biome check --write (lint + format)
```

Use `pnpm deploy`, not bare `wrangler deploy`: wrangler no longer runs the build itself.

## Gotchas

- Build and dev are owned by Vite: don't add `build`, `dev` or `assets.directory` to `wrangler.jsonc` (the plugin ignores or overrides them).
- `vite.config.lib.ts` sets `publicDir: false` because its output lives inside `public/`.
- `OGP` is a global ambient type in `src/types/index.d.ts`; don't import it.
- Biome only covers `src/**/*.ts(x)`, `vite.config.ts`, `vite.config.lib.ts`, `wrangler.jsonc`, `package.json`.
- Always use pnpm.
