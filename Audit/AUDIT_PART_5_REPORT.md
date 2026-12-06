# CraftoFy — Final Consolidated Technical Audit Report (Part 5/5)
## Backend, Data, Storage, Orders, Security & Master Consolidation

**Audit Phase:** Part 5 of 5 — Final Consolidated Audit (Read-Only)  
**Date:** 2026-12-06  
**Repository Root:** `E:\craftofy-development\craftofy`  
**Git Branch:** `development`  
**Git Working-Tree Status:** ` M pnpm-workspace.yaml` (pre-existing quote normalization) + `?? Audit/` (`AUDIT_RULES.md`, empty `REFERENCE_TARGET.md`, `AUDIT_PART_1_REPORT.md`–`AUDIT_PART_5_REPORT.md`) — *matches Parts 1–4; no unexpected modifications*.  
**Reference Comparison Status:** **PENDING OWNER REFERENCE COMPARISON** (`Audit/REFERENCE_TARGET.md` verified at `0` bytes / empty).

---

## 1. Executive Summary

Across all five audit phases, the CraftoFy repository (`E:\craftofy-development\craftofy`, branch `development`) is verified to be a **visually rich, client-only React + Vite + Three.js prototype layered onto a scaffolded, mostly unused Replit pnpm monorepo**.

- **What Actually Works (`REAL` / `PARTIAL`):**
  - Storefront UI and navigation (`NavBar`, `BottomNav`, `Footer`, `Home`, `ProductListPage`, `ProductDetails`, `Cart`) running on React `19.1.0`, `react-router-dom` `7.18.3`, and Tailwind CSS v4, pulling live demo products from `https://dummyjson.com`.
  - Real WebGL rendering via `@react-three/fiber` (`9.7.0`) and `three` (`0.184.0`) across `Visualization360.jsx`, `ProductPreview3D` (`CustomOrder.jsx`), and `ProductDetails.jsx`.
  - Client-side order creation (`ManualWizard` and `AiScanner`) storing records in browser `localStorage`, plus a local status tracker in `MyOrders.jsx` and local admin order-status mutation in `AdminPanel.jsx`.
- **Critical Architectural Reality:**
  - **Zero functional backend domain:** `artifacts/api-server` exposes only `GET /api/healthz`; `lib/db/src/schema/index.ts` is completely empty (`export {}`); Vite does not proxy `/api`; `pnpm.cmd dev` only launches the frontend.
  - **Zero AI/CV processing:** `RoomAnalysis.jsx` runs a `7.6s` hardcoded `setTimeout` animation (`6–8`, `4`, `3` static metrics) and never even accepts `setData`; `RoomCapture.jsx` saves non-persistent `blob:` URLs (and extracts only 1 `0.5s` frame from videos or 1 2D webcam snapshot for "Live Scan").
  - **Confirmed 3D black-screen bug + zero Marzipano panorama:** `Visualization360.jsx` initializes the camera at `(0, 1.65, +2.0)` with `yaw = Math.PI` facing `+Z` out of an omitted front wall into pure `bg-black`; no Marzipano/equirectangular panorama viewer, hotspots, multi-scene switching, `.glb` models, or texture maps exist.
  - **Critical security flaws:** Plaintext user passwords stored in `localStorage['craftofy_users']`, hardcoded plaintext admin credentials exposed in `AdminPanel.jsx` source and rendered directly in the login box, client-only `craftofy_admin = '1'` flag, and unisolated browser-global PII/orders.

---

## 2. Current Project Structure

- **`artifacts/craftofy/` (`@workspace/craftofy` — `KEEP`):** Active React + Vite storefront, CustomOrder wizard, 3D viewer, auth/profile/orders/admin JSX pages, plus 55 unused `.tsx` shadcn/ui primitives (`src/components/ui/*.tsx`) and unused `not-found.tsx` / `error-boundary.tsx`.
- **`artifacts/api-server/` (`@workspace/api-server` — `NEEDS VERIFICATION / KEEP SCAFFOLD`):** Express 5 + Pino server exposing only `/api/healthz` (`src/index.ts`, `src/app.ts`, `src/routes/health.ts`, `build.mjs`).
- **`artifacts/mockup-sandbox/` (`@workspace/mockup-sandbox` — `UNUSED / DUPLICATE UI`):** Replit Canvas preview Vite app on port `8081` (`/__mockup`) with an empty `src/.generated/mockup-components.ts` (`modules = {}`) and a divergent copy of 55 shadcn/ui `.tsx` primitives.
- **`lib/db/` (`@workspace/db` — `KEEP SCAFFOLD`):** Drizzle ORM + `pg` pool (`src/index.ts`, `drizzle.config.ts`) with empty `src/schema/index.ts` (`export {}`).
- **`lib/api-spec/`, `lib/api-zod/`, `lib/api-client-react/` (`KEEP SCAFFOLD`):** OpenAPI 3.1 + Orval codegen pipeline currently generating only `healthCheck` (`@workspace/api-client-react` has `0` imports in `artifacts/craftofy/src`).
- **`scripts/` (`@workspace/scripts` — `NEEDS VERIFICATION`):** `src/hello.ts` placeholder and `post-merge.sh` (note `pnpm --filter db push` filter mismatch against `@workspace/db`).
- **`attached_assets/` (~207.2 MB — `UNUSED / LEGACY`):** 0 imports in `src/`. Includes the 181 MB `Craftofy-Order_1786946455102.zip` (legacy workspace backup with `.git/` and zero 3D assets), 18.6 MB `eror__1781324889245.mp4`, 4 unused multi-MB images, and 2 prompt `.txt` files.
- **`Audit/` (`KEEP`):** `AUDIT_RULES.md`, empty `REFERENCE_TARGET.md`, and `AUDIT_PART_1_REPORT.md`–`AUDIT_PART_5_REPORT.md`.

---

## 3. Current Architecture

*(Consolidated from Parts 1–5)*

- **Active Runtime (`pnpm.cmd dev`):** Starts only `artifacts/craftofy` Vite dev server (`PORT=5173`, `BASE_PATH=/`).
- **External Data Dependency:** `artifacts/craftofy/src/api/productApi.js` fetches ready-made products over `axios` from `https://dummyjson.com`.
- **Persistence:** 100% browser `localStorage` across 8 keys (`craftofy_cart`, `craftofy_user`, `craftofy_users`, `craftofy_addresses`, `craftofy_custom_orders`, `craftofy_ai_scanner_data`, `craftofy_admin`, `craftofy_settings`).
- **Disconnected Monorepo Backend:** `artifacts/api-server`, `lib/db`, and `lib/api-client-react` have zero domain endpoints, zero DB tables, no Vite `/api` proxy, and a POSIX-only `export NODE_ENV=development` script in `artifacts/api-server/package.json:7`.

---

## 4. Current User Flow

- **Storefront Routes (`artifacts/craftofy/src/App.tsx:71-84`):** `/` (`Home`), `/products`, `/category/:categoryId`, `/product/:id` (`ProductDetails` with Photos + procedural 3D tab), `/cart` (`Cart` + `OrderSummary` ending in `alert('Checkout coming soon!')`), `/login`, `/signup`, `/profile`, `/custom-order`, `/my-orders`, `/admin`, and `*` (`NotFound.jsx`).
- **Custom Order Flow (`/custom-order` → `CustomOrder.jsx`):**
  1. **Landing:** Choose **AI Room Scanner** or **Custom Order Form**.
  2. **ManualWizard (7 inline steps):** `Product` (20 items) → `Size` → `Material` (8 types) → `Polish` (8 types) → `Extras` → `Preview` (`ProductPreview3D`) → `Contact` -> appends `type: 'Manual'` to `localStorage['craftofy_custom_orders']`.
  3. **AiScanner (7 component steps, persisted to `craftofy_ai_scanner_data`):** `RoomCapture` → `RoomDetails` → `RoomAnalysis` (7.6s fake timer) → `DesignEditor` → `Visualization360` (`onBack` omitted by `CustomOrder.jsx:612`) → `CostEstimator` → `FinalSummary` -> appends `type: 'AI Scan'` to `craftofy_custom_orders` without clearing `craftofy_ai_scanner_data`.

---

## 5. 3D System Audit

*(Part 2 Summary)*

- **Engine:** Real WebGL via `@react-three/fiber` (`9.7.0`) and `three` (`0.184.0`) in three `<Canvas>` components (`Visualization360.jsx:792`, `CustomOrder.jsx:214`, `ProductDetails.jsx:181`). `@react-three/drei` (`^10.7.7`) is declared with `0` imports.
- **Geometry & Materials:** 100% hardcoded procedural Three.js primitives (`boxGeometry`, `cylinderGeometry`, `planeGeometry`, etc.) using flat hex `meshStandardMaterial` colors. **Zero `.glb`/`.gltf` loaders or textures exist.**
- **Duplication:** `AutoRotate` and procedural furniture meshes are duplicated across `CustomOrder.jsx`, `ProductDetails.jsx`, and `Visualization360.jsx`.
- **Reliability:** Zero WebGL availability checks, zero `webglcontextlost` handlers, `ErrorBoundary` (`src/components/error-boundary.tsx`) is unused, and `Visualization360` renders up to 18 simultaneous `<pointLight>`s.

---

## 6. Camera / View / Panorama / Walkthrough Audit

*(Part 2 Summary)*

- **Confirmed Black-Screen Cause (`Visualization360.jsx`):** `RoomShell` (`L214-217`) omits the front `+Z` wall (`z = +2.5`) inside a `bg-black` container (`L791`), while initial camera (`L119,123`) and `CAM_PRESETS.front` (`L42`) sit at `(0, 1.65, +2.0)` with `yaw = Math.PI` — aiming along **`+Z` out of the open front edge** with zero meshes in the frustum. `right`, `back`, and `left` presets (`L43-45`) also face `0.4–0.6m` directly into their nearest walls instead of inward into the room.
- **Fake View Mode Buttons:** Bottom-bar `2D FLOOR PLAN` and `WALKTHROUGH` (`L869-872`) and sidebar `Walkthrough` (`L776`) all call `jumpTo('front')`. `VIEW_ANGLES` thumbnails (`L48-54`) are static CSS gradients.
- **360° Panorama:** **NOT FOUND IN INSPECTED SCOPE.** No Marzipano, equirectangular sphere/cubemap viewer, or `data.capturedImage` usage exists inside `Visualization360.jsx`.

---

## 7. Hotspot / Scene Navigation Audit

*(Part 2 Summary)*

- **Info Hotspots, Link Hotspots & Multi-Scene Switching (`INTERIOR (1)`, `INTERIOR (2)`):** **NOT FOUND IN INSPECTED SCOPE.**
- Clicking 3D furniture in `Visualization360.jsx` only toggles a green translucent `<SelBox>` (`L186-188`) with no info popup, transform gizmo, or scene navigation link.
- **Broken Exit Navigation:** `CustomOrder.jsx:612` omits `onBack` when rendering `Visualization360`, leaving desktop `← Back` (`L885`) and mobile `✕` (`L753`) buttons non-functional.

---

## 8. AI / Room Analysis Audit

*(Part 3 Summary)*

- **AI/Vision Verdict (`MOCK` / `NOT FOUND`):** Zero AI SDKs, vision APIs, backend AI routes, prompts, or confidence scoring exist anywhere in the codebase.
- **`RoomAnalysis.jsx`:** Destructures only `{ onNext, data }` (**omits `setData`**), runs 8 hardcoded `setTimeout` steps (`7.6s`), and outputs identical hardcoded UI stats (`6–8`, `4`, `3`).
- **Input Pipelines (`RoomCapture.jsx`):**
  - *Photo:* Client `blob:` URL only (persisted into `localStorage`, breaking on reload; sticky `capture="environment"` bug; permits `image/svg+xml`).
  - *Video:* Extracts **one single frame at `0.5s`** via `<canvas>` and discards the rest.
  - *Live Scan:* 2D `getUserMedia` camera preview with decorative CSS grid snapping one 2D JPEG (no WebXR, AR, depth, or recording).
  - *360° Panorama Input:* Not implemented.

---

## 9. Editor Audit

*(Part 4 Summary)*

- **Working Locally in `Visualization360.jsx`:** Wall colors, floor colors (flat hex without roughness change), ceiling colors, sofa/rug colors, palette presets, ambient/directional light temp & brightness, rug/art toggles, and plant toggle visibly update `<Scene>` props.
- **Broken/Unwired Controls:**
  - `leftSection` defaults to `'furniture'` (`L511`), which shows **Sofa/Palette/Rug colors** instead of the furniture-in-room checklist (`default:` branch `L701-716`).
  - `layout`, `doors` (`Doors & Windows`), and `materials` tabs have no `case` in `PropertiesContent()` (`L553-718`) and fall through to `Furniture in Room`.
  - Zero object move/rotate/scale/delete actions; 6 items (`dresser`, `sideboard`, `display`, `table`, `chair`, `kids-bed`) and 4 room types (`kids`, `kitchen`, `pooja`, `outdoor`) drop or fall back to `living` between `DesignEditor.jsx` and `Visualization360.jsx`.
  - `handleNext` (`L542-549`) discards `wallColor`, `floorMat`, `ceilColor`, `lightTemp`, `lightBright`, `sofaMatId`, `rugColorId`, `showRug`, `showArt`, `style`, and overwrites `x/y` with `0`.

---

## 10. Product / Asset Audit

*(Part 4 Summary)*

- **4 Fragmented Catalogs:** Storefront (`dummyjson.com` via `productApi.js`), `ManualWizard` (`PRODUCTS` 20 IDs), `DesignEditor` (`FURNITURE_CATALOG`), and `Visualization360` (`CATALOGS` 4 room types).
- **Broken Storefront Category Routing (`ProductListPage.jsx:22-27`):** Resolves `categoryId` from `categories.js`, then ignores `category.query` and fetches generic `getFurnitureProducts(50)` for all category routes! `getProductsByCategory`, `getProductData`, and `getProductId` in `productApi.js` are unused.
- **Currency & Checkout:** DummyJSON USD numbers render with `₹` (`ProductCard`, `ProductDetails`, `CartItem`, `OrderSummary`); checkout is `alert('Checkout coming soon!')`; `Cart.jsx` re-fetches products on every qty click.
- **3D Models & Textures (`basic39`, `hd69`, `geogramatic`):** **0 `.glb`/`.gltf` files and 0 texture files/references** found across `artifacts/`, `lib/`, `scripts/`, and `attached_assets/` (confirmed via source grep and `tar -tf` inspection of all `38,115` entries in `Craftofy-Order_1786946455102.zip`).

---

## 11. Data / Backend Audit

### 11.1 Backend & API Architecture (`artifacts/api-server`, `lib/api-spec`, `lib/api-zod`, `lib/api-client-react`)
- **Backend Technology & Entry:** Express `5.2.1` (`artifacts/api-server/src/index.ts` -> `src/app.ts` -> `src/routes/index.ts`), `pino` / `pino-http` logging, wildcard `cors()`, `express.json()`, bundled via `build.mjs` (`esbuild` -> `dist/index.mjs`).
- **Implemented Endpoints:** **Only 1 endpoint exists:** `GET /api/healthz` (`artifacts/api-server/src/routes/health.ts:6-9`), validated via `HealthCheckResponse` (`lib/api-zod/src/generated/api.ts:14-16`).
- **Disconnected Packages & Scaffolding:**
  - `cookie-parser` (`api-server/package.json:15`) and `@workspace/db` (`api-server/package.json:14`) are **declared but never imported** in `api-server/src/*`.
  - `@workspace/api-client-react` (`lib/api-client-react`, generated via Orval from `lib/api-spec/openapi.yaml`) is declared in `artifacts/craftofy/package.json:51` with **0 imports** in `artifacts/craftofy/src`.
  - `artifacts/craftofy/vite.config.ts` defines **no `server.proxy`**, and root `package.json` `dev` script runs only `@workspace/craftofy`.
  - `artifacts/api-server/package.json:7` `dev` script uses POSIX `export NODE_ENV=development && ...`, which breaks in Windows CMD/PowerShell 5.1.

### 11.2 Database Architecture (`lib/db`)
- **Configured Stack:** PostgreSQL (`pg` `^8.20.0`), Drizzle ORM (`0.45.2`), `drizzle-kit` (`^0.31.10`), `drizzle-zod` (`^0.8.3`).
- **Connection Code (`lib/db/src/index.ts:7-16`):** Instantiates `new Pool({ connectionString: process.env.DATABASE_URL })` and `drizzle(pool, { schema })` (throws if `DATABASE_URL` unset).
- **Schema & Migrations:** `lib/db/src/schema/index.ts` exports `{}` (**0 tables, 0 columns, 0 relations, 0 migration files**). Empty scaffold only.
- **Script Bug (`scripts/post-merge.sh:4`):** Runs `pnpm --filter db push`, whereas the workspace package name in `lib/db/package.json:2` is `@workspace/db`.

### 11.3 Storage & File Management

| Data Type | Current Storage Mechanism | Location / Key | Persists Across Reload / Users? | Gaps / Risks |
|---|---|---|---|---|
| **User Photos / Video Frames / Live Snapshots** | Ephemeral `URL.createObjectURL` `blob:` URLs inside `localStorage` | `RoomCapture.jsx:32,56,98`; `craftofy_ai_scanner_data` | **NO** — `blob:` URLs expire on reload/tab close | Zero server/object storage upload despite `.replit` `[objectStorage]` `defaultBucketID` config |
| **AI Analysis Results** | None saved (`RoomAnalysis` has no `setData`) | `RoomAnalysis.jsx` | **NO** | Mock UI only |
| **3D Models & Textures** | None (inline procedural JSX) | `Visualization360.jsx`, `CustomOrder.jsx`, `ProductDetails.jsx` | N/A | Zero `.glb` or texture files |
| **Saved Design Snapshots** | Partial JSON draft only (`craftofy_ai_scanner_data`) | `CustomOrder.jsx:560-574` | Same browser only (`blob:` breaks) | Lost on next order / never saved per project or onto order record |
| **Custom Orders** | `window.localStorage` array | `craftofy_custom_orders` | Same browser only | Global across accounts; zero DB/API persistence |
| **Shopping Cart** | `window.localStorage` `{ [id]: qty }` | `craftofy_cart` (`App.tsx:21,29`) | Same browser only | Dependent on live DummyJSON IDs |
| **Users / Auth / Addresses / Admin Settings** | `window.localStorage` JSON | `craftofy_users`, `craftofy_user`, `craftofy_addresses`, `craftofy_admin`, `craftofy_settings` | Same browser only | Plaintext passwords; unisolated PII |

---

## 12. Estimate / Order Audit

- **`ManualWizard` Estimate (`CustomOrder.jsx:94-103, 293-307`):**
  - `calcPrice` computes `Math.round((prod.base * mat.mult * pol.mult * sz.mult + extras * 800) / 100) * 100`.
  - Ignores `customL`/`customW`/`customH` dimensions (uses flat `mult: 1.35`), omits quantity/GST/shipping, and computes exclusively client-side.
- **`CostEstimator.jsx` (AI Flow Estimate — `L52-86, 108-126`):**
  - **Bug 1 — Identical Price Shown on All 3 Package Cards (`L109-124`):** Every card (`Basic` 0.8x, `Premium` 1.0x, `Luxury` 1.5x) prints `grand` (`L121`), which is the currently selected package's price rather than each card's own calculated price!
  - **Bug 2 — Material Multiplier Always `1.0` (`L56`):** Reads `MATERIAL_MULTS[data.material]`, which is never set by `RoomDetails` or `Visualization360`.
  - **Bug 3 — Silent Default Fallback (`L60-69`):** Falls back to 3 hardcoded living-room items (`Sofa`, `Coffee Table`, `TV Unit`) when `placedFurniture` is empty.
  - **Bug 4 — Disconnected from Dimensions/Quantities:** Ignores room dimensions (`length`/`width`/`height`) and `Visualization360` floor/wall/sofa choices; applies hardcoded `5%` design + `3%` install + `12%` GST client-side.
- **Order Submission & Tracking (`FinalSummary.jsx`, `MyOrders.jsx`, `AdminPanel.jsx`):**
  - **Order ID Mismatch (`FinalSummary.jsx:30` vs `L70` vs `MyOrders.jsx:30`):** `FinalSummary` persists `id: Date.now()` (`L30`), renders a *fresh* `#${String(Date.now()).slice(-8)}` in the confirmation summary (`L70`), while `MyOrders` renders `#${String(order.id).slice(-6).toUpperCase()}` (`L30`).
  - **Missing Design Snapshot on Order (`FinalSummary.jsx:29-45`):** Stores only `furnitureCount`, `roomType`, `style`, `budget`, `material`, `palette`, `selectedPackage`, `estimate` — **discarding `placedFurniture`, `capturedImage`, dimensions, and 3D room customizations**.
  - **Unscoped Orders & Fake Status Fallback (`MyOrders.jsx:86-93`):** Displays all orders in `craftofy_custom_orders` regardless of signed-in user, and falls back to `STEPS[Math.min(i, STEPS.length - 1)]` if `currentStep` is missing.
  - **Admin Settings Disconnected (`AdminPanel.jsx:237-244`):** `craftofy_settings` (`minOrderValue`, `freeDeliveryAbove`, `gst`) is never read by `OrderSummary.jsx`, `CostEstimator.jsx`, or `CustomOrder.jsx`.
  - **Regular Storefront Checkout (`Cart.jsx:65`, `OrderSummary.jsx:32`):** Mock `alert('Checkout coming soon!')` only; no cart order creation.

---

## 13. Authentication / Admin Audit

- **Customer Authentication (`Login.jsx`, `Signup.jsx`, `App.tsx`, `Profile.jsx`):**
  - **Classification:** **MOCK / CLIENT-SIDE DEMO AUTHENTICATION** (zero backend API, zero hashing, zero JWT/cookies, zero RBAC).
  - `Signup.jsx:37-39` saves user accounts **with plaintext passwords** in `localStorage['craftofy_users']` and sets `localStorage['craftofy_user']`.
  - `Login.jsx:19` matches plaintext email + password against `craftofy_users` in client JS.
  - `Profile.jsx:38` updates `craftofy_user` **without updating `craftofy_users`** (edits are lost on next login, and email edits orphan `AdminPanel`'s email-matched order count at `AdminPanel.jsx:189`).
  - `Profile.jsx:157,164,171` renders dead `Change Password` / `Two-Factor Authentication` buttons (zero `onClick` handlers) and a fake `"Verified"` email badge.
  - `Profile.jsx:52,212` reads `craftofy_addresses` and `craftofy_custom_orders` **without scoping to `user.email`**, leaking one account's orders/addresses into another account on the same browser.
- **Admin Authentication & Panel (`AdminPanel.jsx`):**
  - **Classification:** **MOCK / BROKEN SECURITY** (client-side hardcoded credential bypass).
  - `AdminPanel.jsx:8-9` hardcodes plaintext `ADMIN_USER` and `ADMIN_PASS` constants in frontend JS, **and `AdminLogin` (`L289-293`) visibly displays those exact credentials in an amber banner on the `/admin` screen** *(secret values intentionally omitted per `AUDIT_RULES.md` Rule 7)*.
  - `AdminLogin` (`L276`) simply sets `localStorage['craftofy_admin'] = '1'`, readable/writable via DevTools; zero server-side checks, zero role model, and `/admin` is publicly linked in `Footer.jsx:50`.
  - Header notification bell (`L372-375`) is UI-only; `AdminPanel` reads `craftofy_custom_orders` only on mount (`L314`).

---

## 14. REAL / PARTIAL / MOCK / UNUSED / BROKEN / UNKNOWN Matrix

| Domain | Feature / Component | Classification | Primary Evidence |
|---|---|---|---|
| **Core Web** | React + Vite + Router + Tailwind Shell | **REAL** | `artifacts/craftofy/src/{main.tsx, App.tsx, components/layout/*}` |
| **Catalog** | Live DummyJSON Product Fetch & Search | **REAL** (Demo API) | `src/api/productApi.js`, `FeaturedProducts.jsx`, `ProductDetails.jsx` |
| **Catalog** | `/category/:categoryId` Filtering | **BROKEN** | `ProductListPage.jsx:22-27` (ignores `category` & `category.query`) |
| **Cart** | Cart Persistence, Qty & Summary Math | **PARTIAL** | `App.tsx:27-47`, `Cart.jsx`, `OrderSummary.jsx` (USD shown as `₹`; refetches on qty) |
| **Cart** | Storefront Checkout | **MOCK** | `Cart.jsx:65`, `OrderSummary.jsx:32` (`alert('Checkout coming soon!')`) |
| **3D** | WebGL `<Canvas>` Procedural Scenes | **REAL** (Basic) | `Visualization360.jsx:792`, `CustomOrder.jsx:214`, `ProductDetails.jsx:181` |
| **3D** | Camera Presets & `Front` Initial View | **BROKEN** | `Visualization360.jsx:41-47, 119-127, 214-217` (outward `yaw` -> `bg-black`) |
| **3D / Tour** | 360° Panorama / Marzipano / Hotspots / Multi-Scene | **NOT FOUND** | Repo-wide search: 0 Marzipano, equirectangular, hotspot, or scene-link code |
| **3D / Editor** | `2D FLOOR PLAN`, `WALKTHROUGH`, `Layout`/`Doors`/`Materials` Tabs | **MOCK** | `Visualization360.jsx:553-718, 776, 869-872` |
| **Editor** | Wall / Floor / Ceiling / Light / Sofa / Rug Flat Color Toggles | **PARTIAL** | `Visualization360.jsx:554-700` (lost on `handleNext`; `furniture` tab hides checklist) |
| **Editor** | Object Move/Rotate/Scale & `SelBox` Actions | **BROKEN / MISSING** | `Visualization360.jsx:186-188, 798` (highlight only; fixed coords) |
| **AI / Scan** | `RoomCapture` Photo/Video/Live Frame Grab | **PARTIAL / MOCK** | `RoomCapture.jsx` (1 frame `0.5s` video; 2D webcam snapshot; dead `blob:` in `localStorage`) |
| **AI** | `RoomAnalysis` & Vision Provider Integration | **MOCK / NOT FOUND** | `RoomAnalysis.jsx` (7.6s `setTimeout`, omits `setData`, hardcoded `6–8`/`4`/`3`) |
| **Pricing** | `CostEstimator` Package Cards & `ManualWizard` Custom Size | **BROKEN / PARTIAL** | `CostEstimator.jsx:121` (prints `grand` on all 3 cards); `CustomOrder.jsx:94-103` |
| **Orders** | `localStorage` Order Submit & `MyOrders` Timeline | **PARTIAL** | `CustomOrder.jsx:304`, `FinalSummary.jsx:47`, `MyOrders.jsx:86` (browser-only, unscoped) |
| **Auth / Admin** | Login / Signup / Profile / AdminPanel | **MOCK / BROKEN** | `Login.jsx`, `Signup.jsx` (plaintext passwords), `AdminPanel.jsx:8-9, 276, 289-293` |
| **Backend / DB** | `@workspace/api-server`, `@workspace/db`, `@workspace/api-client-react` | **UNUSED / SCAFFOLD** | Only `GET /api/healthz`; `lib/db/src/schema/index.ts` is empty (`export {}`) |
| **Assets** | `.glb`/`.gltf` Models & Textures (`basic39`, `hd69`, `geogramatic`) | **NOT FOUND / UNKNOWN** | `0` files in `src/` or `Craftofy-Order_1786946455102.zip` TOC |

---

## 15. Duplicate / Legacy / Unused File Analysis

> **Read-Only Notice:** Inventory only. **Zero files or dependencies were deleted, moved, or modified.** All items below should be verified via build/typecheck and owner confirmation before any cleanup PR.

| # | Exact Path | Evidence of Duplication / Legacy / Unused Status | Imported by Active Code? | Referenced in Config? | Used by Other Workspace Package? | Pre-Removal Check | Risk if Removed Incorrectly | Classification |
|---|---|---|---|---|---|---|---|---|
| 1 | `artifacts/craftofy/` | Active CraftoFy frontend app (`@workspace/craftofy`) | Yes (root entry) | `package.json`, `pnpm-workspace.yaml`, `.replit` | Consumes `@workspace/api-client-react` (declared) | N/A | Breaks entire storefront & CustomOrder app | **KEEP** |
| 2 | `artifacts/api-server/` & `lib/{db,api-spec,api-zod,api-client-react}/` | Scaffolded Express + Drizzle + Orval stack (currently `/api/healthz` only; `api-client-react` has 0 imports in `craftofy/src`) | `health.ts` -> `@workspace/api-zod` | `pnpm-workspace.yaml`, `tsconfig.json`, `orval.config.ts` | Yes (`api-server` <-> `api-zod`/`db`; `api-spec` -> `api-zod`/`api-client-react`) | Required foundation for backend migration | Removing loses entire DB/OpenAPI/Express monorepo wiring | **KEEP** (Extend & Reconnect) |
| 3 | `artifacts/mockup-sandbox/` | Replit Canvas preview server (`modules = {}` empty; contains 55 divergent `.tsx` shadcn primitives) | No (0 imports from `craftofy`) | `pnpm-workspace.yaml`, `.replit-artifact/artifact.toml` | No | Confirm owner does not use Replit Canvas preview (`/__mockup`) | Low (breaks Replit Canvas `/__mockup` preview if used) | **UNUSED / DUPLICATE** |
| 4 | `artifacts/craftofy/src/components/ui/*.tsx` (55 `.tsx` files) | Nearly identical copy of shadcn/ui primitives alongside `mockup-sandbox/src/components/ui/*.tsx` (only `Loading.jsx` & `NotFound.jsx` in `components/ui/` are active; `card.tsx`/`toast.tsx` used only by unused `not-found.tsx`/`use-toast.ts`) | **No** (active JSX pages import 0 of the 55 `.tsx` files) | `artifacts/craftofy/components.json` | No | Decide whether future UI refactors will adopt shadcn/ui primitives before pruning | Medium if planned UI redesign intends to use shadcn components | **UNUSED / NEEDS VERIFICATION** |
| 5 | `artifacts/craftofy/src/pages/not-found.tsx` | Replit template 404 page; `App.tsx` & `ProductDetails.jsx` actively use `src/components/ui/NotFound.jsx` instead | No | No | No | Confirm `NotFound.jsx` remains canonical 404 | Very low | **DUPLICATE / UNUSED** |
| 6 | `artifacts/craftofy/src/components/error-boundary.tsx` | Unused React `ErrorBoundary` class component (`0` imports) | No | No | No | Should actually be **RECONNECTED** in `main.tsx` / `<Canvas>` wrappers | Loses ready-made ErrorBoundary implementation | **UNUSED (Reconnect recommended)** |
| 7 | `artifacts/craftofy/src/hooks/{use-mobile.tsx, use-toast.ts}`, `src/lib/utils.ts` | Used only by unused `.tsx` shadcn/ui primitives (`sidebar.tsx`, `toaster.tsx`, etc.) | No (active pages) | No | No | Tied to decision on item #4 (`components/ui/*.tsx`) | Breaks `components/ui/*.tsx` typecheck if kept without pruning UI `.tsx` | **UNUSED** |
| 8 | `artifacts/craftofy/src/api/productApi.js` (`getProductsByCategory`, `getProductData`, `getProductId` at `L25-30`) | Exported with `0` callers (`L29-30` duplicate `getFurnitureProducts`/`getProductById`) | No | No | No | Grep workspace before cleanup | None once verified 0 callers | **UNUSED / DUPLICATE** |
| 9 | Unused deps in `artifacts/craftofy/package.json`: `wouter`, `@react-three/drei`, `@tanstack/react-query`, `@workspace/api-client-react`, `zod`, `react-hook-form`, `@hookform/resolvers`, `recharts`, `cmdk`, `vaul`, `sonner`, `next-themes`, `embla-carousel-react`, `input-otp`, `react-day-picker`, `react-resizable-panels`, 27 `@radix-ui/react-*` | Declared in `package.json`, `0` imports in active JSX pages (`wouter`, `drei`, `zod`, `react-query`, `api-client-react` have `0` imports across all of `craftofy/src`) | No (except inside unused `.tsx` primitives) | `pnpm-workspace.yaml` catalog | `@workspace/api-client-react` is workspace package | Keep `@tanstack/react-query`, `@workspace/api-client-react`, `@react-three/drei`, `zod` if adopting for target backend/3D; prune `wouter` etc. | Breaks typecheck if unused `.tsx` files remain or if target code expects them | **UNUSED** |
| 10 | `attached_assets/Craftofy-Order_1786946455102.zip` (`181.1 MB`, 38,115 entries) | Legacy Replit project zip backup (`.git/`, `.Trash-1000/`, `.agents/`, `.local/`, duplicate `attached_assets/`) | No (`@assets` alias unused) | Only `vite.config.ts:52` `@assets` alias points to folder | No | Confirm with owner no unique git commit or note inside `.Trash-1000/` is needed | Irrecoverable if deleted without backup | **LEGACY / DUPLICATE** |
| 11 | `attached_assets/{eror__1781324889245.mp4, empty_room1_*.jpg, 3x ChatGPT_Image_*.png, 2x Pasted-*.txt}` (~26.1 MB) | Unreferenced test room photo, error recording, reference PNGs, and historical prompts (all duplicated inside item #10 zip too) | No | Only `vite.config.ts:52` `@assets` alias points to folder | No | Confirm owner has archived `eror__.mp4` and ChatGPT images outside repo | Loss of reference/test media if not archived externally | **UNUSED / LEGACY** |
| 12 | Duplicated 3D helpers (`AutoRotate`, `PreviewMesh` vs `ProductMesh3D`) in `CustomOrder.jsx` & `ProductDetails.jsx` | Two copy-pasted procedural furniture/color-darken implementations | Yes (both active) | No | No | Refactor into shared component when building `.glb` viewer | Breaks 3D preview on product/manual pages if deleted before replacement | **DUPLICATE (Active)** |
| 13 | `replit.md` & `scripts/{hello.ts, post-merge.sh}` | Unfilled Replit template (`# [Project name]`) & placeholder scripts (`pnpm --filter db push` bug) | No | `.replit:19` (`postMerge`) | No | Update/fix `post-merge.sh` filter rather than deleting if Replit postMerge is used | Breaks Replit postMerge hook if removed without editing `.replit` | **NEEDS VERIFICATION** |

---

## 16. Critical Bugs / Risks

1. **Black 3D Viewport on Load (`Visualization360.jsx:42, 119, 123, 214-217, 791`):** Outward camera `yaw = Math.PI` looking out missing `+Z` wall into `bg-black`.
2. **No Exit From Fullscreen 3D Modal (`CustomOrder.jsx:612` vs `Visualization360.jsx:498, 753, 885`):** Missing `onBack` prop traps users on back/`✕` clicks.
3. **Zero AI Processing (`RoomAnalysis.jsx`):** Hardcoded 7.6s `setTimeout` animation with no `setData` prop and identical outputs for every photo/video/scan.
4. **Expired `blob:` URLs & Unreset Draft (`RoomCapture.jsx:32,56,98`, `FinalSummary.jsx:47-51`):** `blob:` URLs saved in `localStorage` break on reload, and `craftofy_ai_scanner_data` is never cleared on submit.
5. **Broken Category Filtering (`ProductListPage.jsx:22-27`):** Every `/category/:categoryId` page ignores `category` and displays the identical 50 products.
6. **Hidden Furniture List & Broken Editor Tabs (`Visualization360.jsx:511, 553-718`):** Default `furniture` tab renders Sofa/Palette/Rug colors; `layout`, `doors`, and `materials` tabs fall through to the furniture checklist; edits are lost on `handleNext`.
7. **Package Price Display Bug (`CostEstimator.jsx:120-122`):** All 3 package cards show the currently selected tier's `grand` total; `data.material` is always `undefined` -> `1.0x`.
8. **Hardcoded Admin Credentials & Visible Display (`AdminPanel.jsx:8-9, 276, 289-293`):** Client-side bypass (`craftofy_admin = '1'`) with credentials rendered in UI.
9. **Plaintext Passwords & Global Unscoped `localStorage` PII (`Signup.jsx:37`, `Profile.jsx:52,212`, `MyOrders.jsx:86`).**
10. **Unguarded `JSON.parse` Crash (`App.tsx:21,24`, `AdminPanel.jsx:238,314-315`) + Unmounted `ErrorBoundary`:** Malformed `localStorage` crashes the app with no recovery UI.

---

## 17. Performance Risks

- **Confirmed Source-Code Issues:**
  - `Cart.jsx:12-16`: Re-fetches `Promise.all(ids.map(getProductById))` from DummyJSON on every qty `+`/`−`.
  - `Visualization360.jsx:552`: Inner `PropertiesContent` function definition remounts panel DOM on every parent state update (e.g., slider drag).
  - `Visualization360.jsx:231-240, 250, 255-256, 335, 347, 440`: Up to 18 simultaneous `pointLight`s + 1024×1024 shadow-map `directionalLight`.
  - `RoomCapture.jsx:29-61, 118-122`: Unbounded image/video file sizes, full-resolution canvas draws without downscaling, and unrevoked `blob:` URLs on `clear()` / video error.
  - `RoomAnalysis.jsx:20-26`: Untracked recursive `setTimeout` callbacks firing after unmount.
  - `App.tsx:8-18`: All routes (including `Three.js` / `@react-three/fiber` inside `CustomOrder` & `ProductDetails` and `AdminPanel`) are eagerly imported in the main entry bundle with zero `React.lazy` code-splitting.
- **Potential Bottlenecks Requiring Runtime Verification:**
  - WebGL shader compilation / context limits across mobile GPUs with 18 `pointLight`s and repeated `ProductDetails` 3D tab toggles.
  - `localStorage` 5 MB quota if real design data/snapshots are stored client-side without backend migration.
  - Large repository size (`~207 MB` in `attached_assets/`), slowing cloning/backups even though Vite excludes unimported files from bundles.

---

## 18. Security Risks

- **Confirmed Client-Side Credential & Auth Exposures:**
  - `artifacts/craftofy/src/pages/admin/AdminPanel.jsx:8-9, 276, 289-293`: Hardcoded plaintext `ADMIN_USER` / `ADMIN_PASS` in client bundle, displayed visibly on screen, with client-only `localStorage['craftofy_admin'] === '1'` check and public `Footer.jsx:50` link.
  - `artifacts/craftofy/src/pages/auth/Signup.jsx:37-38` & `Login.jsx:19`: Plaintext user passwords stored and compared in `localStorage['craftofy_users']`.
  - `artifacts/craftofy/src/pages/profile/Profile.jsx:52,212` & `MyOrders.jsx:86`: Missing user isolation — any logged-in/anonymous browser user sees all orders and addresses in `localStorage`.
- **Input / Upload & External Trust Risks:**
  - `RoomCapture.jsx:31`: `file.type.startsWith('image/')` permits `image/svg+xml`; zero file-size limit; missing `navigator.mediaDevices` guard (`L68`); live camera stream track leak on fast unmount (`L64-76`).
  - `productApi.js:3`: Unvalidated external `https://dummyjson.com` fetches.
  - `artifacts/api-server/src/app.ts:28`: Unrestricted `app.use(cors())` wildcard (safe only while serving `/healthz`, unsafe once auth/orders/uploads are added).
  - **No `.env` or external AI keys are currently leaked** in inspected source files (`ADMIN_USER`/`ADMIN_PASS` in `AdminPanel.jsx` are the only hardcoded credentials found).

---

## 19. Reusable Components

- **Layout & Storefront Shell:** `NavBar.jsx`, `BottomNav.jsx`, `Footer.jsx`, `Home.jsx`, `HeroBanner.jsx`, `CategorySection.jsx`, `OfferBanner.jsx`, `TrendingSection.jsx`, `ProductCard.jsx`, `CartItem.jsx`, `OrderSummary.jsx`, `Loading.jsx`, `NotFound.jsx`.
- **CustomOrder Stepper & Forms:** `CustomOrder.jsx` 7-step `AiScanner` & `ManualWizard` step progression, `RoomDetails.jsx`, `FinalSummary.jsx`, `MyOrders.jsx` `OrderTimeline` UI, `AdminPanel.jsx` dashboard/orders layout (UI only, excluding auth/storage).
- **Monorepo Backend/Spec/DB Scaffolds:** `lib/db` Drizzle setup, `lib/api-spec` + `orval.config.ts` codegen pipeline, `lib/api-client-react/src/custom-fetch.ts` (already supports `setBaseUrl` and `setAuthTokenGetter`!), `artifacts/api-server` Express 5 + Pino + `build.mjs`.
- **Unused Ready-Made ErrorBoundary:** `src/components/error-boundary.tsx`.

---

## 20. Components That Should Be Improved

- `RoomCapture.jsx` (MIME whitelist excluding SVG, size caps, downscaling, fix sticky `capture`, revoke `blob:` URLs, reset input values, multi-keyframe video & 360° panorama ingestion, server upload).
- `RoomDetails.jsx` (unit normalization, numeric min/max validation, post-AI confirmation flow).
- `DesignEditor.jsx` & `Visualization360.jsx` (fix camera `yaw` & front wall, fix `furniture`/`layout`/`doors`/`materials` tabs, remove fake `2D FLOOR PLAN` / `WALKTHROUGH` labels or implement them, reduce `pointLight` budget, persist full scene state, add WebGL fallback/`contextlost`, support real object transforms & room dimensions).
- `CostEstimator.jsx` (fix per-card `grand` price calculation, connect real materials/dimensions/quantities, sync settings/pricing with backend).
- `FinalSummary.jsx` & `MyOrders.jsx` (consistent order IDs, save full design snapshot, clear `craftofy_ai_scanner_data`, scope orders per authenticated user).
- `ProductListPage.jsx` & `Cart.jsx` (fix `/category/:categoryId` filtering, cache product details, align currency, implement real checkout).
- `Profile.jsx` (sync edits to backend/users, wire `Change Password` & `2FA` or remove dead buttons, isolate user addresses/orders).

---

## 21. Components That Should Be Reconnected

- `CustomOrder.jsx:612` -> pass `onBack` to `<Visualization360>` and `<FinalSummary>`.
- `src/components/error-boundary.tsx` -> wrap `<App />` and 3D `<Canvas>` containers.
- `artifacts/craftofy/vite.config.ts` -> add `server.proxy` for `/api` to `@workspace/api-server`.
- `artifacts/craftofy` <-> `@workspace/api-client-react` (`@tanstack/react-query`) -> connect frontend to real backend endpoints.
- `artifacts/api-server` <-> `@workspace/db` -> connect Express routes to PostgreSQL via Drizzle.
- `RoomAnalysis.jsx` -> accept `setData`, invoke real backend AI endpoint, and emit structured room output into `DesignEditor` / `Visualization360`.

---

## 22. Components That Should Be Replaced — With Technical Justification

1. **Client-Side Mock Auth (`Login.jsx`, `Signup.jsx`, `AdminPanel.jsx` `ADMIN_USER`/`ADMIN_PASS` & `localStorage` auth):**
   - *Justification:* Plaintext password storage in `localStorage` and client-exposed admin credentials cannot be patched safely on the frontend; must be replaced by server-side authentication (hashed passwords, HTTP-only session cookies or JWT, and server-enforced RBAC).
2. **`RoomAnalysis.jsx` `setTimeout` Simulation:**
   - *Justification:* Contains zero AI logic (`ANALYSIS_STEPS` timers only); must be replaced by an async backend AI analysis job/API client + user confirmation UI.
3. **`productApi.js` External `dummyjson.com` Dependency:**
   - *Justification:* External demo API returns unrelated USD test items without CraftoFy SKUs, dimensions, materials, or `.glb` URLs; must be replaced by CraftoFy backend `/api/products` endpoints backed by PostgreSQL.
4. **Hardcoded Procedural Box Meshes (`PreviewMesh`, `ProductMesh3D`, `Visualization360` fixed `RoomShell` + 14 static boxes) — Incremental Replacement:**
   - *Justification:* Static inline boxes cannot represent real customizable SKUs, textured PBR materials, or user-captured rooms; replace incrementally with a `.glb`/`.gltf` model loader + PBR texture system (preserving `ProductPreview3D`/`Visualization360` canvas wrappers during transition).

---

## 23. Missing Components

1. **PostgreSQL Schema & Migrations (`lib/db/src/schema/*`):** Users, sessions, products, variants/materials, 3D assets, room scans, design snapshots, estimates, custom orders, cart/store orders, app settings.
2. **Backend Domain REST/OpenAPI Endpoints (`artifacts/api-server`, `lib/api-spec`):** Auth/RBAC, product catalog, media upload/presigned storage, AI room analysis proxy, design CRUD, pricing/estimate calculation, checkout/orders, admin endpoints.
3. **Object Storage Upload Service:** Persistent storage for room photos, videos, 360° panoramas, design snapshots, and `.glb`/texture assets.
4. **Canonical Room/Scene State Store & Typed JSON Schema:** Shared Zod schema connecting Capture → AI → Editor → 3D/Panorama → Estimate → Order Snapshot.
5. **Real 360° Panorama / Marzipano-Style Tour Viewer (or Hybrid 3D+Panorama Engine):** Equirectangular/cubemap viewer, multi-scene support (`INTERIOR (1)`/`(2)`), Info & Link hotspots, and initial view (`yaw`/`pitch`/`fov`) persistence *(exact UI layout pending Reference Target)*.
6. **Automated Test Suite & CI/Typecheck Guards:** Currently zero unit/integration/E2E tests exist.

---

## 24. Reference vs Current Gap Analysis

**Status:** **PENDING OWNER REFERENCE COMPARISON**

Per Section 2 of this Part 5 brief and `AUDIT_RULES.md` Sections 2 & 15, `Audit/REFERENCE_TARGET.md` remains `0` bytes (empty), and original M1–M4 videos / 20+ screenshot PDF have not been accessed in this workspace. Consequently, **no visual reference comparison or visual gap claims are made here**. All architectural gaps documented in this report are strictly verified from CraftoFy source code, configuration, and asset metadata.

---

## 25. Recommended Target Architecture

```
+------------------------------------------------------------------------+
| Frontend: @workspace/craftofy (React 19 + Vite + R3F + Tailwind v4)    |
|  ├── Storefront & Cart (TanStack Query + @workspace/api-client-react)  |
|  ├── CustomOrder (Centralized Zustand/Context Scene Store + Zod)       |
|  │     ├── RoomCapture -> Direct/Multipart Upload -> Persistent Asset  |
|  │     ├── AI RoomAnalysis + User Confirmation UI                      |
|  │     ├── DesignEditor + 3D/Panorama Hybrid Viewer (.glb + Textures)  |
|  │     └── Server-Validated CostEstimator + Snapshot FinalSummary      |
|  └── Auth / Profile / MyOrders / Protected AdminPanel (Session Auth)   |
+------------------------------------------------------------------------+
                     |  (Vite /api proxy in dev; same-origin in prod)
                     v
+------------------------------------------------------------------------+
| Backend: @workspace/api-server (Express 5 + Zod + Auth/RBAC Middleware)|
|  ├── /api/auth/* (hashed passwords, HTTP-only session, role guards)    |
|  ├── /api/products & /api/assets (catalog SKUs, .glb & texture refs)   |
|  ├── /api/uploads (MIME/size validated -> Object Storage)              |
|  ├── /api/ai/analyze-room (server-side AI API key, Zod-validated JSON) |
|  ├── /api/designs & /api/estimates (server pricing + snapshots)        |
|  └── /api/orders & /api/admin/* (RBAC-protected order & user ops)      |
+------------------------------------------------------------------------+
         |                                      |
         v                                      v
+-------------------------+       +--------------------------------------+
| PostgreSQL (@workspace/ |       | Object Storage + External Vision/AI  |
| db + Drizzle ORM)       |       | API (server-side keys & billing)     |
+-------------------------+       +--------------------------------------+
```

---

## 26. Recommended Development Phases

1. **Phase 1 — Foundation Stabilization, DB Schema & Core Backend Wiring (`feature/backend-db-foundation`):**
   - *Objective:* Fix Windows `api-server` script, add Vite `/api` proxy, implement core PostgreSQL Drizzle schema (`users`, `sessions`, `designs`, `orders`), mount `ErrorBoundary`, guard `localStorage` parsing.
   - *Why first:* Unblocks every subsequent AI, Auth, Design Persistence, Catalog, and Order task without needing pending visual references.
   - *Dependencies:* PostgreSQL `DATABASE_URL` provisioned.
   - *Expected output:* Working `api-server` + DB migrations/push + `/api/healthz` DB check + typed OpenAPI/Orval baseline.
   - *Main risks:* Breaking existing `pnpm.cmd dev` flow if proxy/env defaults aren't fallback-safe.
   - *Suggested agent:* **Codex** or **Claude Code** (primary), reviewed by **Gemini / Antigravity**.
   - *Acceptance criteria:* `pnpm run typecheck` passes, Drizzle schema pushes cleanly, Vite proxies `/api/healthz` to Express in dev, `ErrorBoundary` catches render exceptions.

2. **Phase 2 — Authentication, Authorization & User Isolation (`feature/auth-rbac-security`):**
   - *Objective:* Replace plaintext `localStorage` auth & hardcoded `AdminPanel` credentials with server-side session auth, password hashing (`scrypt`/`argon2`/`bcrypt`), user roles (`customer`/`admin`), and user-scoped orders/addresses.
   - *Why needed:* Eliminates critical security/PII leaks before real uploads or orders exist.
   - *Dependencies:* Phase 1 (`users`/`sessions` tables).
   - *Expected output:* `/api/auth/{signup,login,logout,me}`, admin middleware, updated `Login`/`Signup`/`Profile`/`AdminPanel`.
   - *Risks:* Breaking dev access to `/admin` if seed script isn't documented via env vars.
   - *Suggested agent:* **Claude Code** (primary), reviewed by **Codex**.
   - *Acceptance criteria:* Zero plaintext passwords in `localStorage`, `/admin` blocked without server `admin` role, user A cannot read user B's orders.

3. **Phase 3 — 3D Viewer Critical Fixes & Canonical Scene State (`feature/3d-viewer-stabilization`):**
   - *Objective:* Fix `Visualization360` camera `yaw` presets, missing front wall, `onBack` prop, `furniture`/`layout`/`doors`/`materials` tabs, `lightBright` re-render optimization, and unify `AiScanner` canonical scene store (`Zod`). *(Hold major UI/Marzipano layout overhaul until Owner Reference Comparison completes!)*
   - *Why needed:* Immediately eliminates the black 3D canvas and broken navigation trap.
   - *Dependencies:* Phase 1 (optional remote save) + **Owner Reference Comparison** for layout/Marzipano scope.
   - *Expected output:* Working 3D room camera presets, persistent scene state across steps, WebGL `contextlost` fallback.
   - *Risks:* Rework if Marzipano vs R3F hybrid expectations aren't confirmed first.
   - *Suggested agent:* **Gemini / Antigravity** or **Claude Code**, reviewed by **Cursor** / **Codex**.
   - *Acceptance criteria:* Opening `Visualization360` renders the furnished room interior immediately; back navigation and scene state survive step transitions.

4. **Phase 4 — Reference Reconciliation, Hybrid 360° Panorama / Hotspots & `.glb`/PBR Asset Pipeline (`feature/3d-panorama-assets`):**
   - *Objective:* Execute Owner Reference Comparison once `REFERENCE_TARGET.md`/M1–M4 videos/PDF are available; build `.glb`/texture asset loader (`@react-three/drei`), object transform controls, and Marzipano/360° multi-scene + Info/Link hotspots if confirmed in reference.
   - *Dependencies:* Owner Reference Access + Phase 3 + Object Storage (Phase 5 or parallel upload endpoint).
   - *Suggested agent:* **Claude Code** (primary 3D/viewer), **Gemini / Antigravity** (architecture & verification).

5. **Phase 5 — Media Storage & Real AI Room Analysis (`feature/ai-room-analysis`):**
   - *Objective:* Implement server-side multipart/presigned media upload to Object Storage, separate photo / multi-keyframe video / 360° panorama / live guided capture pipelines, backend Vision AI endpoint with Zod structured schema + confidence scores, and user confirmation step before `DesignEditor`.
   - *Dependencies:* Phases 1, 2, 3 + provisioned production AI API key & Object Storage.
   - *Suggested agent:* **Claude Code** or **Gemini / Antigravity** (AI/CV pipeline), reviewed by **Codex**.

6. **Phase 6 — Unified Product Catalog, Pricing/Estimate Engine, Cart Checkout & Design Snapshots (`feature/catalog-orders-checkout`):**
   - *Objective:* Replace DummyJSON with PostgreSQL CraftoFy catalog + `/category/:id` fix + INR pricing, fix `CostEstimator` package cards & server-validated estimates, persist immutable design snapshots on orders, and implement real cart checkout + `MyOrders` / `AdminPanel` API sync.
   - *Dependencies:* Phases 1, 2, 3.
   - *Suggested agent:* **Codex** (primary full-stack), reviewed by **Claude Code**.

7. **Phase 7 — Cleanup, Performance Optimization, Automated Testing & Release Hardening (`feature/cleanup-and-hardening`):**
   - *Objective:* Route-level `React.lazy` code splitting, mobile WebGL/upload optimization, Playwright/Vitest critical-flow tests, and owner-approved cleanup of `attached_assets/` backup zip, `mockup-sandbox`, and unused UI `.tsx` boilerplate.
   - *Dependencies:* Phases 1–6.
   - *Suggested agent:* **Codex** + **Gemini CLI** / **GitHub Copilot** (test coverage & PR review).

---

## 27. Agent Assignment Strategy

### 27.1 Git Branching & Checkpoint Discipline
- **`backup-branch`:** Protected original/migration baseline — never edited directly.
- **`development`:** Approved working integration branch — updated only via reviewed PRs/merges from feature branches.
- **`feature/<scope>`:** Isolated short-lived branches per phase/task. Incomplete work should be saved using WIP commits (`git commit -m "wip: ..."` on the feature branch, never directly on `development` or `main`).
- **`main`:** Stable release branch promoted only after full verification on `development`.

### 27.2 Agent Role Allocation & Multi-Agent Rules
- **Single-Writer Rule:** Never assign two agents simultaneously to edit overlapping files (`Visualization360.jsx`, `CustomOrder.jsx`, `lib/db/src/schema/*`, `App.tsx`). Parallel agents must work on strictly disjoint domains (e.g., backend schema vs isolated UI page) on separate feature branches.
- **Role Matrix:**
  - **Claude Code:** Best for deep multi-file architectural refactoring, R3F/Three.js + Marzipano hybrid viewer engineering, AI vision pipeline orchestration, and complex state transitions.
  - **Codex:** Best for disciplined backend REST/Express/Drizzle/Zod CRUD, OpenAPI/Orval codegen wiring, pricing/order math accuracy, auth/RBAC endpoints, and automated test suites.
  - **Gemini / Antigravity:** Best for full-stack repository synthesis, cross-layer architectural verification, frontend/3D UI debugging, multimodal reference comparison (when videos/PDFs are supplied), and second-agent code/security audits.
  - **Gemini CLI:** Ideal for fast terminal-driven read-only checks, long-running verification scripts, build/typecheck loops, and isolated backend/CLI utilities.
  - **Cursor:** Effective for focused interactive UI/CSS/Tailwind component refinement (`NavBar`, `ProductListPage`, `RoomDetails`, `MyOrders`, `AdminPanel`) with inline file edits.
  - **OpenCode:** Useful as a secondary standalone CLI implementer for scoped backend modules, Drizzle migrations, or test scaffolding under explicit spec prompts.
  - **GitHub Copilot:** Best for small localized edits, boilerplate completion, and automated PR diff review alongside a primary human/agent reviewer.
- **Review Pairing:** High-risk changes (Auth/Security, DB schema, Estimate/Order persistence, 3D/AI state contracts) require one primary implementer plus an independent second-agent audit/review before merging into `development`.

---

## 28. Dependencies & External Services Required

*(Developer coding-agent subscriptions such as Claude, ChatGPT/Codex, Gemini, Cursor, or Copilot do **NOT** provide production API keys, quotas, or hosting for the deployed CraftoFy application.)*

| Capability | Category | Production Requirement | Cost / Operational Note |
|---|---|---|---|
| **PostgreSQL Database** | Infrastructure | Managed Postgres (`DATABASE_URL`) for `@workspace/db` | Already declared in `replit.md` / `lib/db`; requires provisioned DB instance |
| **Object / Media Storage** | Cloud Storage | S3-compatible / Cloudflare R2 / Replit Object Storage SDK + bucket credentials | `.replit` lists `defaultBucketID`, but SDK + server presigned upload route must be provisioned & billed per GB/egress |
| **Multimodal Vision / AI API** | Production AI API | Server-side API key (`GEMINI_API_KEY` / `OPENAI_API_KEY` / `ANTHROPIC_API_KEY`) or self-hosted CV GPU service (MiDaS/Depth + SAM/YOLO) | Pay-per-token / per-image / GPU compute billing, rate limits, and privacy policy separate from IDE subscriptions |
| **Panorama / 3D Asset Tooling** | Frontend Packages | Optional `marzipano` (if panorama tour confirmed), `@react-three/drei` (already in `package.json`), `.glb` optimization tools (Draco/KTX2) | Open-source libraries; 3D `.glb` catalog models and PBR textures must be sourced/authored |
| **Auth / Crypto & File Upload** | Backend Packages | `multer` (or presigned URLs), `express-session` / JWT + password hashing (`node:crypto` `scrypt` built-in or `argon2`/`bcrypt`), `express-rate-limit` | Required in `artifacts/api-server` |
| **Payment Gateway (Future)** | Checkout | Razorpay / Stripe SDK & webhook verification (if replacing COD/consultation-only checkout) | Separate merchant KYC & transaction fees |

---

## 29. Risks / Constraints

1. **Pending Visual Reference Blocker (`REFERENCE_TARGET.md` = `0` bytes):** M1–M4 videos, 20+ PDF screenshots, and target Marzipano vs editable-3D UX boundaries are unavailable; building major 3D/UI rewrites before reviewing them risks architectural mismatch.
2. **Scope of 3D Assets:** Zero `.glb` models and zero texture maps currently exist in the workspace; realistic 3D product rendering requires sourcing/authoring real 3D models & PBR textures.
3. **Windows + Linux/Replit Parity:** `artifacts/api-server/package.json` (`export NODE_ENV=development`) and `scripts/post-merge.sh` (`pnpm --filter db push`) fail or mismatch on Windows PowerShell / workspace filters; `pnpm-workspace.yaml` also suppresses Windows native packages via Replit Linux-only `overrides` (verify carefully before any dependency changes).
4. **Client-Only Data Migration:** Existing demo data stored in users' browser `localStorage` will not transfer automatically when backend PostgreSQL persistence goes live unless an optional migration/import path is provided.

---

# FIRST DEVELOPMENT TASK

### Recommended Single First Task:
**Stabilize Core Backend/DB Foundation, Workspace Dev Wiring & Frontend Crash Guards**

1. **Why this task must come first:**
   - Every major CraftoFy subsystem (secure auth/admin, saved 3D/panorama designs, AI vision upload/proxy, real catalog, and real custom orders) is currently **completely blocked** because `lib/db/src/schema/index.ts` is empty, `artifacts/api-server` has only `/api/healthz`, `vite.config.ts` has no `/api` proxy, and `api-server`'s `dev` script fails on Windows.
   - Crucially, this foundation work has **zero dependency on the missing `REFERENCE_TARGET.md` / M1–M4 visual files** — unlike 3D viewer, panorama, or AI UI changes, it cannot clash with pending visual reference requirements.
2. **Exact problem it solves:**
   - Establishes a working PostgreSQL + Drizzle schema baseline (`users`, `room_designs`, `custom_orders`, `catalog_products`), wires `@workspace/api-server` cleanly to `@workspace/db` and Vite `/api` proxy (cross-platform Windows + Linux), fixes the `scripts/post-merge.sh` package filter (`@workspace/db`), and prevents white-screen frontend crashes from unguarded `JSON.parse` / unmounted `ErrorBoundary`.
3. **Files / components it should involve:**
   - `lib/db/src/schema/` (`index.ts` + initial domain table modules)
   - `artifacts/api-server/package.json` (replace POSIX `export NODE_ENV=...` with `cross-env`)
   - `artifacts/api-server/src/{app.ts, routes/health.ts}` (keep `/api/healthz`, verify `@workspace/db` connectivity check & stricter dev CORS config)
   - `lib/api-spec/openapi.yaml` (base schemas/contracts ready for Orval regeneration)
   - `artifacts/craftofy/vite.config.ts` (add `server.proxy` for `/api`)
   - `artifacts/craftofy/src/{main.tsx, App.tsx}` (mount existing `ErrorBoundary` from `src/components/error-boundary.tsx` and wrap `localStorage` `JSON.parse` calls in safe helper with `try/catch`)
   - `scripts/post-merge.sh` (fix `pnpm --filter @workspace/db push`)
4. **Existing working systems that must be preserved:**
   - Keep `pnpm.cmd dev` working seamlessly for frontend-only startup.
   - Keep all existing routes, storefront pages (`Home`, `ProductListPage`, `ProductDetails`, `Cart`), `CustomOrder` 7-step wizards (`ManualWizard`, `AiScanner`), and `localStorage` read/write behavior intact so zero existing UI flows break during Phase 1.
5. **What must NOT be changed:**
   - Do **not** redesign 3D viewer/Marzipano UI (`Visualization360.jsx`), AI UI (`RoomCapture.jsx`/`RoomAnalysis.jsx`), or storefront styling before Owner Reference Comparison.
   - Do **not** delete `attached_assets/`, `mockup-sandbox/`, or `components/ui/*.tsx` yet.
   - Do **not** integrate external AI providers, API keys, or payment gateways in this task.
6. **Expected output:**
   - Validated Drizzle PostgreSQL schema in `lib/db`, cross-platform `api-server` dev startup, working Vite `/api/healthz` proxy, updated `ErrorBoundary` + safe storage parser in `artifacts/craftofy`, and updated `openapi.yaml` + regenerated `@workspace/api-zod` / `@workspace/api-client-react`.
7. **Acceptance criteria:**
   - `pnpm.cmd run typecheck` passes with zero errors across root, `lib/*`, `artifacts/*`, and `scripts`.
   - `pnpm.cmd --filter @workspace/api-server run dev` starts cleanly on Windows PowerShell and responds `200 OK` on `GET /api/healthz` (via direct server port and via Vite `/api/healthz` proxy).
   - `pnpm.cmd --filter @workspace/db run push` pushes the initial Drizzle schema cleanly against provisioned Postgres (`DATABASE_URL`).
   - Corrupting `craftofy_cart` or `craftofy_user` in browser `localStorage` no longer crashes the React root into a blank screen (`ErrorBoundary` + safe parser handle it gracefully).
8. **How the result will be verified:**
   - Run `pnpm.cmd run typecheck` and `pnpm.cmd run build`.
   - Start `@workspace/api-server` and `@workspace/craftofy` locally, verify `/api/healthz` through Vite port `5173`, test DB schema push against local/dev Postgres, and test corrupted `localStorage` recovery in browser DevTools.
9. **Primary implementer agent:**
   - **Codex** (strong fit for strict TypeScript, Drizzle schema, Express 5, OpenAPI/Orval codegen, and cross-platform workspace wiring).
10. **Second-agent reviewer:**
    - **Claude Code** or **Gemini / Antigravity** (to review schema design for future 3D/AI/snapshot extensibility, CORS/security defaults, and zero regression on `artifacts/craftofy`).
11. **Feature branch to use:**
    - `feature/backend-db-foundation` (branched off `development`, after verifying `development` is clean/backed up against `backup-branch`).
12. **Next task after successful completion:**
    - **Two immediate gates:** (a) Complete **Owner Reference Comparison** once `Audit/REFERENCE_TARGET.md` / M1–M4 videos / PDF are provided; and (b) execute **Phase 2 (`feature/auth-rbac-security`)** to replace plaintext `localStorage` passwords & exposed hardcoded `AdminPanel` credentials with real server-side auth, alongside the immediate **Phase 3 (`feature/3d-viewer-stabilization`)** black-screen camera `yaw` + `onBack` fix in `Visualization360.jsx`.
