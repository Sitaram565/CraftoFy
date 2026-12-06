# CraftoFy — Technical Audit Report (Part 1/5)
## Project Structure, Technology Stack, Architecture & User Flow

**Audit Phase:** Part 1 of 5 (Read-Only Analysis)  
**Date:** 2026-12-06  
**Status:** Complete (Part 1 scope only; Parts 2–5 pending)  
**Visual Reference Comparison Status:** **PENDING REFERENCE FILE ACCESS** (see Section 1.2)

---

## 1. Environment & Audit Reference Verification

### 1.1 Confirmed Workspace, Branch & Git Working-Tree Status
- **Repository Root:** `E:\craftofy-development\craftofy` (Git reports `E:/craftofy-development/CraftoFy`; Windows NTFS is case-insensitive).
- **Confirmed Branch:** `development` (verified via `git branch --show-current`; no branch switch, checkout, pull, or push was performed).
- **Pre-existing Git Working-Tree Status (`git status --short`):**
  - ` M pnpm-workspace.yaml` — pre-existing unstaged modification normalizing 15 single-quoted strings (`'...'`) to double-quoted strings (`"..."`) in `minimumReleaseAgeExclude`, `catalog`, and `overrides` (plus Git LF/CRLF working-copy notice).
  - `?? Audit/` — pre-existing untracked folder containing `AUDIT_RULES.md` and `REFERENCE_TARGET.md`.

### 1.2 Audit Reference Documents Inspection
1. **Audit Rule Book (`E:\craftofy-development\craftofy\Audit\AUDIT_RULES.md`):**
   - **Status:** Located, read in full (364 lines, 15,167 bytes), and applied throughout Part 1.
2. **Reference Video Summary (`E:\craftofy-development\craftofy\Audit\REFERENCE_TARGET.md`):**
   - **Status:** Located and opened, **but the file is 0 bytes (completely empty)**.
   - **Verification Check:** A workspace-wide search for `*.md` and `*.txt` outside `node_modules/` and `.git/` confirmed no non-empty Reference Video Summary exists under another filename in `Audit/`, `artifacts/`, `lib/`, `scripts/`, or workspace root (only `replit.md`, `artifacts/craftofy/public/robots.txt`, and two prompt-history `.txt` files inside `attached_assets/` exist).
   - **Impact (per `AUDIT_RULES.md` Sections 2 & 15):** Visual/target-experience comparisons remain **PENDING REFERENCE FILE ACCESS**. No target video or screenshot behavior has been assumed or invented.

### 1.3 Read-Only Compliance & Report File Exception
- No project source files, configuration files, lockfiles, dependencies, databases, storage, or Git state were modified.
- No build, test, migration, or package-installation commands were executed.
- Existing `Audit/` directory (case-insensitive match for `audit/`) was verified, and `Audit/AUDIT_PART_1_REPORT.md` did not previously exist. This file is the sole file created during Part 1.

---

## 2. Verified Repository Structure & Duplicate/Legacy Triage

> **Preliminary Triage Rule:** Labels below follow Part 1 guidelines (`KEEP`, `LEGACY`, `UNUSED`, `DUPLICATE`, `UNKNOWN`, `NEEDS VERIFICATION`). No deletion recommendations are made in Part 1.

### 2.1 Top-Level Workspace Directory Map

| Path | Contents / Observed Purpose | Preliminary Label | Verification Notes |
|---|---|---|---|
| `artifacts/craftofy/` | Active CraftoFy React + Vite web application (run by root `pnpm dev` on port `5173`) | **KEEP** | Main active application package `@workspace/craftofy`. |
| `artifacts/api-server/` | Express 5 + Pino + Drizzle scaffolded API server package (`@workspace/api-server`), currently exposing only `GET /api/healthz` | **NEEDS VERIFICATION** | Not started by root `pnpm dev`; not proxied in `artifacts/craftofy/vite.config.ts`; not called by active frontend. |
| `artifacts/mockup-sandbox/` | Replit Canvas component-preview Vite app (`@workspace/mockup-sandbox`, port `8081`, path `/__mockup`) | **NEEDS VERIFICATION** | `src/.generated/mockup-components.ts` currently exports an empty `modules = {}`; contains full copy of shadcn/ui primitives. |
| `lib/db/` | Drizzle ORM + PostgreSQL package (`@workspace/db`) | **NEEDS VERIFICATION** | `src/schema/index.ts` is empty (`export {}`); no CraftoFy tables defined yet. |
| `lib/api-spec/` | OpenAPI 3.1 contract (`openapi.yaml`) and Orval codegen config (`orval.config.ts`) | **NEEDS VERIFICATION** | Defines only `/healthz`. |
| `lib/api-zod/` | Orval-generated Zod schemas (`@workspace/api-zod`) | **NEEDS VERIFICATION** | Only `HealthCheckResponse` (`HealthStatus`), consumed by `api-server/src/routes/health.ts`. |
| `lib/api-client-react/` | Orval-generated React Query hooks + `customFetch` (`@workspace/api-client-react`) | **NEEDS VERIFICATION** | Listed as a dependency in `artifacts/craftofy/package.json`, but **0 imports** in `artifacts/craftofy/src`. |
| `scripts/` | Workspace utility scripts (`@workspace/scripts`: `src/hello.ts`, `post-merge.sh`) | **NEEDS VERIFICATION** | `post-merge.sh` runs `pnpm install --frozen-lockfile` and `pnpm --filter db push` (note package name is `@workspace/db`, not `db`). |
| `attached_assets/` | ~207 MB binary/asset/prompt archive folder | **NEEDS VERIFICATION** | Contains `Craftofy-Order_1786946455102.zip` (181,095,585 B), `eror__1781324889245.mp4` (18,576,827 B), 3 PNG images (~1.9–2.0 MB each), `empty_room1_1781372414328.jpg` (2,293,168 B), and 2 prompt `.txt` files. `@assets` alias exists in `vite.config.ts`, but 0 `@assets` imports were observed in `src/`. |
| `Audit/` | Audit governance & reports (`AUDIT_RULES.md`, empty `REFERENCE_TARGET.md`, `AUDIT_PART_1_REPORT.md`) | **KEEP** | Non-runtime audit directory. |
| Root files | `package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `tsconfig.json`, `tsconfig.base.json`, `.replit`, `.replitignore`, `.npmrc`, `.gitignore`, `.gitattributes`, `replit.md` | **KEEP** | Note `replit.md` contains unpopulated template placeholders; `pnpm-workspace.yaml` also lists `lib/integrations/*` which does not exist on disk. |

### 2.2 Potential Duplicates, Unused Templates & Suspiciously Similar Code (Preliminary Observations)
1. **Repeated shadcn/ui Component Trees (`NEEDS VERIFICATION` — possible `DUPLICATE` / `UNUSED`):**
   - `artifacts/craftofy/src/components/ui/` (~47 `.tsx` shadcn/ui primitives + 2 custom `.jsx` components `Loading.jsx`, `NotFound.jsx`)
   - `artifacts/mockup-sandbox/src/components/ui/` (~47 `.tsx` shadcn/ui primitives)
   - Active CraftoFy JSX pages only import `Loading.jsx` and `NotFound.jsx` from `components/ui/`. None of the 47 `.tsx` shadcn/ui primitives are imported by active JSX pages (`card.tsx` is imported only by unused `pages/not-found.tsx`, and `toast.tsx` only by unused `hooks/use-toast.ts`).
2. **Duplicate 404 Pages (`NEEDS VERIFICATION`):**
   - `artifacts/craftofy/src/components/ui/NotFound.jsx` — actively imported by `App.tsx` and `ProductDetails.jsx`.
   - `artifacts/craftofy/src/pages/not-found.tsx` — Replit scaffold 404 component using `@/components/ui/card` + `lucide-react`; not imported anywhere in `src/`.
3. **Unused Template Utilities in `artifacts/craftofy/src/` (`NEEDS VERIFICATION`):**
   - `src/components/error-boundary.tsx` (0 imports in `src/`).
   - `src/hooks/use-mobile.tsx` (imported only by unused `components/ui/sidebar.tsx`).
   - `src/hooks/use-toast.ts` (imported only by unused `components/ui/toaster.tsx`).
4. **Potentially Duplicated 3D Procedural Mesh Helpers (`NEEDS VERIFICATION` for Part 2):**
   - `CustomOrder.jsx` (`AutoRotate`, `PreviewMesh` inside `ProductPreview3D`) and `ProductDetails.jsx` (`AutoRotate`, `ProductMesh3D`) both contain inline procedural Three.js `<mesh>` furniture builders (`sofa`, `bed`, etc.) with duplicated color darkening helpers.
5. **Large Archive in `attached_assets/` (`NEEDS VERIFICATION`):**
   - `attached_assets/Craftofy-Order_1786946455102.zip` (~181 MB) has not been unpacked or inspected in Part 1 per `AUDIT_RULES.md` Rule 6. Needs verification in Part 4/5 to confirm whether it is a legacy export, asset archive, or unused attachment.
6. **Mixed JSX/TSX Codebase Inside `artifacts/craftofy/src/`:**
   - Bootstrap (`main.tsx`, `App.tsx`), template components (`components/ui/*.tsx`, `error-boundary.tsx`, `not-found.tsx`, `hooks/*`, `lib/utils.ts`) are TypeScript, whereas all active CraftoFy domain pages, layout components, `api/productApi.js`, and `data/categories.js` are untyped `.js`/`.jsx`.

---

## 3. Technology Stack & Workspace Architecture

### 3.1 Workspace Packages (`pnpm-workspace.yaml`)
Declared workspace globs: `artifacts/*`, `lib/*`, `lib/integrations/*` (absent on disk), `scripts`.

| Package Name | Path | Role & Workspace Dependencies |
|---|---|---|
| `workspace` (root) | `.` | Root scripts (`dev`, `build`, `typecheck`, `typecheck:libs`), `typescript ~5.9.3`, `cross-env`, `prettier`. |
| `@workspace/craftofy` | `artifacts/craftofy` | Active Vite/React frontend. Depends on `@workspace/api-client-react: workspace:*` (declared, unimported in `src/`). |
| `@workspace/api-server` | `artifacts/api-server` | Express 5 backend. Depends on `@workspace/api-zod: workspace:*` and `@workspace/db: workspace:*` (latter declared, unimported in `src/`). |
| `@workspace/mockup-sandbox` | `artifacts/mockup-sandbox` | Standalone Vite preview server for canvas mockups. No workspace dependencies. |
| `@workspace/db` | `lib/db` | Drizzle ORM + `pg` pool. Requires `DATABASE_URL` env var when imported. |
| `@workspace/api-spec` | `lib/api-spec` | OpenAPI 3.1 spec + Orval generator targeting `api-client-react` and `api-zod`. |
| `@workspace/api-zod` | `lib/api-zod` | Generated Zod validators (`HealthCheckResponse`). |
| `@workspace/api-client-react` | `lib/api-client-react` | Generated React Query hooks (`useHealthCheck`) + `customFetch` wrapper. |
| `@workspace/scripts` | `scripts` | Utility script scaffold (`hello.ts`, `post-merge.sh`). |

### 3.2 Technology Stack Matrix (Declared vs. Actually Imported vs. Unverified)

| Layer | Technology / Package | Manifest Status | Actual Usage in `artifacts/craftofy/src` / Workspace | Verification Status |
|---|---|---|---|---|
| **Frontend Framework** | `react` (`19.1.0`), `react-dom` (`19.1.0`) | Declared (catalog) | Actively imported across all UI/pages | **REAL (Active)** |
| **Language** | TypeScript (`~5.9.3`) + ES Modules JS/JSX | Declared | Bootstrap/templates are `.ts`/`.tsx`; all active domain modules are `.js`/`.jsx` | **REAL (Hybrid JS/TS)** |
| **Build & Dev Server** | `vite` (`7.3.6`), `@vitejs/plugin-react` (`5.2.0`), `@replit/vite-plugin-*` | Declared | `pnpm.cmd dev` runs `vite` on port `5173` for `@workspace/craftofy` only | **REAL (Active)** |
| **Routing (Active)** | `react-router-dom` (`7.18.3`) | Declared (`dependencies`) | Imported in `main.tsx`, `App.tsx`, and 20 active files | **REAL (Active)** |
| **Routing (Unused)** | `wouter` (`^3.3.5`) | Declared (`devDependencies`) | **0 imports** across `artifacts/craftofy/src` | **UNUSED (Declared only)** |
| **Styling** | `tailwindcss` + `@tailwindcss/vite` (`4.3.3`) | Declared (catalog) | `@import "tailwindcss";` in `src/index.css`; utility classes used across all pages | **REAL (Active)** |
| **UI Primitives & Icons** | `react-icons` (`^5.4.0`) | Declared (`devDependencies`? No—wait: checked lockfile/imports: used in 22 files; note `react-icons` is in `devDependencies` of `craftofy/package.json`) | Actively imported in 22 non-UI files (`NavBar`, `BottomNav`, `CustomOrder`, `RoomCapture`, `AdminPanel`, etc.) | **REAL (Active)** |
| **UI Primitives (Scaffold)** | `@radix-ui/react-*` (27 pkgs), `lucide-react`, `cmdk`, `vaul`, `recharts`, `sonner`, `next-themes`, `embla-carousel-react`, `input-otp`, `react-day-picker`, `react-resizable-panels`, `clsx`, `tailwind-merge`, `class-variance-authority` | Declared (`devDependencies`) | Imported only inside `src/components/ui/*.tsx` (plus `lucide-react` in unused `not-found.tsx`); **0 active page imports** | **NEEDS VERIFICATION (Mostly unused scaffold)** |
| **Forms & Validation** | `formik` (`2.4.9`), `yup` (`1.7.1`) | Declared (`dependencies`) | Imported in `Login.jsx` and `Signup.jsx` | **REAL (Auth forms)** |
| **Forms & Validation (Unused)** | `react-hook-form`, `@hookform/resolvers`, `zod` | Declared (`devDependencies`) | `react-hook-form` imported only in `components/ui/form.tsx`; `zod` has 0 imports in `craftofy/src` | **UNUSED in active pages** |
| **State Management** | React `useState` + browser `localStorage` | Built-in | Manages cart, user session, custom orders, AI scanner draft, addresses, admin auth/settings | **REAL (Client-only)** |
| **Async Data / Query** | `@tanstack/react-query` (`5.102.8`), `@workspace/api-client-react` | Declared | **0 imports** in `artifacts/craftofy/src` (used only in generated `lib/api-client-react`) | **UNUSED in frontend** |
| **API / HTTP Client** | `axios` (`1.20.0`) | Declared (`dependencies`) | Imported in `src/api/productApi.js` calling external `https://dummyjson.com` | **REAL (External mock API)** |
| **Backend Server** | `express` (`5.2.1`), `cors`, `cookie-parser`, `pino`, `pino-http` | Declared in `@workspace/api-server` | Serves only `GET /api/healthz`; **not started by `pnpm dev` and not proxied by Vite** | **PARTIAL / DISCONNECTED** |
| **Database** | PostgreSQL (`pg`), `drizzle-orm` (`0.45.2`), `drizzle-kit`, `drizzle-zod` | Declared in `@workspace/db` & `@workspace/api-server` | `lib/db/src/schema/index.ts` is empty (`export {}`); no tables or queries exist | **SCAFFOLDED ONLY** |
| **Authentication** | None declared (client-side `localStorage` logic in `Login.jsx`, `Signup.jsx`, `AdminPanel.jsx`) | No auth library declared | `localStorage`-based client logic only; **needs verification in Part 5** | **NEEDS VERIFICATION (Part 5)** |
| **3D / Visualization** | `three` (`0.184.0`), `@react-three/fiber` (`9.7.0`) | Declared (`dependencies`) | Imported in `CustomOrder.jsx`, `Visualization360.jsx`, `ProductDetails.jsx` | **IMPORTED (Deep audit Part 2)** |
| **3D Helpers (Unused)** | `@react-three/drei` (`^10.7.7`) | Declared (`dependencies`) | **0 imports** across `artifacts/craftofy/src` | **UNUSED (Declared only)** |
| **AI / Computer Vision** | None declared | None | No AI/CV packages or backend endpoints declared; `RoomAnalysis.jsx` runs client `setTimeout` steps | **NEEDS VERIFICATION (Part 3)** |
| **Asset / Object Storage** | `.replit` `[objectStorage]` `defaultBucketID` config only | No storage SDK in `package.json` | No S3/Replit Object Storage/upload SDK imported anywhere in repo | **NOT FOUND IN CODE** |

### 3.3 Important Development Scripts
- **Root `package.json`:**
  - `pnpm.cmd dev`: `cross-env PORT=5173 BASE_PATH=/ pnpm --filter @workspace/craftofy run dev` (starts **only** the frontend Vite server).
  - `pnpm.cmd build`: `pnpm run typecheck && pnpm -r --if-present run build`
  - `pnpm.cmd typecheck`: `pnpm run typecheck:libs && pnpm -r --filter "./artifacts/**" --filter "./scripts" --if-present run typecheck`
- **`@workspace/api-server`:** `dev` (`NODE_ENV=development` + `build.mjs` + `node ./dist/index.mjs` — note `export NODE_ENV=development` uses POSIX syntax in `package.json`), `build`, `start`, `typecheck`.
- **`@workspace/db`:** `push`, `push-force` (Drizzle Kit).
- **`@workspace/api-spec`:** `codegen` (Orval regeneration + `typecheck:libs`).

---

## 4. Application Entry Points & Route Map

### 4.1 Frontend Bootstrap & Root Layout
1. `artifacts/craftofy/index.html` loads Google Font `Inter` and mounts `<div id="root"></div>` via `<script type="module" src="/src/main.tsx">`.
2. `artifacts/craftofy/src/main.tsx` wraps `<App />` in `<React.StrictMode>` and `<BrowserRouter>` (from `react-router-dom`) and imports `./index.css`. Note `ErrorBoundary` (`src/components/error-boundary.tsx`) is **not** mounted.
3. `artifacts/craftofy/src/App.tsx` holds top-level `cart` (`localStorage['craftofy_cart']`) and `user` (`localStorage['craftofy_user']`) React state, and renders:
   - `<NavBar cartCount={cartCount} user={user} onLogout={handleLogout} />` (hidden when `pathname.startsWith('/admin')`).
   - `<main className="flex-1"><Routes>...</Routes></main>`.
   - `<Footer />` (hidden on `/login`, `/signup`, `/admin*`).
   - `<BottomNav user={user} cartCount={cartCount} />` (mobile sticky bar; hidden on `/login`, `/signup`, `/admin*`).

### 4.2 Complete Route Table (`artifacts/craftofy/src/App.tsx`)

| Route Path | Component File | Props / Data Flow | Navigation Entry Points |
|---|---|---|---|
| `/` | `src/pages/home/Home.jsx` | `onAddToCart` | `NavBar` logo, `BottomNav` Home, breadcrumbs |
| `/products` | `src/pages/products/ProductListPage.jsx` | `onAddToCart` (reads `?q=`) | `NavBar` search, `BottomNav` Browse, `Home` CTAs |
| `/category/:categoryId` | `src/pages/products/ProductListPage.jsx` | `onAddToCart` | `NavBar` category strip, `Home` `CategorySection`, `HeroBanner`, `Footer` |
| `/product/:id` | `src/pages/products/ProductDetails.jsx` | `onAddToCart` | `ProductCard` |
| `/cart` | `src/pages/cart/Cart.jsx` | `cart`, `onRemoveFromCart`, `onUpdateQty` | `NavBar` Cart, `BottomNav` Cart |
| `/login` | `src/pages/auth/Login.jsx` | `onLogin` | `NavBar`, `BottomNav`, `Profile`, `Signup` |
| `/signup` | `src/pages/auth/Signup.jsx` | `onLogin` | `NavBar` mobile menu, `Login` |
| `/profile` | `src/pages/profile/Profile.jsx` | `user`, `onLogout`, `onUpdate` | `NavBar`, `BottomNav`, `Footer` (Returns/Support links point here) |
| `/custom-order` | `src/pages/customorder/CustomOrder.jsx` | None | `NavBar` CTA, `BottomNav` center Custom CTA, `Footer`, `MyOrders`, `Profile` |
| `/my-orders` | `src/pages/orders/MyOrders.jsx` | None (reads `craftofy_custom_orders`) | `Footer`, `Profile`, `CustomOrder` landing & order confirmation screens |
| `/admin` | `src/pages/admin/AdminPanel.jsx` | None (reads/writes `localStorage`) | `Footer` ("Admin Panel" link) |
| `*` | `src/components/ui/NotFound.jsx` | Default `message` | Fallback route |

---

## 5. Current CustomOrder User-Flow Map

Entry route: `/custom-order` -> `artifacts/craftofy/src/pages/customorder/CustomOrder.jsx` (`CustomOrder`).

### 5.1 Landing Mode (`mode === 'landing'`)
- **Card 1 (`setMode('ai')`):** **AI Room Scanner** — launches `<AiScanner onBack={() => setMode('landing')} />`.
- **Card 2 (`setMode('manual')`):** **Custom Order Form** — launches `<ManualWizard onBack={() => setMode('landing')} />`.
- **Bottom Card:** Link to `/my-orders`.

### 5.2 Branch A — Manual Custom Order Wizard (`ManualWizard` in `CustomOrder.jsx`)
7 sequential inline steps (local component state; no `localStorage` draft persistence):
1. **Step 1 — `Product`:** Choose 1 of 20 hardcoded `PRODUCTS` (each has base price & category).
2. **Step 2 — `Size`:** Choose product-specific preset multiplier (`SIZES`) or `Custom Size` (`customL`, `customW`, `customH` cm inputs).
3. **Step 3 — `Material`:** Choose 1 of 8 `MATERIALS` (`sheesham`, `sagwan`, `mango`, `rubber`, `pine`, `plywood`, `mdf`, `metal`).
4. **Step 4 — `Polish`:** Choose 1 of 8 `POLISH_TYPES`.
5. **Step 5 — `Extras`:** Multi-select product-specific add-ons (+₹800 each) + optional `notes`.
6. **Step 6 — `Preview` (`ProductPreview3D`):** Auto-rotating procedural Three.js `<Canvas>` preview (`PreviewMesh` primitives) + attribute summary badges.
7. **Step 7 — `Contact`:** Name, 10-digit phone, email, pincode, address, timeline -> `calcPrice(state)` computes estimate -> appends `{ type: 'Manual', currentStep: 'accepted', ... }` to `localStorage['craftofy_custom_orders']` -> displays confirmation screen with link to `/my-orders`.

### 5.3 Branch B — AI Room Scanner (`AiScanner` in `CustomOrder.jsx`)
7 modular component steps; state persisted to `localStorage['craftofy_ai_scanner_data']`:

1. **`capture` -> `RoomCapture.jsx`:**
   - Supports drag-and-drop / file picker photo upload (`image/*`), video upload (`video/*` — seeks to `0.5s` on hidden `<video>` and draws a single `<canvas>` JPEG frame), mobile photo camera input (`capture="environment"`), or `Live Scan` (`navigator.mediaDevices.getUserMedia` -> captures one `<canvas>` JPEG frame).
   - Stores ephemeral `URL.createObjectURL(...)` in `data.capturedImage` and `data.imageName`.
2. **`details` -> `RoomDetails.jsx`:**
   - Optional room type (8 options), L×W×H (feet), budget tier (4 options), and color preference text.
   - Both `Skip →` and `Continue →` advance to Step 3 (`onNext()`).
3. **`analysis` -> `RoomAnalysis.jsx`:**
   - Displays `data.capturedImage` with a CSS grid overlay and runs an 8-step `setTimeout` animation sequence, then shows hardcoded summary metrics (`6–8` furniture spots, `4` lighting points, `3` design options) and `View Your Design →` button. (Actual AI/CV verification reserved for Part 3.)
4. **`editor` -> `DesignEditor.jsx`:**
   - Select room furniture checkboxes from `FURNITURE_CATALOG[roomType]`, 1 of 6 `STYLES`, and 1 of 5 `COLOR_PALETTES`.
   - `handleNext()` computes simple linear `x`/`y` coordinates into `data.placedFurniture` and saves `palette` and `style`.
5. **`viz` -> `Visualization360.jsx`:**
   - Renders an interactive Three.js `<Canvas>` scene with editor sidebars, view modes, camera presets, and material/furniture controls (deep audit reserved for Part 2 & Part 4).
   - **Boundary Issue Observed:** `Visualization360` accepts `{ onNext, onBack, data, setData }` and wires its footer `← Back` button to `onBack` (`Visualization360.jsx:498,885`), but `CustomOrder.jsx:612` renders `<Visualization360 onNext={goNext} data={data} setData={updateData} />` **without passing `onBack`**.
   - On `Get Cost Estimate →`, saves `material`, `palette`, `placedFurniture`, `roomEdits` and advances to Step 6.
6. **`cost` -> `CostEstimator.jsx`:**
   - Computes furniture item costs (falls back to 3 default living-room items if `placedFurniture` is empty), 5% design fee, 3% installation fee, package multiplier (`Basic 0.8x`, `Premium 1.0x`, `Luxury 1.5x`), and 12% GST.
   - Note for Part 5 check: inside the package selector cards (`CostEstimator.jsx:120-122`), all 3 cards display `grand` (the currently selected package's total) rather than each card's own package price.
   - Saves `selectedPackage` & `estimate` and advances to Step 7.
7. **`summary` -> `FinalSummary.jsx`:**
   - Displays AI Room Design summary card and contact/delivery/timeline form.
   - Validates and appends `{ type: 'AI Scan', currentStep: 'accepted', ... }` to `localStorage['craftofy_custom_orders']`.
   - Confirmation view links to `/my-orders` or `/`. (Note: `FinalSummary` receives `onBack={onBack}` from `AiScanner`, which points to landing rather than Step 6, and `onBack` is unused in `FinalSummary.jsx`.)

---

## 6. High-Level Architecture Map

```
+-------------------------------------------------------------------+
| Browser (Client-Only Runtime via `pnpm.cmd dev` on :5173)         |
|                                                                   |
|  @workspace/craftofy (artifacts/craftofy)                         |
|   ├── main.tsx -> BrowserRouter -> App.tsx                        |
|   ├── Catalog/Product Pages ---> axios ---> https://dummyjson.com |
|   ├── CustomOrder (Manual + AI)                                   |
|   │     ├── 3D Preview / Room ---> @react-three/fiber + three     |
|   │     └── Draft/Orders -------> window.localStorage             |
|   └── Auth / Cart / Profile / MyOrders / AdminPanel               |
|         └── All persistence ----> window.localStorage             |
+-------------------------------------------------------------------+
        |                                     |
        | (NOT WIRED / NO PROXY)              | (0 imports in craftofy/src)
        v                                     v
+-------------------------------+   +-------------------------------+
| @workspace/api-server (:8080) |   | @workspace/api-client-react   |
|  - Express 5 + Pino           |   |  - Generated Orval hooks      |
|  - Route: GET /api/healthz    |   |  - Only healthCheck exists    |
|  - Does NOT serve app domain  |   +-------------------------------+
+-------------------------------+                     ^
        |                                             |
        v                                   @workspace/api-spec
+-------------------------------+           (openapi.yaml: /healthz)
| @workspace/db (lib/db)        |
|  - Drizzle ORM + pg           |
|  - Schema: EMPTY (`export {}`)|
+-------------------------------+
```

**Key Architectural Conclusions (Verified in Part 1):**
1. The currently running CraftoFy app (`pnpm.cmd dev`) is **100% frontend/client-side**: catalog products come from external `https://dummyjson.com`, and all user accounts, cart, addresses, custom orders, AI scan drafts, and admin state reside exclusively in browser `localStorage`.
2. The monorepo backend (`artifacts/api-server`) and PostgreSQL/Drizzle library (`lib/db`) are **template scaffolds with zero CraftoFy domain endpoints or database tables** (only `/api/healthz`), and are disconnected from the frontend.
3. Declared dependencies include significant **unused boilerplate** (`wouter`, `@react-three/drei`, `@tanstack/react-query`, `@workspace/api-client-react`, `zod`, `react-hook-form`, most shadcn/ui `.tsx` components, and `artifacts/mockup-sandbox`).

---

## 7. Audit Handoff Map (For Parts 2–5)

### 7.1 Repository & Reference Anchors
1. **Confirmed Repository Root:** `E:\craftofy-development\craftofy`
2. **Confirmed Branch & Git Status:** Branch `development`; dirty only in `pnpm-workspace.yaml` (quote formatting) + untracked `Audit/`.
3. **Audit Reference Paths:**
   - Rule Book (Read & Active): `E:\craftofy-development\craftofy\Audit\AUDIT_RULES.md`
   - Reference Video Summary: `E:\craftofy-development\craftofy\Audit\REFERENCE_TARGET.md` (**0 bytes / empty** — visual comparison marked **PENDING REFERENCE FILE ACCESS**).
4. **Main Application Folder(s):**
   - Active Web App: `artifacts/craftofy/` (`@workspace/craftofy`)
   - Scaffolded API Server: `artifacts/api-server/` (`@workspace/api-server`)
   - Component Preview Sandbox: `artifacts/mockup-sandbox/` (`@workspace/mockup-sandbox`)
5. **Main Workspace Packages:**
   - `@workspace/craftofy` (`artifacts/craftofy`)
   - `@workspace/api-server` (`artifacts/api-server`)
   - `@workspace/mockup-sandbox` (`artifacts/mockup-sandbox`)
   - `@workspace/db` (`lib/db`)
   - `@workspace/api-spec` (`lib/api-spec`)
   - `@workspace/api-zod` (`lib/api-zod`)
   - `@workspace/api-client-react` (`lib/api-client-react`)
   - `@workspace/scripts` (`scripts`)
6. **Main Frontend Entry Points:**
   - `artifacts/craftofy/index.html`
   - `artifacts/craftofy/src/main.tsx`
   - `artifacts/craftofy/src/App.tsx`
   - `artifacts/craftofy/src/index.css`
   - `artifacts/craftofy/src/components/layout/NavBar.jsx`
   - `artifacts/craftofy/src/components/layout/BottomNav.jsx`
   - `artifacts/craftofy/src/components/layout/Footer.jsx`
7. **Route Definitions:** `artifacts/craftofy/src/App.tsx` lines 71–84 (`/`, `/products`, `/category/:categoryId`, `/product/:id`, `/cart`, `/login`, `/signup`, `/profile`, `/custom-order`, `/my-orders`, `/admin`, `*`).
8. **CustomOrder Flow Component Paths:**
   - `artifacts/craftofy/src/pages/customorder/CustomOrder.jsx` (landing, `ManualWizard`, `ProductPreview3D`, `AiScanner`)
   - `artifacts/craftofy/src/pages/customorder/components/RoomCapture.jsx`
   - `artifacts/craftofy/src/pages/customorder/components/RoomDetails.jsx`
   - `artifacts/craftofy/src/pages/customorder/components/RoomAnalysis.jsx`
   - `artifacts/craftofy/src/pages/customorder/components/DesignEditor.jsx`
   - `artifacts/craftofy/src/pages/customorder/components/Visualization360.jsx`
   - `artifacts/craftofy/src/pages/customorder/components/CostEstimator.jsx`
   - `artifacts/craftofy/src/pages/customorder/components/FinalSummary.jsx`
9. **Important Configuration & Manifests Inspected:**
   - `package.json`
   - `pnpm-workspace.yaml`
   - `pnpm-lock.yaml` (top metadata & `importers:` block lines 1–160 only)
   - `tsconfig.json`, `tsconfig.base.json`
   - `.replit`, `replit.md`
   - `artifacts/craftofy/package.json`, `artifacts/craftofy/tsconfig.json`, `artifacts/craftofy/vite.config.ts`, `artifacts/craftofy/components.json`, `artifacts/craftofy/.replit-artifact/artifact.toml`
   - `artifacts/api-server/package.json`, `artifacts/api-server/.replit-artifact/artifact.toml`
   - `artifacts/mockup-sandbox/package.json`, `artifacts/mockup-sandbox/.replit-artifact/artifact.toml`
   - `lib/db/package.json`, `lib/db/drizzle.config.ts`
   - `lib/api-spec/package.json`, `lib/api-spec/openapi.yaml`, `lib/api-spec/orval.config.ts`
   - `lib/api-zod/package.json`, `lib/api-client-react/package.json`
   - `scripts/package.json`, `scripts/post-merge.sh`

### 7.2 Candidate Source Files Grouped by Remaining Audit Parts

- **Part 2 — 3D, Camera, Views, Panorama, Walkthrough, Hotspots & Scene Navigation:**
  - `artifacts/craftofy/src/pages/customorder/components/Visualization360.jsx` (897 lines — main 3D room viewer, camera presets, view modes, toolbar/sidebars)
  - `artifacts/craftofy/src/pages/customorder/CustomOrder.jsx` (lines 105–249: `AutoRotate`, `PreviewMesh`, `ProductPreview3D`; line 612: `Visualization360` mount & missing `onBack` prop)
  - `artifacts/craftofy/src/pages/products/ProductDetails.jsx` (269 lines — imports `@react-three/fiber` & `three`, `ProductMesh3D`, `viewTab` toggle)
  - `artifacts/craftofy/package.json` (`three`, `@react-three/fiber`, unused `@react-three/drei`)

- **Part 3 — AI, Room Analysis, Photo/Video/Live-Scan Processing & Structured Scene Data:**
  - `artifacts/craftofy/src/pages/customorder/components/RoomCapture.jsx` (309 lines — photo upload, video single-frame extraction, `getUserMedia` live scan, `URL.createObjectURL` lifecycle)
  - `artifacts/craftofy/src/pages/customorder/components/RoomDetails.jsx` (131 lines — optional room metadata & dimension capture)
  - `artifacts/craftofy/src/pages/customorder/components/RoomAnalysis.jsx` (128 lines — `ANALYSIS_STEPS` timers, scanning overlay, static metrics)
  - `artifacts/craftofy/src/pages/customorder/components/DesignEditor.jsx` (211 lines — `placedFurniture` coordinate generation & handoff to `Visualization360`)
  - `artifacts/craftofy/src/pages/customorder/CustomOrder.jsx` (lines 549–633 — `STORAGE_KEY = 'craftofy_ai_scanner_data'`, `AiScanner` state schema & transitions)

- **Part 4 — Editor, Products, Furniture, Materials, Assets & Connections:**
  - `artifacts/craftofy/src/pages/customorder/components/DesignEditor.jsx` (catalog, styles, palettes)
  - `artifacts/craftofy/src/pages/customorder/components/Visualization360.jsx` (wall/floor/ceiling/sofa/rug/palette editors, room furniture placement & edits)
  - `artifacts/craftofy/src/pages/customorder/CustomOrder.jsx` (lines 16–104: `PRODUCTS`, `SIZES`, `MATERIALS`, `POLISH_TYPES`, `EXTRAS`)
  - `artifacts/craftofy/src/api/productApi.js` (`dummyjson.com` catalog integration)
  - `artifacts/craftofy/src/data/categories.js`
  - `artifacts/craftofy/src/pages/home/Home.jsx`, `HeroBanner.jsx`, `CategorySection.jsx`, `OfferBanner.jsx`, `FeaturedProducts.jsx`, `TrendingSection.jsx`
  - `artifacts/craftofy/src/pages/products/ProductListPage.jsx`, `ProductCard.jsx`, `ProductDetails.jsx`
  - `artifacts/craftofy/src/pages/cart/Cart.jsx`, `CartItem.jsx`, `OrderSummary.jsx`
  - `attached_assets/` (images, `.mp4`, `.zip` archive, `.txt` specs — inspect metadata/relevance as needed)
  - `artifacts/craftofy/src/components/ui/` vs `artifacts/mockup-sandbox/src/components/ui/` (verify unused UI components & duplicate trees)

- **Part 5 — Backend, Database, Storage, Estimate/Order, Auth/Admin, Performance/Security & Final Consolidation:**
  - `artifacts/craftofy/src/pages/customorder/components/CostEstimator.jsx` (197 lines — pricing math & package card display discrepancy)
  - `artifacts/craftofy/src/pages/customorder/components/FinalSummary.jsx` (194 lines — AI order submission to `localStorage`)
  - `artifacts/craftofy/src/pages/customorder/CustomOrder.jsx` (`calcPrice`, `ManualWizard` order submission to `localStorage`)
  - `artifacts/craftofy/src/pages/orders/MyOrders.jsx`
  - `artifacts/craftofy/src/pages/admin/AdminPanel.jsx` (hardcoded `ADMIN_USER`/`ADMIN_PASS` check & `localStorage` CRUD)
  - `artifacts/craftofy/src/pages/auth/Login.jsx`, `Signup.jsx`, `Profile.jsx`
  - `artifacts/api-server/src/index.ts`, `app.ts`, `routes/index.ts`, `routes/health.ts`, `lib/logger.ts`, `build.mjs`
  - `lib/db/src/index.ts`, `lib/db/src/schema/index.ts`, `lib/db/drizzle.config.ts`
  - `lib/api-spec/openapi.yaml`, `lib/api-spec/orval.config.ts`, `lib/api-client-react/src/custom-fetch.ts`, `lib/api-client-react/src/generated/*`, `lib/api-zod/src/generated/*`
  - `artifacts/craftofy/src/components/error-boundary.tsx`, `pages/not-found.tsx`, `hooks/*`, `lib/utils.ts`
  - `scripts/post-merge.sh`, `scripts/src/hello.ts`, `artifacts/craftofy/vite.config.ts`

### 7.3 Unresolved Questions & Items Requiring Later Verification
1. **Empty `Audit/REFERENCE_TARGET.md`:** Why is `REFERENCE_TARGET.md` 0 bytes? Needs owner input/population before visual target comparison can occur.
2. **`attached_assets/Craftofy-Order_1786946455102.zip` (181 MB) and media files in `attached_assets/`:** Are any of these assets required for the target 3D models/textures/rooms, or are they historical uploads?
3. **API Server & DB Intent:** Should the existing Express 5 + Drizzle + Orval monorepo stack (`artifacts/api-server`, `lib/db`, `lib/api-spec`) be extended for CraftoFy persistence/auth, or is an external/Python CV service also planned?
4. **3D Engine & Panorama Capabilities (Part 2):** Does `Visualization360.jsx` actually support real 360° equirectangular panorama, walkthrough movement, hotspots, object manipulation, or only procedural Three.js boxes with basic camera controls?
5. **AI & Input Fidelity (Part 3):** Does `RoomCapture.jsx` discard video motion/360 frames by extracting a single `0.5s` frame and storing non-persistent `blob:` URLs in `localStorage`? Does `RoomAnalysis.jsx` perform zero real analysis?
6. **Admin/Auth Security & Pricing Accuracy (Part 5):** Verify hardcoded admin credentials in `AdminPanel.jsx`, plaintext `localStorage` user storage in `Signup.jsx`/`Login.jsx`, and pricing discrepancies in `CostEstimator.jsx`.
7. **Workspace Script & Config Hygiene:** Verify `artifacts/api-server/package.json` `export NODE_ENV=development` Windows compatibility, `scripts/post-merge.sh` `pnpm --filter db push` filter mismatch, and `pnpm-workspace.yaml` uncommitted quote changes.
