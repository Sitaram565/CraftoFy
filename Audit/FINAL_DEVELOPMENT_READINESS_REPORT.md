# CRAFTOFY — FINAL AUDIT VALIDATION & DEVELOPMENT READINESS REPORT

**Validation Date:** 2026-12-17  
**Repository Root:** `E:\craftofy-development\craftofy`  
**Mode:** Strictly Read-Only Codebase & Environment Validation (zero source edits, zero dependency changes, zero migrations, zero commits/pushes)  
**Documents Validated:** `Audit/AUDIT_RULES.md`, `Audit/AUDIT_PART_1_REPORT.md`–`AUDIT_PART_5_REPORT.md`, `Audit/REFERENCE_TARGET.md`, `Audit/REFERENCE_VS_CURRENT_TECHNOLOGY_DECISION.md` (plus working-tree check of `Cleanup/CLEANUP_VERIFICATION_REPORT.md`)

> **Executive Verdict:** The technical audit baseline (`f48aebd`) is **valid and matches the current application code byte-for-byte** since pre-audit Windows baseline `fb324c9`. The proposed hybrid architecture (`R3F + Three.js` authoritative 3D + `Photo Sphere Viewer v5` tour + `Express 5 / Drizzle / PostgreSQL`) is **internally consistent** once seven architectural gaps are accounted for. However, **seven concrete prerequisites/assumptions in the proposed First Development Task require adjustment before execution** — most critically: no PostgreSQL instance or `.env` exists locally, `api-server` crashes without `PORT` and lacks `cross-env` in its own `devDependencies`, root `pnpm run build` fails without `PORT`/`BASE_PATH` across both `craftofy` and `mockup-sandbox`, `orval.config.ts` enables `useBigInt: true`, and `14` unguarded `JSON.parse` calls exist across `8` frontend files (not just `App.tsx`).

---

## 1. Audit Baseline Verification

### 1.1 Git Branch, HEAD, and History Continuity
Verified directly via `git status`, `git branch -a`, `git log`, and `git diff`:

- **Current Branch:** `development` (tracking `origin/development`; up to date with remote).
- **Current `HEAD`:** `f48aebd47044f54871987f7ed84d59cc12a52750` (`f48aebd` — `"First final audit complete"`, Sitaram, `2026-12-06 18:08:34 +0530`).
- **Pre-Audit Confirmed Baseline (`fb324c9`):** `fb324c9981599fc2dff7ddd3fcd0d6ded1786589` (`fb324c9` — `"Migrate from Replit to Windows: Setup pnpm and fix initial local run errors"`, Sitaram, `2026-09-18 18:30:14 +0530`) is in current Git history as the **direct parent commit** of `f48aebd`, and is preserved on `backup-branch` / `origin/backup-branch`.
- **Main Branch:** `49d6a7e` (`main`, `origin/main`, `origin/HEAD` — `"Update gitignore for environment secrets"`, `2026-08-17`).

### 1.2 Audited Code vs. Current Working Tree
- **`fb324c9` → `f48aebd` Diff (`git diff --stat fb324c9..f48aebd`):**
  - Added 7 audit governance/report files in `Audit/` (`AUDIT_RULES.md`, `AUDIT_PART_1_REPORT.md`–`AUDIT_PART_5_REPORT.md`, and `0`-byte `REFERENCE_TARGET.md`).
  - Normalized quote style (`'...'` → `"..."`) on 15 lines in `pnpm-workspace.yaml` with **zero functional change**.
  - **Zero changes** to `artifacts/`, `lib/`, `scripts/`, `package.json`, `pnpm-lock.yaml`, or `tsconfig*.json`.
- **Post-`f48aebd` Working-Tree Changes (Uncommitted):**
  - `M Audit/REFERENCE_TARGET.md` — populated locally from `0` bytes (at `f48aebd`) to `29,135` bytes (`1,092` lines).
  - `?? Audit/REFERENCE_VS_CURRENT_TECHNOLOGY_DECISION.md` — untracked (`187,685` bytes, `725` lines, dated `2026-12-11`).
  - `?? Cleanup/` — untracked folder added `2026-12-16` containing `Cleanup/CRAFTOfy-Cleanup-Audit-Prompt.md` (`16,397` bytes) and `Cleanup/CLEANUP_VERIFICATION_REPORT.md` (`45,971` bytes). *(Created after the `2026-12-11` technology decision report.)*

**Baseline Conclusion:** All codebase findings from Reports 1–5 and the Technology Decision Report apply directly to the current `development` `HEAD` (`f48aebd`) with zero application code drift.

---

## 2. Confirmed Findings and Changed Findings

### 2.1 Findings Confirmed Valid Against Current Code
Direct re-inspection of `artifacts/craftofy/src/`, `artifacts/api-server/src/`, `lib/`, `scripts/`, and root manifests confirms:

1. **Client-Only Runtime & Empty Backend/DB:** `pnpm dev` runs only `@workspace/craftofy` (`package.json:6`). `@workspace/api-server` exposes only `GET /api/healthz` (`artifacts/api-server/src/routes/health.ts:6-9`); `lib/db/src/schema/index.ts:20` exports `{}`; `@workspace/api-client-react` has `0` imports in `artifacts/craftofy/src`; `artifacts/craftofy/vite.config.ts` has no `/api` proxy.
2. **Broken 3D Entry Camera, Omitted `+Z` Wall & Missing `onBack`:** `Visualization360.jsx:42, 119, 123, 214-217, 791` sets initial camera and `CAM_PRESETS.front` at `(0, 1.65, 2.0)` with `yaw: Math.PI` facing `+Z` out of an omitted front wall into `bg-black`; `CustomOrder.jsx:612` omits `onBack`; `Visualization360.jsx:542-549` discards room/surface/lighting edits and sets `x: 0, y: 0`.
3. **Zero Panorama / Hotspots / `.glb` / Textures / AI:** `0` `.glb`/`.gltf` files, `0` texture maps, `0` Marzipano/PSV/hotspot implementations, and `0` AI SDKs or backend AI endpoints exist. `RoomAnalysis.jsx:14` omits `setData` and runs a `7.6s` `setTimeout` animation with static metrics; `RoomCapture.jsx` extracts one `0.5s` video frame (`L46`), grabs one 2D `getUserMedia` snapshot (`L89-102`), permits `image/svg+xml` (`L31`), mutates `capture="environment"` (`L269`), and writes ephemeral `blob:` URLs into `localStorage`.
4. **Catalog, Pricing, Order & Security Flaws:** `productApi.js` fetches `https://dummyjson.com` (USD formatted with `₹`); `ProductListPage.jsx:22-27` ignores `categoryId`; `Cart.jsx:65` & `OrderSummary.jsx:32` stub checkout with `alert('Checkout coming soon!')`; `CostEstimator.jsx:121` renders `grand` on all 3 package cards while `data.material` is `undefined`; `FinalSummary.jsx:30, 70` mismatches Order IDs and never clears `craftofy_ai_scanner_data`; `Signup.jsx:37-38` & `Login.jsx:19` store/compare plaintext passwords in `localStorage`; `AdminPanel.jsx:8-9, 276, 289-293` hardcodes and visibly displays admin credentials.

### 2.2 Findings Changed, Refined, or Requiring Re-Verification

| Area | Prior Audit State | Current Validated Finding | Action Needed |
|---|---|---|---|
| **1. `REFERENCE_TARGET.md` Availability** | `0` bytes in Reports 1–5 (`f48aebd`) | Populated locally (`29,135` B / `1,092` lines; uncommitted). Written Marzipano workflow requirements are resolved, **but** M1–M4 videos, 20+ CraftoFy editor screenshots PDF, and `eror__*.mp4` playback remain uninspected (`PENDING REFERENCE FILE ACCESS` for exact CraftoFy UI layout). | Commit `Audit/REFERENCE_TARGET.md`; keep UI layout overhauls gated until visual PDF/videos are reviewed. |
| **2. `pnpm-workspace.yaml` Windows Native Overrides** | Part 5 (`L481`) warned overrides suppress Windows native binaries | `git diff 49d6a7e..fb324c9` proves `win32-x64` MSVC binaries (`esbuild`, `lightningcss`, `@tailwindcss/oxide`, `rollup`) were **already re-enabled** in `fb324c9`. Only `win32-arm64`, `win32-ia32`, `win32-x64-gnu`, and `darwin-*` remain excluded (`"-"`). | Safe for Windows x64 + Linux x64 today; revisit only if macOS/ARM64 devs or native packages (`sharp`/`argon2`) are added. |
| **3. `api-server` Windows Startup (`NEW CATCH`)** | Decision Report §34 proposed replacing `export NODE_ENV=development &&` with `cross-env` | `cross-env` is **missing** from `artifacts/api-server/package.json` and `artifacts/api-server/node_modules/.bin`, **and** `artifacts/api-server/src/index.ts:4-16` throws if `PORT` is unset! | Add `"cross-env"` to `api-server` `devDependencies` AND supply `PORT=8080` (script or env/dev fallback). |
| **4. Root `pnpm run build` Failure (`NEW CATCH`)** | Decision Report §34 assumed `pnpm.cmd run build` passes after Task 1 edits | Both `artifacts/craftofy/vite.config.ts:7-27` and `artifacts/mockup-sandbox/vite.config.ts:8-28` throw if `PORT` or `BASE_PATH` is unset, and root `package.json:8` `build` sets neither! | Supply default `PORT`/`BASE_PATH` or pass env vars in root `build` / `vite.config.ts` while preserving `.replit-artifact` env overrides. |
| **5. `JSON.parse` Crash Scope (`NEW CATCH`)** | Decision Report §34 flagged only `App.tsx:21, 24` | Direct scan found **14 unguarded `JSON.parse` calls across 8 files** (`App.tsx:21,24`, `Login.jsx:18`, `Signup.jsx:34`, `Profile.jsx:52,212,259`, `CustomOrder.jsx:304`, `FinalSummary.jsx:47`, `MyOrders.jsx:86`, `AdminPanel.jsx:161,238,314,315`), plus `App.tsx:60` crashes on JSON `null` (`Object.values(null)`). | Extract a shared type-safe storage parser (`parseStorageJson` / `safeGetArray` / `safeGetObject`) and wire it across all 8 files. |
| **6. Root `preinstall` Script on Windows (`NEW CATCH`)** | Not flagged in prior audits | `package.json:7` `"preinstall": "sh -c '...'"` relies on POSIX `sh`. `sh` is **absent** from standard Windows `$env:PATH` on this machine (`Git\cmd` is on PATH, not `Git\bin`). | Test `pnpm install` under Windows PowerShell before adding packages; replace with Node-based preinstall if `sh` fails. |
| **7. `pnpm run typecheck` Baseline (`REQUIRES VERIFICATION`)** | Assumed clean; unexecuted under read-only rules | `artifacts/craftofy/tsconfig.json` omits `allowJs` while `tsconfig.base.json:13` sets `noImplicitAny: true` and `App.tsx:8-18` imports `.jsx` modules (`Home`, etc.) without `.d.ts` declarations — potential `TS7016` risk. | Run `pnpm.cmd run typecheck` as the very first verification command when starting Task 1 (before any edits). |
| **8. Runtime-Only Items (`REQUIRES VERIFICATION`)** | Noted in Part 2 & 5 | Live PostgreSQL connection, `eror__*.mp4` (`1:47`) visual correlation, mobile Safari `<Canvas>` flex sizing, `ProductDetails` WebGL context toggling, and 17-`pointLight` mobile GPU limits remain unexecuted. | Verify at runtime during Phases 1 and 3. |

---

## 3. First Task Feasibility

**Proposed Task:** *Stabilize Core Backend/DB Foundation, Cross-Platform Workspace Wiring & Frontend Crash Guards*

**Verdict:** **FEASIBLE AND HIGHEST-PRIORITY**, provided the seven blockers/adjustments below are built directly into Task 1's scope before execution.

### 3.1 Missing Prerequisites
1. **PostgreSQL Provisioning & Env Loading:** Confirmed `psql`, PostgreSQL Windows services, `docker`, `podman`, and `.env*` files are all **absent** on this machine. Neither `lib/db/drizzle.config.ts` nor `artifacts/api-server/src/index.ts` loads `.env` (`dotenv` is absent from `pnpm-lock.yaml`). Before running `@workspace/db push`, the team must provision a PostgreSQL instance (Neon free tier, Docker, or local Windows Postgres), create gitignored `.env`, commit a `.env.example`, and load env vars cleanly (e.g., Node 24 `--env-file` or `dotenv`) remembering `drizzle-kit` runs with `cwd = lib/db/`.
2. **Git Working-Tree Checkpoint:** `Audit/REFERENCE_TARGET.md`, `Audit/REFERENCE_VS_CURRENT_TECHNOLOGY_DECISION.md`, `Cleanup/`, and this report sit uncommitted on `development`. Commit or organize docs on `development` before branching `feature/backend-db-foundation`.

### 3.2 Windows Compatibility Risks
- `artifacts/api-server/package.json:7`: `export NODE_ENV=development && pnpm run build && pnpm run start` breaks in Windows CMD/PowerShell. Needs `"cross-env"` added directly to `artifacts/api-server/package.json` `devDependencies` (cannot rely on root hoisting in pnpm) plus `PORT=8080` (or dev fallback in `src/index.ts`).
- `artifacts/api-server/src/index.ts:4-16`: Hard-throws if `PORT` is missing; safe local dev requires `PORT` via script/env or fallback in non-production while honoring `process.env.PORT` in Replit/prod.
- `package.json:7` (`preinstall: "sh -c ..."`): Fails if `pnpm install` runs in a Windows shell without `Git\bin` in `PATH`.
- `scripts/post-merge.sh:4`: Runs `pnpm --filter db push` instead of `@workspace/db` (and is a `#!/bin/bash` Replit hook).

### 3.3 Database Schema Design Risks
- **Zod v3 vs. Zod v4 Split:** `lib/db/src/schema/index.ts:9` comments `import { z } from "zod/v4"`, `drizzle-zod@0.8.3` supports `zod ^3.25.0 || ^4.0.0`, while Orval (`lib/api-zod/src/generated/api.ts`) generates `import * as zod from "zod"` (Zod v3 classic API in `zod@3.25.76`). Mixing `zod` and `zod/v4` types across workspace boundaries will trigger TypeScript incompatibilities. Standardize on `"zod"` across packages (or isolate `drizzle-zod` schemas within `@workspace/db`/`@workspace/api-server` while OpenAPI/Orval owns HTTP contracts).
- **Orval `useBigInt: true` Trap (`lib/api-spec/orval.config.ts:68`):** Any OpenAPI `int64` field generates TypeScript `bigint` + `z.coerce.bigint()`, which crashes `JSON.stringify` in Express/Fetch unless custom serialized. Use UUIDs (`string`/`uuid`) or standard `integer` (no `int64`), and check `useDates: true` (`orval.config.ts:67`) so `api-zod` Date expectations match JSON ISO strings cleanly.
- **Orval Version Skew:** `lib/api-spec/node_modules/orval` is `8.30.0` (`package.json: ^8.9.1`), while checked-in files say `v8.5.3`. Running `codegen` will refresh generated files cleanly.
- **Domain Modeling Risks:**
  - Normalize all spatial dimensions in PostgreSQL to **meters** (`numeric`/`doublePrecision`) with an explicit `measurement_source` enum (`'user_verified' | 'ai_estimated' | 'measured_ar' | 'default'`).
  - Store INR currency amounts as **integers** (rupees or paise consistently), never floating-point.
  - Separate `designs` (`current_version`) from `design_versions` (mutable draft vs. immutable order snapshots), and `scenes` from `panoramas` (`source_type`: `'uploaded_360' | 'rendered_from_3d'`, `related_design_version`) and `hotspots` (`type`: `'info' | 'navigation' | 'product'`).
  - Do **not** statically import `@workspace/db` at module top-level in `/api/healthz` without guarding missing `DATABASE_URL`, or `api-server` will crash on startup whenever a developer/CI runs without a DB (`lib/db/src/index.ts:7-11` throws synchronously on import!).

### 3.4 Backward-Compatible Frontend Contracts (Must Preserve in Task 1)
- All 12 `App.tsx:71-84` routes (`/`, `/products`, `/category/:categoryId`, `/product/:id`, `/cart`, `/login`, `/signup`, `/profile`, `/custom-order`, `/my-orders`, `/admin`, `*`).
- All 8 `localStorage` keys & shapes (`craftofy_cart`, `craftofy_user`, `craftofy_users`, `craftofy_addresses`, `craftofy_custom_orders`, `craftofy_ai_scanner_data`, `craftofy_admin`, `craftofy_settings`).
- `AiScanner` step component props (`{ onNext, onBack?, data, setData }`) and `FinalSummary({ onBack, data })`.
- `pnpm.cmd dev` launching `@workspace/craftofy` cleanly even if PostgreSQL or `@workspace/api-server` is offline.

### 3.5 Build and Typecheck Risks
- `artifacts/craftofy/vite.config.ts:7-27` and `artifacts/mockup-sandbox/vite.config.ts:8-28` throw when `PORT`/`BASE_PATH` are absent during `pnpm.cmd run build`.
- `artifacts/craftofy/tsconfig.json` lacks `allowJs`; importing `.jsx` modules from `.tsx` under `noImplicitAny: true` (`tsconfig.base.json:13`) may emit `TS7016` unless `allowJs: true` + `checkJs: false` (or a `*.d.ts` declaration) is verified.
- `artifacts/craftofy/package.json` declares `zod` under `devDependencies` instead of `dependencies` (fine for Vite bundling, worth normalizing when `craftofy` imports `zod` at runtime).
- `lib/api-client-react/src/custom-fetch.ts:363` calls `fetch` without `credentials: "include"` (safe when using Vite `/api` proxy or same-origin prod, breaks cross-origin HTTP-only session cookies unless updated before Phase 2/deployment).

---

## 4. Architecture Validation & Identified Gaps

The hybrid architecture in `Audit/REFERENCE_VS_CURRENT_TECHNOLOGY_DECISION.md` is **internally consistent** and satisfies `Audit/REFERENCE_TARGET.md`:
- **System A (`@react-three/fiber` + `Three.js` + `@react-three/drei`):** Authoritative editable 3D scene (`RoomShell`, furniture transforms, `.glb`/PBR materials, lighting).
- **System B (`Photo Sphere Viewer v5` — MIT, built on Three.js):** Immersive multi-scene 360° tour (`VirtualTourPlugin`, `MarkersPlugin`, `EquirectangularTilesAdapter`, yaw/pitch/FOV limits, autorotate, touch/pinch).
- **Database (`PostgreSQL + Drizzle ORM`):** Single source of truth linking `designs`, `design_versions`, `rooms`, `scenes`, `scene_objects`, `panoramas`, `hotspots`, `products`, `estimates`, and `orders`.

### Seven Architectural Gaps to Resolve Before Implementation of Affected Phases
1. **3D-to-Spherical Hotspot Re-Projection (`Phase 6`):** Moving a furniture object in System A invalidates hardcoded `(yaw, pitch)` hotspots in System B. Product/info hotspots tied to a `scene_object_id` must auto-recompute `(yaw, pitch)` from `objectWorldPos - sceneCameraPos` whenever a panorama snapshot is regenerated.
2. **Uploaded 360° Panorama vs. Rendered 3D Snapshot Ownership (`Phase 6`):** Customers uploading an existing 360° equirectangular photo (`REFERENCE_TARGET.md` §9B) do not have an identical parametric `RoomShell`. `panoramas` must distinguish `source_type = 'uploaded_360'` vs `'rendered_from_3d'` so 3D edits never accidentally overwrite an authentic uploaded room tour without user consent.
3. **Browser vs. Server 3D-to-Panorama Export Resource Limits (`Phase 6`):** Generating 6 cubemap faces (`WebGLCubeRenderTarget`) on low-RAM mobile browsers can trigger WebGL context loss, while headless server Playwright requires GPU/SwiftShader containers. Phase 6 should run adaptive-resolution browser export (e.g., `2048×1024` mobile / `4096×2048` desktop) uploading to R2, with instant R3F **"Live 360° Look Mode"** as a fallback when a snapshot is stale.
4. **Dual WebGL Context Isolation (`Phases 3 & 6`):** Never keep R3F `<Canvas>` and PSV `<Viewer>` mounted simultaneously (`display: none` retains GPU contexts and hits iOS/Android 8–16 WebGL context limits). Unmount/dispose the inactive viewer cleanly on mode toggle.
5. **Cross-Origin Cookie Credentials (`Phase 2`):** `lib/api-client-react/src/custom-fetch.ts:363` omits `credentials: "include"`, and `artifacts/api-server/src/app.ts:28` uses wildcard `cors()`. Both must support `credentials: "include"` + strict allowlisted `CORS_ORIGIN` for HTTP-only session cookies across dev/prod topologies.
6. **Guest-to-Authenticated Draft/Cart Merge (`Phases 2, 4, 8`):** Storefront visitors and `CustomOrder` users currently act anonymously in `localStorage`. Define explicit guest token / post-login import behavior so cart items and drafts survive authentication.
7. **Unified `ManualWizard` & `AiScanner` Data Model (`Phases 4 & 8`):** Both flows must reference the same canonical `products`, `material_variants`, and `orders` schema (`order_type: 'manual_custom' | 'ai_room_design' | 'catalog_cart'`).

---

## 5. Corrected Implementation Sequence & Parallelism

```
[Phase 1: Backend/DB Foundation, Cross-Platform Wiring & Crash Guards]  (SEQUENTIAL GATE)
       │
       ├──────────────────────────────────┐
       ▼ (Parallel Track A)               ▼ (Parallel Track B — disjoint files)
[Phase 2: Auth, RBAC & Isolation]  [Phase 3: Canonical Scene Store & 3D Fixes]
       │                                  │
       ├──────────────────┐               │
       ▼ (Parallel C)     ▼ (Parallel D)◄─┘
[Phase 5: Object Storage  [Phase 4: Unified Catalog,
 & Capture Hardening]      .glb Pipeline & 3D Transforms]
       │                  │
       └────────┬─────────┴───────────────┐
                ▼ (Parallel E)            ▼ (Parallel F — needs Reference Access for final UI)
       [Phase 7: Real AI Room     [Phase 6: Photo Sphere Viewer v5,
        Analysis & Confirmation]   Hotspots & 3D→Pano Sync]
                │                         │
                └────────────┬────────────┘
                             ▼
                [Phase 8: Server Estimates, Design Snapshots & Real Checkout]
                             │
                             ▼
                [Phase 9: E2E QA, Mobile Tuning & Owner-Approved Cleanup]
```

### Dependency Justification
- **Must be Sequential First:** **Phase 1** establishes `lib/db/src/schema`, `api-server` cross-platform boot, OpenAPI/Orval codegen, Vite proxy, and frontend crash guards.
- **Safe Parallel Pair 1 (`Phase 2` || `Phase 3`):** Auth/RBAC (`auth/`, `Profile`, `AdminPanel`, `MyOrders`, `/api/auth/*`) and 3D stabilization (`Visualization360.jsx`, `store/sceneStore.ts`, `CustomOrder.jsx:612`) operate on disjoint files once Phase 1 lands.
- **Safe Parallel Pair 2 (`Phase 4` || `Phase 5`):** Unified catalog + `.glb` loader (`ProductListPage`, `ProductDetails`, `ManualWizard`, `/api/products`) and Object Storage + `RoomCapture.jsx` hardening (`/api/uploads`) operate on disjoint modules once Phases 1–3 land (`Phase 5` requires `Phase 2` auth so uploads are gated).
- **Safe Parallel Pair 3 (`Phase 6` || `Phase 7`):** Once Phases 2, 3, 4, and 5 land (and Owner Reference visual files are verified for Phase 6 UI chrome), `RoomAnalysis.jsx` + `/api/ai/analyze-room` (`Phase 7`) and `PhotoSphereViewer` + `/api/panoramas` (`Phase 6`) can proceed in parallel against the shared Phase 3 `SceneSchema`.
- **Sequential Final Gates (`Phase 8` → `Phase 9`):** Estimates, frozen `design_snapshots`, and checkout (`Phase 8`) depend on Phase 2 (auth), Phase 4 (products/materials), and Phase 6 (panorama version refs). Full E2E Playwright, mobile WebGL/PSV tuning, and owner-approved cleanup (`Phase 9`) close out the build. *(Note: `Vitest` unit/API test runner setup should be bootstrapped inside Phase 1/2 so every subsequent phase ships with automated tests rather than deferring all testing to Phase 9.)*

---

## 6. Dependency and Technology Decisions

| Layer | Confirmed Decision | Version / License Verified | Key Constraint / Action |
|---|---|---|---|
| **Frontend & Store** | React 19 + Vite 7 + Tailwind v4 + Zustand + TanStack Query | MIT (`react@19.1.0`, `vite@7.3.6`, `@tanstack/react-query` installed) | Migrate `.jsx` incrementally to `.tsx`; mount `ErrorBoundary`; add `React.lazy` in Phase 8. |
| **Editable 3D (System A)** | `@react-three/fiber` + `Three.js` + `@react-three/drei` | MIT (`three@0.184.0`, `r3f@9.7.0`, `drei@^10.7.7` installed) | Fix outward camera, cap lights (`17` → `2–4` + `<Environment>`), add `webglcontextlost`. |
| **360° Tour (System B)** | **Photo Sphere Viewer v5** (`core`, `VirtualTourPlugin`, `MarkersPlugin`, `EquirectangularTilesAdapter`) | MIT (actively maintained; built on Three.js) | Replaces archived `google/marzipano` (`0.10.2`, Jun 2022). Unmount R3F when PSV active. |
| **3D Assets & Textures** | `.glb` (glTF 2.0) + `glTF-Transform` + `Draco` + `KTX2/Basis` | MIT / Apache-2.0 | Host Draco/KTX2 WASM decoders in `public/`; keep procedural mesh fallback per SKU until `.glb` uploaded. |
| **Backend & Contract** | Express 5 + Zod + OpenAPI 3.1 + Orval (`@workspace/api-server`, `@workspace/api-spec`) | MIT (`express@5.2.1`, `orval@8.30.0`, `zod@3.25.76`) | Remove `useBigInt: true` in `orval.config.ts` or avoid `int64`; keep single `"zod"` v3/v4 boundary. |
| **Database** | PostgreSQL + Drizzle ORM + Drizzle-Zod (`@workspace/db`) | PostgreSQL License / Apache-2.0 (`drizzle-orm@0.45.2`) | Provision Neon (hosted free) or local Docker Postgres; never static-throw on `/api/healthz` if DB optional. |
| **Auth / Security** | HTTP-only session cookies + `node:crypto` `scrypt` (or `argon2`) + Express RBAC | Node Built-in / MIT | Add `credentials: "include"` in `custom-fetch.ts`; restrict `cors()`; remove hardcoded `AdminPanel` creds. |
| **Object Storage** | **Cloudflare R2** (`@aws-sdk/client-s3`) or self-hosted **SeaweedFS** (`Apache 2.0`) | Free tier `10 GB`, `$0` egress (R2) / Apache-2.0 | **Never use MinIO or Garage (`AGPL-3.0`)** in proprietary SaaS. |
| **AI / Vision** | **Phase 1:** Google Gemini Multimodal API (**Paid Tier** server-side); **Phase 2 (if self-hosted):** Python `FastAPI` + `OpenCV` + `RT-DETR` + `SAM 2` + `Depth Anything V2 Small` | Paid API (data-private) / Apache-2.0 | **Strictly exclude:** Gemini Free Tier (trains on user photos), Ultralytics YOLO (`AGPL-3.0`), Depth Anything V2 Base+ (`CC-BY-NC-4.0`), Apple Depth Pro (`AMLR`), Inria 3DGS (`Non-Commercial`). |
| **Hosting** | **Cloudflare Pages** (SPA) + Fly/Railway/VPS (`Express 5`) + Neon Postgres | Commercial free tiers / ~$5–7/mo API | **Strictly avoid:** Vercel Hobby (non-commercial restriction) and Render Free Postgres (30-day data deletion). |
| **QA & Logging** | `Vitest` + `Playwright` + `Pino` (already installed) | MIT / Apache-2.0 | Set up `Vitest` early (Phase 1/2); run headless Chromium `--use-gl=angle` for WebGL CI checks. |

---

## 7. Remaining Unresolved Owner Decisions

Do **not** assume or fabricate owner answers; obtain explicit sign-off on these 7 items:

1. **3D Asset Sourcing & Licensing:** Will `.glb` furniture models and PBR textures be modeled internally in Blender, supplied by manufacturing partners, or sourced from CC0 libraries (e.g., AmbientCG / Poly Haven for materials)?
2. **Hosting & Monthly Budget Target:** Launch on `$0/mo` prototype tier (Cloudflare Pages + R2 + Neon + sleeping Render web service) or `~$5–10/mo` always-on Node API host + paid Gemini API token budget? Also confirm local PostgreSQL setup preference on Windows (Neon dev branch vs. Docker vs. native Windows Postgres).
3. **Storage Provider:** **Cloudflare R2** (recommended `$0` egress), self-hosted **SeaweedFS**, or Replit Object Storage?
4. **Checkout & Payment Scope (v1):** Consultation / Cash-on-Delivery order submission (`FinalSummary` style) first, or immediate online payment gateway integration (**Razorpay / Stripe** requiring merchant KYC)?
5. **Windows, macOS & Replit Support Scope:** Must `.replit`, `.replit-artifact/*`, `/__mockup`, and `scripts/post-merge.sh` remain actively maintained alongside Windows? Do any contributors use macOS (`darwin-*`) or Windows ARM64 (currently blocked by `pnpm-workspace.yaml` overrides)?
6. **Original Visual Reference Access (`AUDIT_RULES.md` §2 & §15):** Provide access to the **M1–M4 reference videos** and **20+ screenshot PDF** of CraftoFy's target editor layout before Phase 6 UI chrome implementation begins (and confirm whether `attached_assets/eror__1781324889245.mp4` covers all current defect recordings).
7. **Post-Audit Cleanup Authorization (`Cleanup/CLEANUP_VERIFICATION_REPORT.md`):** Confirm external archiving of `attached_assets/` (`~207.8 MB`, including `Craftofy-Order_1786946455102.zip`) and approve or reject removal of `artifacts/mockup-sandbox/`, unused `components/ui/*.tsx`, `pages/not-found.tsx`, and `replit.md` (deferred to Phase 9 unless explicitly scheduled earlier).

---

## 8. Agent Responsibilities & Coordination Rules

- **Single-Writer Rule:** Only one agent may edit a given file or domain module at a time. Parallel feature branches are permitted strictly across disjoint paths (e.g., `Phase 2` auth/admin vs. `Phase 3` 3D viewer).
- **Mandatory Two-Agent Verification:** Every phase requires one **Primary Implementer** and one independent **Reviewer Agent** checking `pnpm typecheck`, `pnpm build`, security/license compliance, and zero regression before merging into `development`.

| Phase / Role | Primary Agent | Reviewer Agent | Core Ownership |
|---|---|---|---|
| **Phase 1 — Foundation** | **Codex** | **Gemini / Antigravity** | Drizzle schema, `api-server` Windows/PORT wiring, Vite proxy, OpenAPI/Orval, crash guards |
| **Phase 2 — Auth & RBAC** | **Claude Code** | **Codex** | `scrypt` hashing, HTTP-only cookies, RBAC middleware, user-scoped `Profile`/`MyOrders`/`AdminPanel` |
| **Phase 3 — 3D Stabilization** | **Gemini / Antigravity** | **Claude Code** | `Visualization360` inward camera, `+Z` wall, `onBack`, tabs, light cap, `Zustand`/`Zod` scene store |
| **Phase 4 — Catalog & `.glb`** | **Claude Code** | **Codex** | Postgres `products`, `/category/:id` fix, `useGLTF`/Draco/KTX2, object move/rotate/scale |
| **Phase 5 — Storage & Capture** | **Codex** | **Gemini / Antigravity** | R2/S3 presigned uploads, `RoomCapture` MIME/blob/camera fixes, multi-keyframe video sampler |
| **Phase 6 — 360° Tour & Hotspots** | **Claude Code** | **Gemini / Antigravity** | Photo Sphere Viewer v5, Info/Navigation hotspots, 3D-to-panorama export & version staleness |
| **Phase 7 — Real AI Analysis** | **Gemini / Antigravity** | **Claude Code** | `/api/ai/analyze-room` (Gemini Paid API + Zod), `RoomAnalysis` `setData`, confidence confirmation UI |
| **Phase 8 — Estimates & Orders** | **Codex** | **Claude Code** | `CostEstimator` fix, server `/api/estimates`, frozen `design_snapshots`, cart checkout, `React.lazy` |
| **Phase 9 — QA & Cleanup** | **Codex + Gemini CLI** | **Claude Code + Owner** | Vitest/Playwright CI gates, mobile WebGL/PSV tuning, owner-approved asset/UI cleanup |
| **Focused UI Polish (Support)** | **Cursor** | **Codex / Claude Code** | Localized Tailwind/CSS/responsive component fixes under single-writer lock |

---

## 9. Git Branching and Checkpoint Strategy

1. **Protect Historical Baselines:** Keep `backup-branch` (`fb324c9`) untouched and never force-push `main` (`49d6a7e`) or `development` (`f48aebd`).
2. **Pre-Implementation Documentation Checkpoint on `development`:** Before creating Phase 1's branch, cleanly commit (or explicitly separate) the currently uncommitted documentation updates (`Audit/REFERENCE_TARGET.md`, `Audit/REFERENCE_VS_CURRENT_TECHNOLOGY_DECISION.md`, `Audit/FINAL_DEVELOPMENT_READINESS_REPORT.md`, and `Cleanup/*` per owner intent) so `development` starts from a clean working tree.
3. **Short-Lived Feature Branches:** Create `feature/<phase-slug>` off `development` (first branch: `feature/backend-db-foundation`).
4. **WIP Checkpoints on Feature Branches Only:** Save incomplete work with `wip: <description>` commits on `feature/*` — never push unfinished `wip:` work to `development` or `main`.
5. **Merge Gate:** Squash/merge `feature/*` into `development` only after automated checks (`typecheck`, `build`, tests) and second-agent review pass. Promote `development` → `main` only after end-to-end verification.

---

## 10. Exact First Implementation Task

**Task Title:** `Phase 1: Stabilize Core Backend/DB Foundation, Cross-Platform Workspace Wiring & Frontend Crash Guards`  
**Feature Branch:** `feature/backend-db-foundation` (branched off clean `development`)  
**Prerequisite Before First Edit:** Provision PostgreSQL `DATABASE_URL` (local/Docker/Neon) and run baseline `pnpm.cmd run typecheck` to observe any pre-existing `TS7016` / `.jsx` import behavior.

### Exact Scope & File Changes

1. **Cross-Platform Workspace & Server Boot Wiring:**
   - `artifacts/api-server/package.json`: Add `"cross-env": "^10.1.0"` to `devDependencies` (note: check `package.json` `preinstall` `sh -c` behavior on Windows if running `pnpm install`; replace `preinstall` with a Node cross-platform check if `sh` fails). Replace `"dev": "export NODE_ENV=development && ..."` (`L7`) with cross-platform `cross-env NODE_ENV=development PORT=8080 ...` (using `--env-file` or dotenv if `.env` is used).
   - `artifacts/api-server/src/index.ts`: Preserve strict `PORT` in production while allowing safe dev default (`8080`) or explicit `.env` loading so local Windows startup works cleanly.
   - `artifacts/api-server/src/app.ts` & `src/routes/health.ts`: Replace wildcard `cors()` (`app.ts:28`) with env-configured `CORS_ORIGIN` (defaulting safely to `http://localhost:5173` in dev, `credentials: true`); add DB connectivity probe in `/api/healthz` that reports `{ status: "ok", db: "connected" | "not_configured" | "error" }` **without crashing server startup** if `DATABASE_URL` is absent in frontend-only checks.
   - `artifacts/craftofy/vite.config.ts`: Add `server.proxy["/api"]` targeting `process.env.VITE_API_PROXY_TARGET ?? "http://localhost:8080"` (`changeOrigin: true`); provide safe non-throwing defaults for `PORT` (`5173`) and `BASE_PATH` (`/`) when invoked via root `pnpm run build` (keeping `.replit-artifact` env overrides intact), and similarly check `artifacts/mockup-sandbox/vite.config.ts` (`PORT=8081`, `BASE_PATH=/__mockup`) so root `pnpm run build` exits `0`.
   - `scripts/post-merge.sh`: Fix `L4` from `pnpm --filter db push` to `pnpm --filter @workspace/db push`.
   - Root `.env.example`: Document `PORT`, `DATABASE_URL`, `CORS_ORIGIN`, `BASE_PATH` (never commit real secrets).

2. **PostgreSQL + Drizzle Baseline Schema (`lib/db/`):**
   - `lib/db/drizzle.config.ts` & `lib/db/src/index.ts`: Ensure `.env` loading works whether invoked from repo root or `lib/db/`.
   - `lib/db/src/schema/`: Replace empty `export {}` with modular, normalized Drizzle tables reserving canonical relationships for Phases 2–8:
     - `users`, `sessions`
     - `products`, `product_variants`, `assets_3d`, `material_variants`
     - `designs`, `design_versions`, `rooms`, `scenes`, `scene_objects`, `panoramas`, `hotspots`
     - `estimates`, `orders`, `order_items`, `app_settings`
   - Keep Zod imports uniform (`"zod"`, not mixed `zod` + `zod/v4`), metric units (`_m` / `_cm`), integer currency (INR), and explicit `measurement_source` & `panorama.source_type` / `related_design_version` columns.

3. **OpenAPI / Orval Contract Baseline (`lib/api-spec/`):**
   - `lib/api-spec/orval.config.ts`: Remove `useBigInt: true` (`L68`) or ensure no `int64` schemas emit `bigint` (preventing `JSON.stringify` runtime crashes); verify `custom-fetch.ts` handles relative `/api` proxy cleanly.
   - `lib/api-spec/openapi.yaml`: Extend `HealthStatus` (e.g., optional `db` status) and baseline health/catalog/schema components, then run `pnpm --filter @workspace/api-spec run codegen` to refresh `@workspace/api-zod` and `@workspace/api-client-react`.

4. **Frontend Crash Guards & `tsconfig` Hygiene (`artifacts/craftofy/`):**
   - `artifacts/craftofy/tsconfig.json`: Verify `pnpm run typecheck`; if `.jsx` imports trigger `TS7016`, configure `"allowJs": true` with `"checkJs": false` (preserving strict TS checking on `.ts`/`.tsx` while Phase 3+ migrates `.jsx` files).
   - `artifacts/craftofy/src/main.tsx` & `src/App.tsx`: Mount existing `ErrorBoundary` (`src/components/error-boundary.tsx`) wrapping `<App />` (plus route-level `resetKey={location.pathname}`).
   - `artifacts/craftofy/src/lib/storage.ts` (new helper): Provide `safeReadJsonObject` / `safeReadJsonArray` with `try/catch` **and** runtime type checks (`!Array.isArray(v) && typeof v === 'object' && v !== null` for cart/user/settings; `Array.isArray(v)` for orders/users/addresses) and apply across **all 14 unguarded `JSON.parse` call sites** (`App.tsx:21,24`, `Login.jsx:18`, `Signup.jsx:34`, `Profile.jsx:52,212,259`, `CustomOrder.jsx:304`, `FinalSummary.jsx:47`, `MyOrders.jsx:86`, `AdminPanel.jsx:161,238,314,315`) plus guard `Object.values(cart)` in `App.tsx:60`.

### Explicit Non-Goals (Do NOT Change in Task 1)
- Do **not** alter 3D rendering, camera presets, or UI inside `Visualization360.jsx`, `RoomCapture.jsx`, `RoomAnalysis.jsx`, `DesignEditor.jsx`, or storefront styling.
- Do **not** delete, move, or rename `attached_assets/`, `artifacts/mockup-sandbox/`, `components/ui/*.tsx`, `pages/not-found.tsx`, or `replit.md`.
- Do **not** change existing `localStorage` key names or data schemas so all existing demo flows keep working.
- Do **not** add live AI provider keys, payment gateways, or auth/password routes yet.

---

## 11. Acceptance Criteria and Testing Strategy

### 11.1 Task 1 Acceptance Criteria
1. **Typecheck & Build Pass Cleanly:** `pnpm.cmd run typecheck` and `pnpm.cmd run build` exit `0` across root, `lib/*`, `artifacts/*`, and `scripts` in Windows PowerShell without manual env workarounds.
2. **Cross-Platform Backend Boot:** `pnpm.cmd --filter @workspace/api-server run dev` starts cleanly in Windows PowerShell and serves `200 OK` on `GET http://localhost:8080/api/healthz` (with JSON `{ status: "ok", db: ... }`).
3. **Vite Proxy Verified:** Starting both `@workspace/api-server` and `pnpm.cmd dev` (`:5173`) serves `200 OK` from `GET http://localhost:5173/api/healthz`; stopping `@workspace/api-server` still allows `pnpm.cmd dev` and all existing frontend routes to load normally.
4. **PostgreSQL Push Succeeds:** `pnpm.cmd --filter @workspace/db run push` applies all baseline Drizzle tables cleanly against a provisioned `DATABASE_URL` with zero errors, and `/api/healthz` reports `db: "connected"`.
5. **Orval Codegen Clean:** `pnpm.cmd --filter @workspace/api-spec run codegen` completes with exit code `0` and leaves `typecheck:libs` green.
6. **Frontend Crash Immunity:** Writing malformed JSON (`"{bad"`), `null`, or wrong-type JSON (`"[]"`) into `craftofy_cart`, `craftofy_user`, `craftofy_custom_orders`, `craftofy_users`, `craftofy_addresses`, or `craftofy_settings` recovers gracefully without throwing or white-screening; throwing a render error triggers `ErrorBoundary` fallback + `"Try again"` recovery.
7. **Zero UI/Flow Regressions:** All 12 routes, storefront DummyJSON browsing, `ManualWizard`, and `AiScanner` behave identically to baseline `f48aebd`.

### 11.2 Continuous Testing Strategy (Phases 1–9)
- **Phase 1–2 (Test Harness Bootstrapping):** Add `Vitest` unit/integration tests for `safeReadJson*` storage guards, Drizzle schema/Zod contracts, server `/api/healthz`, and Phase 2 auth/RBAC isolation tests (`401`/`403` unauthenticated `/api/admin/*`, user A vs. user B isolation).
- **Phase 3–4 (3D & Pricing/Catalog Unit Tests):** Unit test camera preset vector math (ensuring inward frustum intersection on `Visualization360`), unit conversions (`ft`/`cm` ↔ `m`), catalog `/category/:id` query filtering, and `CostEstimator` per-package calculation.
- **Phase 5–7 (Contract & Validation Tests):** Integration tests rejecting `image/svg+xml` and oversized uploads, Zod schema validation on `/api/ai/analyze-room` responses, and `related_design_version` staleness flagging when 3D scene edits occur.
- **Phase 8–9 (Playwright E2E + Mobile CI Gate):** Headless Chromium (`--use-gl=angle`) Playwright E2E covering signup/login, storefront → cart → checkout, `CustomOrder` (`ManualWizard` + `AiScanner` → non-black 3D `<canvas>` screenshot pixel assertion + `← Back` navigation + PSV 360° tour hotspot interaction → order submission → `/my-orders`), plus manual/device verification on iOS Safari and Android Chrome.
