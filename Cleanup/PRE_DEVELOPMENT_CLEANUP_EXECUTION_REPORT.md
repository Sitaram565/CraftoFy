# CRAFTOFY — PRE-DEVELOPMENT CLEANUP EXECUTION REPORT

**Execution Date:** 2026-12-19  
**Project Root:** `E:\craftofy-development\CraftoFy` (invoked under `E:\craftofy-development\craftofy`)  
**Cleanup Branch:** `feature/pre-development-cleanup` (branched from `development` checkpoint `e48067ef8da73978660767fb49b4a22fda7334e4`)  
**Authoritative Audit Reference:** `Cleanup/CLEANUP_VERIFICATION_REPORT.md`  
**Status:** Completed (Cleanup, Backup, Verification, Validation, Commits, and Feature-Branch Push)

---

## 1. Exact Deleted Files and Folders

A total of **78 Git-tracked files** (plus **13 local gitignored files** inside `artifacts/mockup-sandbox/`) were removed across three scoped cleanup tasks:

### 1.1 Unused Page Template (`C01` — 1 tracked file, `762 B`)
- `artifacts/craftofy/src/pages/not-found.tsx` (`762 B`, 23 lines)

### 1.2 Unused Mockup Sandbox (`C02` — `artifacts/mockup-sandbox/`, 69 tracked files, `209,383 B`; 82 local files, `448,124 B`)
- **Non-UI tracked files (`14` files, `29,541 B`):**
  - `artifacts/mockup-sandbox/.replit-artifact/artifact.toml`
  - `artifacts/mockup-sandbox/components.json`
  - `artifacts/mockup-sandbox/index.html`
  - `artifacts/mockup-sandbox/mockupPreviewPlugin.ts`
  - `artifacts/mockup-sandbox/package.json`
  - `artifacts/mockup-sandbox/src/.generated/mockup-components.ts` (verified empty `export const modules: ModuleMap = {};` prior to removal)
  - `artifacts/mockup-sandbox/src/App.tsx`
  - `artifacts/mockup-sandbox/src/hooks/use-mobile.tsx`
  - `artifacts/mockup-sandbox/src/hooks/use-toast.ts`
  - `artifacts/mockup-sandbox/src/index.css`
  - `artifacts/mockup-sandbox/src/lib/utils.ts`
  - `artifacts/mockup-sandbox/src/main.tsx`
  - `artifacts/mockup-sandbox/tsconfig.json`
  - `artifacts/mockup-sandbox/vite.config.ts`
- **Duplicate UI tracked files (`55` files, `179,842 B`):**
  - `artifacts/mockup-sandbox/src/components/ui/accordion.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/alert-dialog.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/alert.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/aspect-ratio.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/avatar.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/badge.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/breadcrumb.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/button-group.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/button.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/calendar.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/card.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/carousel.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/chart.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/checkbox.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/collapsible.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/command.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/context-menu.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/dialog.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/drawer.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/dropdown-menu.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/empty.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/field.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/form.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/hover-card.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/input-group.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/input-otp.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/input.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/item.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/kbd.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/label.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/menubar.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/navigation-menu.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/pagination.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/popover.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/progress.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/radio-group.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/resizable.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/scroll-area.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/select.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/separator.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/sheet.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/sidebar.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/skeleton.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/slider.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/sonner.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/spinner.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/switch.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/table.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/tabs.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/textarea.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/toast.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/toaster.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/toggle-group.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/toggle.tsx`
  - `artifacts/mockup-sandbox/src/components/ui/tooltip.tsx`
- **Local gitignored entries inside `artifacts/mockup-sandbox/` (`13` files + NTFS junctions, `238,741 B`):**
  - `artifacts/mockup-sandbox/.tsbuildinfo` (`218,622 B`) and local `artifacts/mockup-sandbox/node_modules/` shims/junctions (`12` non-junction files, `20,119 B`; removed cleanly via `cmd /c rmdir /s /q` without disturbing `node_modules/.pnpm`).

### 1.3 Legacy Attached Assets (`attached_assets/` — 8 tracked files, `207,801,989 B`)
Removed **only after** external backup and full SHA-256 + archive verification:
- `attached_assets/ChatGPT_Image_Jun_13,_2026,_11_09_42_PM_1781372469714.png`
- `attached_assets/ChatGPT_Image_Jun_13,_2026,_11_41_46_PM_1781376169938.png`
- `attached_assets/ChatGPT_Image_Jun_14,_2026,_12_15_26_AM_1781376780361.png`
- `attached_assets/Craftofy-Order_1786946455102.zip`
- `attached_assets/Pasted-Update-the-existing-CustomOrder-jsx-file-IMPORTANT-Do-N_1781323186010.txt`
- `attached_assets/Pasted-You-are-an-expert-Full-Stack-Developer-and-UI-UX-Archit_1781358508976.txt`
- `attached_assets/empty_room1_1781372414328.jpg`
- `attached_assets/eror__1781324889245.mp4`

*(Git history and Git LFS configuration in `.gitattributes` were not rewritten or deleted.)*

---

## 2. Exact Retained Files and Folders

All protected paths and dependencies listed in Task 5 were directly verified present and unmodified (zero `package.json` dependency pruning):

- `scripts/` (including `scripts/post-merge.sh`, `scripts/package.json`, `scripts/tsconfig.json`, `scripts/src/hello.ts`)
- `artifacts/craftofy/src/components/ui/NotFound.jsx` & `artifacts/craftofy/src/components/ui/Loading.jsx` (active UI `.jsx` components)
- `artifacts/craftofy/src/components/ui/*.tsx` (all **55** shadcn/ui `.tsx` files retained intact)
- `artifacts/craftofy/src/hooks/` (`use-mobile.tsx`, `use-toast.ts`)
- `artifacts/craftofy/src/lib/utils.ts`
- `artifacts/craftofy/components.json`
- `replit.md`
- `artifacts/craftofy/public/opengraph.jpg` (verified served `200 OK` at `/opengraph.jpg`, `75,742 B`)
- All **25** active storefront, auth, cart, order, profile, admin, and `CustomOrder` files under `artifacts/craftofy/src/pages/` (`admin/AdminPanel.jsx`, `auth/Login.jsx`, `auth/Signup.jsx`, `cart/{Cart,CartItem,OrderSummary}.jsx`, `customorder/CustomOrder.jsx`, `customorder/components/{CostEstimator,DesignEditor,FinalSummary,RoomAnalysis,RoomCapture,RoomDetails,Visualization360}.jsx`, `home/{CategorySection,FeaturedProducts,HeroBanner,Home,OfferBanner,TrendingSection}.jsx`, `orders/MyOrders.jsx`, `products/{ProductCard,ProductDetails,ProductListPage}.jsx`, `profile/Profile.jsx`), plus `src/components/layout/`, `src/components/error-boundary.tsx`, `src/api/productApi.js`, `src/data/categories.js`, `src/App.tsx`, `src/main.tsx`
- `artifacts/api-server/`
- `lib/db/`
- `lib/api-spec/`
- `lib/api-zod/`
- `lib/api-client-react/`
- All root/workspace configuration files (`package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml` [updated only to remove `mockup-sandbox`], `tsconfig.json`, `tsconfig.base.json`, `.replit`, `.gitignore`, `.gitattributes`, `.npmrc`)
- `Audit/` (all 9 audit documents)
- `Cleanup/` (`CLEANUP_VERIFICATION_REPORT.md`, `CRAFTOfy-Cleanup-Audit-Prompt.md`, and this execution report)

---

## 3. External Archive Location

- **Destination Path:** `E:\craftofy-development\Backups\CraftoFy_PreCleanup\attached_assets\`
- Verified non-existent prior to backup (`Test-Path` returned `False`), so zero existing backups were overwritten.
- Preserved all 8 original filenames directly inside `attached_assets\` (0 subdirectories existed in source).

---

## 4. Eight-File SHA-256 Verification Results

All 8 files passed byte-count equality and SHA-256 hash equality before `attached_assets/` was removed:

| Filename | Source Bytes | Dest Bytes | Size Match | Source & Destination SHA-256 | Hash Match |
|---|---:|---:|---|---|---|
| `ChatGPT_Image_Jun_13,_2026,_11_09_42_PM_1781372469714.png` | 1,884,433 | 1,884,433 | True | `91CCDFA645D5B501AF08FE03481B8F293922E0132658F84ED0D79D36F2105888` | True |
| `ChatGPT_Image_Jun_13,_2026,_11_41_46_PM_1781376169938.png` | 1,972,052 | 1,972,052 | True | `A42EAA4C40D6918CC1C1367E40B5B12E523C74084A588EC1C3E6F2EB85AC8A20` | True |
| `ChatGPT_Image_Jun_14,_2026,_12_15_26_AM_1781376780361.png` | 1,972,614 | 1,972,614 | True | `30A6049A3CE682B6B867B1BCCE62584C5D15B128BE1399E4669C03B7800066CD` | True |
| `Craftofy-Order_1786946455102.zip` | 181,095,585 | 181,095,585 | True | `8725CD7B650C1426BB34AE9DEF867F26F1127932A34A6FF6C727BC39C35F1511` | True |
| `empty_room1_1781372414328.jpg` | 2,293,168 | 2,293,168 | True | `4A94D68EBF11B33EB64B025BF7747DD257C2B4288B8B9C2182C829AD1EE685E3` | True |
| `eror__1781324889245.mp4` | 18,576,827 | 18,576,827 | True | `97EFB6ABB94985F9EBC0D3BC8088B9D36332E305A5350E668B8108AA65F2EF08` | True |
| `Pasted-Update-the-existing-CustomOrder-jsx-file-IMPORTANT-Do-N_1781323186010.txt` | 4,057 | 4,057 | True | `DDF92FA297DA1440B608A11DC90EF550077D05D1AD730824804457580C409F4E` | True |
| `Pasted-You-are-an-expert-Full-Stack-Developer-and-UI-UX-Archit_1781358508976.txt` | 3,253 | 3,253 | True | `29B740C5745A31A1E9195B3BD46C507EAAF455D6A9A1103B2A9DEC9424B50312` | True |

**Archive Integrity Check (`Craftofy-Order_1786946455102.zip` at destination):**
- ZIP magic header bytes verified: `50 4B 03 04 14 00 00 00`.
- `tar -tf` against the backed-up zip archive returned **38,115 entries** (matching the audit inventory).

---

## 5. Actual Disk Space Reclaimed From the Working Directory

| Scope | Files / Lines Removed | Exact Bytes Reclaimed | Approx. Human Size |
|---|---:|---:|---:|
| `C01` (`artifacts/craftofy/src/pages/not-found.tsx`) | 1 tracked file | 762 B | 0.76 KB |
| `C02` (`artifacts/mockup-sandbox/` tracked files) | 69 tracked files | 209,383 B | 209.38 KB (~204.48 KiB) |
| `attached_assets/` (all 8 legacy files) | 8 tracked files | 207,801,989 B | 207.80 MB (~198.18 MiB) |
| **Subtotal (Git-tracked files removed)** | **78 tracked files** | **208,012,134 B** | **208.01 MB (~198.38 MiB)** |
| `artifacts/mockup-sandbox/` local gitignored files (`.tsbuildinfo` + `node_modules` shims) | 13 local files | 238,741 B | 238.74 KB (~233.15 KiB) |
| `pnpm-lock.yaml` shrink | 340 lines deleted | 13,648 B | 13.65 KB |
| **Total direct working-tree bytes reclaimed** | **91 files + lockfile trim** | **208,264,523 B** | **208.26 MB (~198.62 MiB)** |

*(Note: Task 7 build validation additionally generated gitignored `artifacts/craftofy/dist/` and `artifacts/api-server/dist/` outputs locally; root `node_modules/.pnpm` entry count stayed `560` before and after `rmdir` while `pnpm install --frozen-lockfile --offline` reported `Packages: -21` workspace link removals.)*

---

## 6. Workspace and Lockfile Changes

- **Workspace projects before:** `9` (`workspace` root + 8 packages).
- **Workspace projects after:** `8` (`workspace` root + 7 packages: `@workspace/api-server`, `@workspace/craftofy`, `@workspace/api-client-react`, `@workspace/api-spec`, `@workspace/api-zod`, `@workspace/db`, `@workspace/scripts`). Only `@workspace/mockup-sandbox` was removed.
- **Lockfile regeneration (`pnpm` v11.24.0):**
  - Executed `pnpm.cmd install --lockfile-only --offline` (from `E:\craftofy-development\CraftoFy` with `C:\Program Files\Git\bin` prepended to `PATH` so root `package.json` `preinstall` `sh -c ...` could run).
  - `pnpm-lock.yaml` shrunk from `6,409` lines (`237,876 B`) to `6,069` lines (`224,228 B`) — **340 deletions, 0 additions**.
  - Verified zero dependency version upgrades or replacements (`git diff pnpm-lock.yaml` contained zero `+` lines).
  - Removed importer: `artifacts/mockup-sandbox:` plus all 21 exclusive package/snapshot entries (`@nodelib/fs.scandir@2.1.5`, `@nodelib/fs.stat@2.0.5`, `@nodelib/fs.walk@1.2.8`, `braces@3.0.3`, `chokidar@4.0.3`, `fast-glob@3.3.3`, `fastq@1.20.3`, `fill-range@7.1.1`, `glob-parent@5.1.2`, `is-extglob@2.1.1`, `is-glob@4.0.3`, `is-number@7.0.0`, `merge2@1.4.1`, `micromatch@4.0.8`, `picomatch@2.3.2`, `queue-microtask@1.2.3`, `readdirp@4.1.2`, `reusify@1.1.0`, `run-parallel@1.2.0`, `tailwindcss-animate@1.0.7`, `to-regex-range@5.0.1`).
- **Frozen-lockfile verification:**
  - `pnpm.cmd install --frozen-lockfile --offline` with `C:\Program Files\Git\bin` on `PATH` exited `0` (`Scope: all 8 workspace projects`, `Lockfile is up to date, resolution step is skipped`, `Packages: -21`).
  - **Observed Windows Environment Caveat (Pre-existing):** When `C:\Program Files\Git\bin` is absent from `PATH`, `pnpm.cmd install --frozen-lockfile --offline` completes lockfile verification (`Lockfile is up to date`) and then fails at root `. preinstall` (`'sh' is not recognized as an internal or external command`, exit `1`). This is pre-existing in root `package.json:7` (`"preinstall": "sh -c ..."`), left untouched per Task 5 and Task 7 non-expansion rules.

---

## 7. Validation Results (Baseline vs. Post-Cleanup)

> **Windows Path Casing Note:** On disk the workspace folder is cased `E:\craftofy-development\CraftoFy`. Running `pnpm -r --filter "./artifacts/**" --filter "./scripts" ...` from lowercase `E:\craftofy-development\craftofy` prints `No projects matched the filters in "E:\craftofy-development\CraftoFy"` and silently skips workspace packages. All validations below were executed from `E:\craftofy-development\CraftoFy` so every workspace filter ran.

| Check | Pre-Cleanup Baseline (`e48067e`) | Post-Cleanup (`feature/pre-development-cleanup`) | Comparison / Notes |
|---|---|---|---|
| `pnpm.cmd run typecheck` (`typecheck:libs` + `api-server` + `craftofy` + `scripts`) | **Failed (`exit 1`)**: `tsc --build` OK, `api-server` OK, `scripts` OK (tested via `--filter`), `craftofy` failed with **14 `TS7016` errors** (`src/App.tsx:4-18` importing `.jsx` modules without `.d.ts`). | **Failed (`exit 2`)**: `tsc --build` OK, `api-server` OK, `scripts` OK, `craftofy` failed with the **exact same 14 pre-existing `TS7016` errors** (`src/App.tsx:4-18`). | **No regressions.** Zero errors introduced by removing `not-found.tsx`, `mockup-sandbox/`, or `attached_assets/`. |
| `pnpm.cmd --filter @workspace/scripts run typecheck` | Passed (`exit 0`) | Passed (`exit 0`) | Unchanged. |
| `pnpm.cmd run build` | **Failed (`exit 1`)** at its `pnpm run typecheck` gate (`14` `TS7016` errors in `craftofy/src/App.tsx:4-18`). | **Failed (`exit 1`)** at its `pnpm run typecheck` gate (`14` `TS7016` errors in `craftofy/src/App.tsx:4-18`). | Matches baseline exactly. Root `build` also does not pass `PORT`/`BASE_PATH` required by `craftofy/vite.config.ts`. |
| `.\node_modules\.bin\cross-env.cmd PORT=5173 BASE_PATH=/ pnpm.cmd --filter @workspace/craftofy run build` | *(Not separately run at baseline)* | **Passed (`exit 0`)**: `✓ 299 modules transformed`, `dist/public/assets/index-CTMHnFzG.js` (`1,474.00 kB`), `✓ built in 17.82s`. | Confirms CraftoFy production Vite bundle builds cleanly after cleanup. |
| `pnpm.cmd --filter @workspace/api-server run build` | *(Not separately run at baseline)* | **Passed (`exit 0`)**: `dist\index.mjs` (`1.4mb`), `Done in 4871ms`. | Confirms backend bundle builds cleanly. |
| `pnpm.cmd dev` (`http://localhost:5173/`) | *(Not separately run at baseline)* | **Passed**: `VITE v7.3.6 ready in 1262 ms`; HTTP `200` on `/`, `/src/main.tsx`, `/src/App.tsx`, `/src/components/ui/NotFound.jsx`, `/src/pages/customorder/CustomOrder.jsx`, `/opengraph.jpg`, `/favicon.svg`. Headless Edge DOM checks passed on `/` (`169,544 B`), `/custom-order` (`141,444 B`), and `/nonexistent-404-check` (`136,783 B`, confirming active `NotFound.jsx` renders `"Oops!"` and `"Go Home"`). | Zero Vite server errors; dev server cleanly stopped after checks. |

---

## 8. Commit Hashes

| Commit Hash | Branch | Commit Message | Scope |
|---|---|---|---|
| `49d6a7e040e6a5ffd8848731c8baf69399c9fe85` | `main`, `origin/main` | `Update gitignore for environment secrets` | Untouched production baseline |
| `fb324c9981599fc2dff7ddd3fcd0d6ded1786589` | `backup-branch`, `origin/backup-branch` | `Migrate from Replit to Windows: Setup pnpm and fix initial local run errors` | Untouched Windows migration backup |
| `f48aebd47044f54871987f7ed84d59cc12a52750` | `origin/development` | `First final audit complete` | Prior audit checkpoint on remote `development` |
| `e48067ef8da73978660767fb49b4a22fda7334e4` | `development`, `feature/backend-db-foundation`, `origin/feature/backend-db-foundation` | `docs: checkpoint final audit and cleanup reports` | Pre-existing documentation checkpoint (`Audit/` + `Cleanup/`) on local `development` |
| `69741baac05e15da4d5ab69b523d44ead4ee0af8` | `feature/pre-development-cleanup` | `chore(cleanup): remove unused pages/not-found.tsx (C01)` | Deletes `artifacts/craftofy/src/pages/not-found.tsx` |
| `7194ccadaf532c89234fec724a8d9a2ac915a5d5` | `feature/pre-development-cleanup` | `chore(cleanup): remove unused mockup-sandbox and update lockfile (C02)` | Deletes `artifacts/mockup-sandbox/` (69 tracked files) and prunes `pnpm-lock.yaml` (`-340` lines) |
| `8ac0e653db22c99a405fe3dee595d201840a4b98` | `feature/pre-development-cleanup` | `chore(cleanup): remove backed-up legacy attached_assets` | Deletes `attached_assets/` (8 tracked files) after SHA-256 verification |

*(A subsequent commit on `feature/pre-development-cleanup` adds this `Cleanup/PRE_DEVELOPMENT_CLEANUP_EXECUTION_REPORT.md` file.)*

---

## 9. Git Branch Status

- **Active branch:** `feature/pre-development-cleanup` (branched from `development` at `e48067ef8da73978660767fb49b4a22fda7334e4`, pushed exclusively to `origin/feature/pre-development-cleanup`).
- **Untouched branches:** `main` (`49d6a7e0`), `backup-branch` (`fb324c99`), `development` (`e48067ef`), `origin/development` (`f48aebd4`), and `feature/backend-db-foundation` (`e48067ef`).
- No force-push performed; no merge into `development` or `main` performed.

---

## 10. Remaining Cleanup Candidates (Not Authorized in This Pass)

Per `Cleanup/CLEANUP_VERIFICATION_REPORT.md`, the following candidates remain intentionally retained for future phase/owner decisions:

1. **`C03`–`C05` (`@workspace/scripts` placeholder — `508 B`):** `scripts/src/hello.ts`, `scripts/package.json`, `scripts/tsconfig.json` (would require updating `pnpm-workspace.yaml`, root `package.json`, and `pnpm-lock.yaml` together).
2. **`C06`–`C07` (Unused React hooks — `4,745 B`):** `artifacts/craftofy/src/hooks/use-mobile.tsx` (`606 B`), `artifacts/craftofy/src/hooks/use-toast.ts` (`4,139 B`).
3. **`C08`–`C62` (`55` unused shadcn/ui `.tsx` primitives — `182,795 B`):** Retained along with `components.json` (`C80`) and `lib/utils.ts` (`C79`) pending Phase 6+ UI/modal decisions, plus any later `package.json` dependency pruning.
4. **`C71` (`replit.md` — `1,566 B`):** Unfilled Replit template retained per Task 5.
5. **`C81` (`artifacts/craftofy/public/opengraph.jpg` — `75,742 B`):** Static public image held pending owner review.
6. **`C82` (`scripts/post-merge.sh` — `76 B`):** Replit post-merge hook held pending hosting decision (still references `pnpm --filter db push` instead of `@workspace/db`).
7. **`C78` (`artifacts/craftofy/src/api/productApi.js` L25–30):** Unused helper exports (`getProductsByCategory`, `getProductData`, `getProductId`) deferred to backend catalog migration.
