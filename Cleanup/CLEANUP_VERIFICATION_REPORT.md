# CRAFTOFY — PRE-CLEANUP VERIFICATION AUDIT REPORT

**Project Root:** `E:\craftofy-development\craftofy`  
**Authoritative Prompt:** `Cleanup/CRAFTOfy-Cleanup-Audit-Prompt.md`  
**Governance Rules Followed:** `Audit/AUDIT_RULES.md`  
**Prior Audit References:** `Audit/AUDIT_PART_5_REPORT.md` (Section 15) & `Audit/REFERENCE_VS_CURRENT_TECHNOLOGY_DECISION.md` (Section 31)  
**Audit Date:** 2026-12-16  
**Visual Reference Status:** `PENDING REFERENCE FILE ACCESS` (`Audit/AUDIT_RULES.md` Sections 2 & 15)

> **Safety Notice:** During verification, **zero existing project files were deleted, renamed, moved, or modified**, **zero dependencies were installed or removed**, **zero build/typecheck/dev commands were executed**, and **zero Git state-changing commands were run**. This report file was created inside `Cleanup/` strictly upon explicit post-audit owner instruction.

---

## VERIFICATION METHODOLOGY & LABELS

Every finding in this report is backed by direct file reads, targeted PowerShell / regex searches across `artifacts/`, `lib/`, `scripts/`, and root config files, SHA-256 hash comparisons, `tar -tf` / `tar -tvf` inspection of `attached_assets/Craftofy-Order_1786946455102.zip`, and read-only `git status --short -u` / `git ls-files` checks.

- **Excluded from recursive scanning / totals (per Section 3 & `AUDIT_RULES.md` §4):** `node_modules/`, `.git/`, `dist/`, `build/`, `out/`, `coverage/`, `.cache/`, `.next/`, `.turbo/`, full `pnpm-lock.yaml` reading (targeted workspace importer lookup only), and third-party package internals.
- **Verification Labels (per Section 5D):**
  - `CODE-VERIFIED`: Directly verified by inspecting source imports, exports, routes, and TypeScript `include` patterns.
  - `CONFIG-VERIFIED`: Directly verified in `package.json`, `pnpm-workspace.yaml`, `tsconfig*.json`, `vite.config.ts`, `components.json`, `index.html`, `.replit`, `artifact.toml`, and `pnpm-lock.yaml` importer keys.
  - `INFERRED / NOT EXECUTED`: Logical build/runtime impact inferred from config/code; `pnpm.cmd dev`, `pnpm.cmd run typecheck`, and `pnpm.cmd run build` were **not** executed so no `.tsbuildinfo`, `dist/`, `src/.generated/`, or cache files would be modified.

---

## SECTION A — AUDIT SUMMARY

| Tier | Description | Candidate Count | Estimated Reclaimable Space |
|---|---|---:|---:|
| Tier 1 | Potentially safe after approval | 1 | 762 B (~0.76 KB) |
| Tier 2 | Requires companion/config changes | 61 | 397,431 B (~388.12 KiB / ~397.43 KB) |
| Tier 3 | Owner backup/decision | 9 | 207,803,555 B (~198.18 MiB / ~207.80 MB) |
| Tier 4 | Protected/insufficient evidence | 19 | 0 B |
| **Total (Tiers 1–3 Candidates)** | **All potentially reclaimable (conditional + backup)** | **71** *(+19 Tier 4 = 90)* | **208,201,748 B (~198.56 MiB / ~208.20 MB)** |

### Disk Space Calculation Breakdown (Section 8 — Zero Double-Counting)

- **Tier 1 Immediate Potential Space (`762 B`):**
  - `artifacts/craftofy/src/pages/not-found.tsx`: `762 B`
- **Tier 2 Conditional Space (`397,431 B`):**
  - `artifacts/mockup-sandbox/` (folder candidate `C02`, `69` non-`node_modules` files): `209,383 B` (`14` non-UI files = `29,541 B` + `55` UI `.tsx` files = `179,842 B`; nested files are **not** double-counted as separate candidates).
  - `scripts/` workspace placeholder (`C03` `scripts/src/hello.ts` `47 B` + `C04` `scripts/package.json` `295 B` + `C05` `scripts/tsconfig.json` `166 B`): `508 B` (`scripts/post-merge.sh` `76 B` is kept separate in Tier 4).
  - Unused React hooks (`C06` `artifacts/craftofy/src/hooks/use-mobile.tsx` `606 B` + `C07` `use-toast.ts` `4,139 B`): `4,745 B`.
  - Unused shadcn/ui primitives (`C08`–`C62`, `55` `.tsx` files in `artifacts/craftofy/src/components/ui/`): `182,795 B`.
- **Tier 3 Owner-Decision Space (`207,803,555 B`):**
  - `attached_assets/` (`C63`–`C70`, `8` individual files): `207,801,989 B`. *(Note: `C63` `Craftofy-Order_1786946455102.zip` (`181,095,585 B`) also embeds uncompressed copies of the `7` sibling files (`26,706,404 B`), counted once each on disk with zero double-counting.)*
  - `replit.md` (`C71`): `1,566 B`.
- **Tier 4 Reclaimable Space (`0 B`):**
  - Protected runtime, roadmap, audit, config, and insufficient-evidence files are never counted as reclaimable (`0 B`).
- **Size-Inspection Limitations:**
  - Local excluded `node_modules/` directories exist at root `node_modules/`, `artifacts/craftofy/node_modules/`, `artifacts/mockup-sandbox/node_modules/`, `artifacts/api-server/node_modules/`, and `scripts/node_modules/`. Their sizes are excluded per Section 3; deleting `artifacts/mockup-sandbox/` locally would also delete its local `node_modules/`.
  - `dist/` folders currently do not exist on disk in `artifacts/craftofy`, `artifacts/mockup-sandbox`, or `artifacts/api-server`.

---

## SECTION B — COMPLETE CANDIDATE INVENTORY

### Tier 1 — Potentially Safe to Delete After Owner Approval (`1` candidate, `762 B`)

| ID | Exact Path / Filename | Ext | Size | Tier | Active / Internal Imports | Config / Build Refs | Git Status | Command Impact (`dev` / `typecheck` / `build`) | Deletion Risk | Recommendation |
|---|---|---|---:|---|---|---|---|---|---|---|
| C01 | `artifacts/craftofy/src/pages/not-found.tsx` (`not-found.tsx`) | `.tsx` | 762 B | Tier 1 | **0 importers** across repo. Imports `@/components/ui/card` & `lucide-react`. Canonical 404 is `components/ui/NotFound.jsx` (`App.tsx:18,83`; `ProductDetails.jsx:5,118`). | None | Tracked, clean | `CODE-VERIFIED`: Removing it causes 0 impact on `dev`, `typecheck`, or `build`. | Very Low | Delete after owner approval |

---

### Tier 2 — Delete Only With Companion / Configuration Updates (`61` candidates, `397,431 B`)

#### Folder & Package Scaffolds + Companion Hooks (`C02`–`C07`, `214,636 B`)

| ID | Exact Path / Filename | Ext | Size | Tier | Active / Internal Imports | Config / Build Refs | Git Status | Command Impact (`dev` / `typecheck` / `build`) | Deletion Risk | Recommendation |
|---|---|---|---|---|---|---|---|---|---|---|
| C02 | `artifacts/mockup-sandbox/` (69 non-`node_modules` files: 14 root/src files = `29,541 B`; 55 `src/components/ui/*.tsx` = `179,842 B`) | folder | 209,383 B | Tier 2 | **0 imports** from `craftofy` or `api-server`. `src/.generated/mockup-components.ts` has empty `modules = {}`; `src/components/mockups/` does not exist. | `pnpm-workspace.yaml:38` (`artifacts/*`), `pnpm-lock.yaml:435`, root `package.json:8,10`, `.replit-artifact/artifact.toml` (`/__mockup`). | 69 tracked, clean | `CONFIG-VERIFIED`: `craftofy` `dev` unaffected; root `typecheck`/`build` skips removed workspace, **but** `pnpm install --frozen-lockfile` (`scripts/post-merge.sh:3`) breaks without updating `pnpm-lock.yaml`. | Low–Medium | Delete only after confirming `/__mockup` unused + regenerating `pnpm-lock.yaml` |
| C03 | `scripts/src/hello.ts` (`hello.ts`) | `.ts` | 47 B | Tier 2 | **0 imports** anywhere (`console.log("Hello from @workspace/scripts")`). | `scripts/package.json:7` (`"hello"`), `scripts/tsconfig.json:8` (`"include": ["src"]`). | Tracked, clean | `CODE-VERIFIED`: Deleting alone **breaks `pnpm.cmd run typecheck`** (`TS18003: No inputs were found` in `scripts/tsconfig.json`). | Low–Medium | Delete only with `C04`–`C05` and workspace cleanup |
| C04 | `scripts/package.json` (`package.json`) | `.json` | 295 B | Tier 2 | Workspace manifest for `@workspace/scripts`. | `pnpm-workspace.yaml:41` (`- scripts`), `pnpm-lock.yaml:661`, root `package.json:10`. | Tracked, clean | `CONFIG-VERIFIED`: Deleting without updating `pnpm-lock.yaml` breaks `--frozen-lockfile`. | Medium | Remove only when retiring `@workspace/scripts` cleanly |
| C05 | `scripts/tsconfig.json` (`tsconfig.json`) | `.json` | 166 B | Tier 2 | TypeScript config for `scripts/src`. | Executed by `scripts/package.json:8` via root `package.json:10`. | Tracked, clean | `CONFIG-VERIFIED`: Deleting while `C04` exists breaks `pnpm.cmd run typecheck`. | Medium | Remove only alongside `C03`–`C04` |
| C06 | `artifacts/craftofy/src/hooks/use-mobile.tsx` (`use-mobile.tsx`) | `.tsx` | 606 B | Tier 2 | **0 active page imports**. Imported solely by unused `components/ui/sidebar.tsx:22`. | `artifacts/craftofy/components.json:18` (`"hooks": "@/hooks"`). | Tracked, clean | `CODE-VERIFIED`: Deleting without `sidebar.tsx` (`C49`) breaks `typecheck` (`include: ["src/**/*"]`). | Medium | Remove only with `C49` & `components.json` update |
| C07 | `artifacts/craftofy/src/hooks/use-toast.ts` (`use-toast.ts`) | `.ts` | 4,139 B | Tier 2 | **0 active page imports**. Imported solely by `components/ui/toaster.tsx:9`; imports `@/components/ui/toast`. | `artifacts/craftofy/components.json:18` (`"hooks": "@/hooks"`). | Tracked, clean | `CODE-VERIFIED`: Deleting without `toaster.tsx` (`C59`) breaks `typecheck`. | Medium | Remove only with `C58`, `C59` & `components.json` update |

#### Suspected Unused `.tsx` UI Components in `artifacts/craftofy/src/components/ui/` (`C08`–`C62`, `55` files, `182,795 B`)

Verified facts for **all 55 `.tsx` files** (`C08`–`C62`):
- **Active runtime imports:** **0** (`App.tsx`, `main.tsx`, and all `.jsx` pages/components import only `Loading.jsx` and `NotFound.jsx` from `components/ui/`).
- **UI configuration dependency:** Configured by `artifacts/craftofy/components.json` (`"ui": "@/components/ui"`, `"utils": "@/lib/utils"`, `"hooks": "@/hooks"`).
- **Comparison with `artifacts/mockup-sandbox/src/components/ui/*.tsx`:** Every filename matches 1-to-1, and all 55 differ in SHA-256 and normalized line-ending comparison (e.g., Prettier formatting, `@replit` comments, style edits in `craftofy`).
- **Git status:** All 55 files are **Git-tracked and clean**.
- **Command impact:** Deleting any file with internal importers (`importers != []`) alone **fails `pnpm.cmd run typecheck`** (`tsc -p tsconfig.json --noEmit` over `src/**/*`). Deleting all 55 requires coordinated cleanup of `pages/not-found.tsx` (`C01`), `hooks/use-mobile.tsx` (`C06`), `hooks/use-toast.ts` (`C07`), and `components.json` (`C80`), plus owner confirmation that upcoming UI/hotspot modals will not adopt shadcn/ui.

| ID | Exact Path / Filename | Ext | Size | Tier | Internal Importers (Inside `craftofy/src`) | Own Local / Package Deps | Deletion Risk | Recommendation |
|---|---|---|---:|---|---|---|---|---|
| C08 | `artifacts/craftofy/src/components/ui/accordion.tsx` (`accordion.tsx`) | `.tsx` | 2,067 B | Tier 2 | None (0) | `@/lib/utils`, `@radix-ui/react-accordion`, `lucide-react`, `react` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C09 | `artifacts/craftofy/src/components/ui/alert.tsx` (`alert.tsx`) | `.tsx` | 1,667 B | Tier 2 | None (0) | `@/lib/utils`, `class-variance-authority`, `react` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C10 | `artifacts/craftofy/src/components/ui/alert-dialog.tsx` (`alert-dialog.tsx`) | `.tsx` | 4,585 B | Tier 2 | None (0) | `@/components/ui/button`, `@/lib/utils`, `@radix-ui/react-alert-dialog`, `react` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C11 | `artifacts/craftofy/src/components/ui/aspect-ratio.tsx` (`aspect-ratio.tsx`) | `.tsx` | 148 B | Tier 2 | None (0) | `@radix-ui/react-aspect-ratio` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C12 | `artifacts/craftofy/src/components/ui/avatar.tsx` (`avatar.tsx`) | `.tsx` | 1,480 B | Tier 2 | None (0) | `@/lib/utils`, `@radix-ui/react-avatar`, `react` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C13 | `artifacts/craftofy/src/components/ui/badge.tsx` (`badge.tsx`) | `.tsx` | 1,570 B | Tier 2 | None (0) | `@/lib/utils`, `class-variance-authority`, `react` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C14 | `artifacts/craftofy/src/components/ui/breadcrumb.tsx` (`breadcrumb.tsx`) | `.tsx` | 2,849 B | Tier 2 | None (0) | `@/lib/utils`, `@radix-ui/react-slot`, `lucide-react`, `react` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C15 | `artifacts/craftofy/src/components/ui/button.tsx` (`button.tsx`) | `.tsx` | 2,434 B | Tier 2 | `alert-dialog.tsx`, `calendar.tsx`, `carousel.tsx`, `input-group.tsx`, `pagination.tsx`, `sidebar.tsx` | `@/lib/utils`, `@radix-ui/react-slot`, `class-variance-authority`, `react` | Medium (`typecheck` breaks if deleted alone) | Delete only alongside all 6 importing UI `.tsx` files |
| C16 | `artifacts/craftofy/src/components/ui/button-group.tsx` (`button-group.tsx`) | `.tsx` | 2,304 B | Tier 2 | None (0) | `@/components/ui/separator`, `@/lib/utils`, `@radix-ui/react-slot`, `class-variance-authority` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C17 | `artifacts/craftofy/src/components/ui/calendar.tsx` (`calendar.tsx`) | `.tsx` | 7,819 B | Tier 2 | None (0) | `@/components/ui/button`, `@/lib/utils`, `lucide-react`, `react`, `react-day-picker` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C18 | `artifacts/craftofy/src/components/ui/card.tsx` (`card.tsx`) | `.tsx` | 1,938 B | Tier 2 | `pages/not-found.tsx` (`C01`) | `@/lib/utils`, `react` | Medium (`typecheck` breaks if `C01` remains) | Delete only after/with `C01` (`pages/not-found.tsx`) |
| C19 | `artifacts/craftofy/src/components/ui/carousel.tsx` (`carousel.tsx`) | `.tsx` | 6,547 B | Tier 2 | None (0) | `@/components/ui/button`, `@/lib/utils`, `embla-carousel-react`, `lucide-react`, `react` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C20 | `artifacts/craftofy/src/components/ui/chart.tsx` (`chart.tsx`) | `.tsx` | 11,212 B | Tier 2 | None (0) | `@/lib/utils`, `react`, `recharts` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C21 | `artifacts/craftofy/src/components/ui/checkbox.tsx` (`checkbox.tsx`) | `.tsx` | 1,065 B | Tier 2 | None (0) | `@/lib/utils`, `@radix-ui/react-checkbox`, `lucide-react`, `react` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C22 | `artifacts/craftofy/src/components/ui/collapsible.tsx` (`collapsible.tsx`) | `.tsx` | 346 B | Tier 2 | None (0) | `@radix-ui/react-collapsible` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C23 | `artifacts/craftofy/src/components/ui/command.tsx` (`command.tsx`) | `.tsx` | 5,070 B | Tier 2 | None (0) | `@/components/ui/dialog`, `@/lib/utils`, `@radix-ui/react-dialog`, `cmdk`, `lucide-react`, `react` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C24 | `artifacts/craftofy/src/components/ui/context-menu.tsx` (`context-menu.tsx`) | `.tsx` | 7,643 B | Tier 2 | None (0) | `@/lib/utils`, `@radix-ui/react-context-menu`, `lucide-react`, `react` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C25 | `artifacts/craftofy/src/components/ui/dialog.tsx` (`dialog.tsx`) | `.tsx` | 4,008 B | Tier 2 | `command.tsx` | `@/lib/utils`, `@radix-ui/react-dialog`, `lucide-react`, `react` | Medium (`typecheck` breaks if deleted alone) | Delete only alongside `command.tsx` (`C23`) |
| C26 | `artifacts/craftofy/src/components/ui/drawer.tsx` (`drawer.tsx`) | `.tsx` | 3,144 B | Tier 2 | None (0) | `@/lib/utils`, `react`, `vaul` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C27 | `artifacts/craftofy/src/components/ui/dropdown-menu.tsx` (`dropdown-menu.tsx`) | `.tsx` | 7,846 B | Tier 2 | None (0) | `@/lib/utils`, `@radix-ui/react-dropdown-menu`, `lucide-react`, `react` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C28 | `artifacts/craftofy/src/components/ui/empty.tsx` (`empty.tsx`) | `.tsx` | 2,513 B | Tier 2 | None (0) | `@/lib/utils`, `class-variance-authority` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C29 | `artifacts/craftofy/src/components/ui/field.tsx` (`field.tsx`) | `.tsx` | 6,322 B | Tier 2 | None (0) | `@/components/ui/label`, `@/components/ui/separator`, `@/lib/utils`, `class-variance-authority`, `react` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C30 | `artifacts/craftofy/src/components/ui/form.tsx` (`form.tsx`) | `.tsx` | 4,410 B | Tier 2 | None (0) | `@/components/ui/label`, `@/lib/utils`, `@radix-ui/react-label`, `@radix-ui/react-slot`, `react`, `react-hook-form` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C31 | `artifacts/craftofy/src/components/ui/hover-card.tsx` (`hover-card.tsx`) | `.tsx` | 1,271 B | Tier 2 | None (0) | `@/lib/utils`, `@radix-ui/react-hover-card`, `react` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C32 | `artifacts/craftofy/src/components/ui/input.tsx` (`input.tsx`) | `.tsx` | 796 B | Tier 2 | `input-group.tsx`, `sidebar.tsx` | `@/lib/utils`, `react` | Medium (`typecheck` breaks if deleted alone) | Delete only alongside `input-group.tsx` & `sidebar.tsx` |
| C33 | `artifacts/craftofy/src/components/ui/input-group.tsx` (`input-group.tsx`) | `.tsx` | 5,160 B | Tier 2 | None (0) | `@/components/ui/{button,input,textarea}`, `@/lib/utils`, `class-variance-authority`, `react` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C34 | `artifacts/craftofy/src/components/ui/input-otp.tsx` (`input-otp.tsx`) | `.tsx` | 2,228 B | Tier 2 | None (0) | `@/lib/utils`, `input-otp`, `lucide-react`, `react` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C35 | `artifacts/craftofy/src/components/ui/item.tsx` (`item.tsx`) | `.tsx` | 4,711 B | Tier 2 | None (0) | `@/components/ui/separator`, `@/lib/utils`, `@radix-ui/react-slot`, `class-variance-authority`, `react` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C36 | `artifacts/craftofy/src/components/ui/kbd.tsx` (`kbd.tsx`) | `.tsx` | 895 B | Tier 2 | None (0) | `@/lib/utils` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C37 | `artifacts/craftofy/src/components/ui/label.tsx` (`label.tsx`) | `.tsx` | 758 B | Tier 2 | `field.tsx`, `form.tsx` | `@/lib/utils`, `@radix-ui/react-label`, `class-variance-authority`, `react` | Medium (`typecheck` breaks if deleted alone) | Delete only alongside `field.tsx` & `form.tsx` |
| C38 | `artifacts/craftofy/src/components/ui/menubar.tsx` (`menubar.tsx`) | `.tsx` | 8,908 B | Tier 2 | None (0) | `@/lib/utils`, `@radix-ui/react-menubar`, `lucide-react`, `react` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C39 | `artifacts/craftofy/src/components/ui/navigation-menu.tsx` (`navigation-menu.tsx`) | `.tsx` | 5,277 B | Tier 2 | None (0) | `@/lib/utils`, `@radix-ui/react-navigation-menu`, `class-variance-authority`, `lucide-react`, `react` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C40 | `artifacts/craftofy/src/components/ui/pagination.tsx` (`pagination.tsx`) | `.tsx` | 2,888 B | Tier 2 | None (0) | `@/components/ui/button`, `@/lib/utils`, `lucide-react`, `react` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C41 | `artifacts/craftofy/src/components/ui/popover.tsx` (`popover.tsx`) | `.tsx` | 1,381 B | Tier 2 | None (0) | `@/lib/utils`, `@radix-ui/react-popover`, `react` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C42 | `artifacts/craftofy/src/components/ui/progress.tsx` (`progress.tsx`) | `.tsx` | 826 B | Tier 2 | None (0) | `@/lib/utils`, `@radix-ui/react-progress`, `react` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C43 | `artifacts/craftofy/src/components/ui/radio-group.tsx` (`radio-group.tsx`) | `.tsx` | 1,462 B | Tier 2 | None (0) | `@/lib/utils`, `@radix-ui/react-radio-group`, `lucide-react`, `react` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C44 | `artifacts/craftofy/src/components/ui/resizable.tsx` (`resizable.tsx`) | `.tsx` | 1,777 B | Tier 2 | None (0) | `@/lib/utils`, `lucide-react`, `react-resizable-panels` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C45 | `artifacts/craftofy/src/components/ui/scroll-area.tsx` (`scroll-area.tsx`) | `.tsx` | 1,695 B | Tier 2 | None (0) | `@/lib/utils`, `@radix-ui/react-scroll-area`, `react` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C46 | `artifacts/craftofy/src/components/ui/select.tsx` (`select.tsx`) | `.tsx` | 5,931 B | Tier 2 | None (0) | `@/lib/utils`, `@radix-ui/react-select`, `lucide-react`, `react` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C47 | `artifacts/craftofy/src/components/ui/separator.tsx` (`separator.tsx`) | `.tsx` | 792 B | Tier 2 | `button-group.tsx`, `field.tsx`, `item.tsx`, `sidebar.tsx` | `@/lib/utils`, `@radix-ui/react-separator`, `react` | Medium (`typecheck` breaks if deleted alone) | Delete only alongside all 4 importing UI `.tsx` files |
| C48 | `artifacts/craftofy/src/components/ui/sheet.tsx` (`sheet.tsx`) | `.tsx` | 4,446 B | Tier 2 | `sidebar.tsx` | `@/lib/utils`, `@radix-ui/react-dialog`, `class-variance-authority`, `lucide-react`, `react` | Medium (`typecheck` breaks if deleted alone) | Delete only alongside `sidebar.tsx` (`C49`) |
| C49 | `artifacts/craftofy/src/components/ui/sidebar.tsx` (`sidebar.tsx`) | `.tsx` | 22,695 B | Tier 2 | None (0) | `@/components/ui/{button,input,separator,sheet,skeleton,tooltip}`, `@/hooks/use-mobile`, `@/lib/utils`, `@radix-ui/react-slot`, `class-variance-authority`, `lucide-react`, `react` | Low–Medium (orphans `use-mobile.tsx`) | Delete only alongside `C06` (`use-mobile.tsx`) & shadcn set |
| C50 | `artifacts/craftofy/src/components/ui/skeleton.tsx` (`skeleton.tsx`) | `.tsx` | 284 B | Tier 2 | `sidebar.tsx` | `@/lib/utils` | Medium (`typecheck` breaks if deleted alone) | Delete only alongside `sidebar.tsx` (`C49`) |
| C51 | `artifacts/craftofy/src/components/ui/slider.tsx` (`slider.tsx`) | `.tsx` | 1,068 B | Tier 2 | None (0) | `@/lib/utils`, `@radix-ui/react-slider`, `react` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C52 | `artifacts/craftofy/src/components/ui/sonner.tsx` (`sonner.tsx`) | `.tsx` | 933 B | Tier 2 | None (0) | `next-themes`, `sonner` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C53 | `artifacts/craftofy/src/components/ui/spinner.tsx` (`spinner.tsx`) | `.tsx` | 349 B | Tier 2 | None (0) | `@/lib/utils`, `lucide-react` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C54 | `artifacts/craftofy/src/components/ui/switch.tsx` (`switch.tsx`) | `.tsx` | 1,181 B | Tier 2 | None (0) | `@/lib/utils`, `@radix-ui/react-switch`, `react` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C55 | `artifacts/craftofy/src/components/ui/table.tsx` (`table.tsx`) | `.tsx` | 3,000 B | Tier 2 | None (0) | `@/lib/utils`, `react` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C56 | `artifacts/craftofy/src/components/ui/tabs.tsx` (`tabs.tsx`) | `.tsx` | 1,942 B | Tier 2 | None (0) | `@/lib/utils`, `@radix-ui/react-tabs`, `react` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C57 | `artifacts/craftofy/src/components/ui/textarea.tsx` (`textarea.tsx`) | `.tsx` | 676 B | Tier 2 | `input-group.tsx` | `@/lib/utils`, `react` | Medium (`typecheck` breaks if deleted alone) | Delete only alongside `input-group.tsx` (`C33`) |
| C58 | `artifacts/craftofy/src/components/ui/toast.tsx` (`toast.tsx`) | `.tsx` | 4,997 B | Tier 2 | `toaster.tsx`, `hooks/use-toast.ts` (`C07`) | `@/lib/utils`, `@radix-ui/react-toast`, `class-variance-authority`, `lucide-react`, `react` | Medium (`typecheck` breaks if deleted alone) | Delete only alongside `toaster.tsx` (`C59`) & `C07` |
| C59 | `artifacts/craftofy/src/components/ui/toaster.tsx` (`toaster.tsx`) | `.tsx` | 810 B | Tier 2 | None (0) | `@/components/ui/toast`, `@/hooks/use-toast` | Low–Medium (orphans `use-toast.ts`) | Delete only alongside `C58` & `C07` (`use-toast.ts`) |
| C60 | `artifacts/craftofy/src/components/ui/toggle.tsx` (`toggle.tsx`) | `.tsx` | 1,536 B | Tier 2 | `toggle-group.tsx` | `@/lib/utils`, `@radix-ui/react-toggle`, `class-variance-authority`, `react` | Medium (`typecheck` breaks if deleted alone) | Delete only alongside `toggle-group.tsx` (`C61`) |
| C61 | `artifacts/craftofy/src/components/ui/toggle-group.tsx` (`toggle-group.tsx`) | `.tsx` | 1,827 B | Tier 2 | None (0) | `@/components/ui/toggle`, `@/lib/utils`, `@radix-ui/react-toggle-group`, `class-variance-authority`, `react` | Low | Prune only in coordinated shadcn cleanup after UI roadmap confirm |
| C62 | `artifacts/craftofy/src/components/ui/tooltip.tsx` (`tooltip.tsx`) | `.tsx` | 1,308 B | Tier 2 | `sidebar.tsx` | `@/lib/utils`, `@radix-ui/react-tooltip`, `react` | Medium (`typecheck` breaks if deleted alone) | Delete only alongside `sidebar.tsx` (`C49`) |

---

### Tier 3 — Owner Backup / Decision Required (`9` candidates, `207,803,555 B`)

| ID | Exact Path / Filename | Ext | Size | Tier | Active Imports / Config Refs | Git Status | Historical / Business Value | Deletion Risk | Recommendation |
|---|---|---|---:|---|---|---|---|---|---|
| C63 | `attached_assets/Craftofy-Order_1786946455102.zip` (`Craftofy-Order_1786946455102.zip`) | `.zip` | 181,095,585 B | Tier 3 | **0 imports**; `vite.config.ts:52` `@assets` alias targets parent dir only. | Tracked, clean | Full legacy Replit project snapshot (`38,115` entries; contains `.git/`, `.Trash-1000/`, `.agents/`, `.local/`, copies of `C64`–`C70`, `0` `.glb`/`.gltf` files). | High if unbacked | Archive externally, verify `.git`/`.Trash-1000` history unneeded, then remove upon owner approval |
| C64 | `attached_assets/eror__1781324889245.mp4` (`eror__1781324889245.mp4`) | `.mp4` | 18,576,827 B | Tier 3 | **0 imports**; exact size match inside `C63` zip (`Craftofy-Order/attached_assets/`). | Tracked, clean | Historical error/reference screen recording. | Medium | Back up externally before any removal |
| C65 | `attached_assets/empty_room1_1781372414328.jpg` (`empty_room1_1781372414328.jpg`) | `.jpg` | 2,293,168 B | Tier 3 | **0 imports**; exact size match inside `C63` zip. | Tracked, clean | Sample test room photograph. | Low–Medium | Back up externally before any removal |
| C66 | `attached_assets/ChatGPT_Image_Jun_13,_2026,_11_09_42_PM_1781372469714.png` (`ChatGPT_Image_Jun_13,_2026,_11_09_42_PM_1781372469714.png`) | `.png` | 1,884,433 B | Tier 3 | **0 imports**; exact size match inside `C63` zip. | Tracked, clean | Historical AI design concept image. | Low–Medium | Back up externally before any removal |
| C67 | `attached_assets/ChatGPT_Image_Jun_13,_2026,_11_41_46_PM_1781376169938.png` (`ChatGPT_Image_Jun_13,_2026,_11_41_46_PM_1781376169938.png`) | `.png` | 1,972,052 B | Tier 3 | **0 imports**; exact size match inside `C63` zip. | Tracked, clean | Historical AI design concept image. | Low–Medium | Back up externally before any removal |
| C68 | `attached_assets/ChatGPT_Image_Jun_14,_2026,_12_15_26_AM_1781376780361.png` (`ChatGPT_Image_Jun_14,_2026,_12_15_26_AM_1781376780361.png`) | `.png` | 1,972,614 B | Tier 3 | **0 imports**; exact size match inside `C63` zip. | Tracked, clean | Historical AI design concept image. | Low–Medium | Back up externally before any removal |
| C69 | `attached_assets/Pasted-Update-the-existing-CustomOrder-jsx-file-IMPORTANT-Do-N_1781323186010.txt` (`Pasted-Update-the-existing-CustomOrder-jsx-file-IMPORTANT-Do-N_1781323186010.txt`) | `.txt` | 4,057 B | Tier 3 | **0 imports**; exact size match inside `C63` zip. | Tracked, clean | Original prompt spec defining the 7-step AI Scanner flow (`CustomOrder.jsx`). | Low | Back up externally before any removal |
| C70 | `attached_assets/Pasted-You-are-an-expert-Full-Stack-Developer-and-UI-UX-Archit_1781358508976.txt` (`Pasted-You-are-an-expert-Full-Stack-Developer-and-UI-UX-Archit_1781358508976.txt`) | `.txt` | 3,253 B | Tier 3 | **0 imports**; exact size match inside `C63` zip. | Tracked, clean | Historical architectural prompt for inside-room 360° perspective & AI pipeline. | Low | Back up externally before any removal |
| C71 | `replit.md` (`replit.md`) | `.md` | 1,566 B | Tier 3 | **0 imports/config refs**. | Tracked, clean | Unfilled Replit template (`# [Project name]`). | Low | Owner decision: remove or populate if using Replit Agent |

---

### Tier 4 — Do Not Delete / Protected / Insufficient Evidence (`19` entries, `0 B` Reclaimable)

| ID | Exact Path / Filename | Reclaimable (On-Disk Ref) | Tier | Key Evidence & Protection Rule | Deletion Risk | Recommendation |
|---|---|---:|---|---|---|---|
| C72 | `artifacts/craftofy/src/components/ui/Loading.jsx` (`Loading.jsx`) | 0 B (852 B) | Tier 4 | **Protected §4A.** Actively imported by `FeaturedProducts.jsx:5`, `ProductListPage.jsx:5`, `ProductDetails.jsx:4`. | Critical | Keep |
| C73 | `artifacts/craftofy/src/components/ui/NotFound.jsx` (`NotFound.jsx`) | 0 B (631 B) | Tier 4 | **Protected §4A.** Actively imported by `App.tsx:18,83` and `ProductDetails.jsx:5,118`. | Critical | Keep |
| C74 | `artifacts/craftofy/src/components/error-boundary.tsx` (`error-boundary.tsx`) | 0 B (2,841 B) | Tier 4 | **Protected §4A.** Currently `0` imports; ready-made `ErrorBoundary` component. | High | Keep & reconnect in `main.tsx` / `<Canvas>` wrappers |
| C75 | `artifacts/craftofy/src/pages/customorder/CustomOrder.jsx` (`CustomOrder.jsx`) | 0 B (45,574 B) | Tier 4 | **Protected §4E.** Active `/custom-order` route (`App.tsx:15,80`); shares procedural `AutoRotate`/`PreviewMesh` pattern with `ProductDetails.jsx`. | Critical | Keep (refactor shared 3D helpers later) |
| C76 | `artifacts/craftofy/src/pages/products/ProductDetails.jsx` (`ProductDetails.jsx`) | 0 B (16,143 B) | Tier 4 | **Protected §4E.** Active `/product/:id` route (`App.tsx:10,75`); shares `AutoRotate`/`ProductMesh3D` pattern with `CustomOrder.jsx`. | Critical | Keep (refactor shared 3D helpers later) |
| C77 | `artifacts/craftofy/src/pages/customorder/components/Visualization360.jsx` (`Visualization360.jsx`) | 0 B (60,906 B) | Tier 4 | **Protected §4E.** Active `viz` step inside `CustomOrder.jsx:12,612`. | Critical | Keep |
| C78 | `artifacts/craftofy/src/api/productApi.js` (`productApi.js`) | 0 B (1,071 B) | Tier 4 | Active file imported by `Cart.jsx:4`, `FeaturedProducts.jsx:3`, `ProductDetails.jsx:3`, `ProductListPage.jsx:3`. Only `L25-30` exports (`getProductsByCategory`, `getProductData`, `getProductId`) have 0 callers. | Critical | Keep file; prune unused exports only during API migration |
| C79 | `artifacts/craftofy/src/lib/utils.ts` (`utils.ts`) | 0 B (177 B) | Tier 4 | **Protected §4F.** Shared `cn()` utility imported by 52 `.tsx` UI files and referenced in `components.json:15`. | High | Keep |
| C80 | `artifacts/craftofy/components.json` (`components.json`) | 0 B (453 B) | Tier 4 | **Protected §4F/§5E.** Active shadcn/ui alias and Tailwind CSS configuration. | Medium | Keep unless full shadcn/ui system is retired |
| C81 | `artifacts/craftofy/public/opengraph.jpg` (`opengraph.jpg`, `1280x720`) | 0 B (75,742 B) | Tier 4 | `INSUFFICIENT EVIDENCE — HOLD / DO NOT DELETE`. Statically served at `/opengraph.jpg`; `0` code refs in `index.html`/`src/`, visual image uninspected. | Unknown | Hold / preserve |
| C82 | `scripts/post-merge.sh` (`post-merge.sh`) | 0 B (76 B) | Tier 4 | `INSUFFICIENT EVIDENCE — HOLD / DO NOT DELETE`. Referenced in `.replit:19` (`[postMerge]`). Note `L4` (`pnpm --filter db push`) should be `@workspace/db`. | Medium | Hold pending Replit hosting decision |
| C83 | `artifacts/api-server/` (11 non-excluded files) | 0 B (7,808 B) | Tier 4 | **Protected §4B.** Express 5 backend scaffold (`src/app.ts`, `src/routes/health.ts`, `build.mjs`, etc.; includes two 0-byte `.gitkeep` files). | Critical | Keep |
| C84 | `lib/db/` (5 non-excluded files) | 0 B (2,419 B) | Tier 4 | **Protected §4B.** Drizzle ORM PostgreSQL scaffold (`drizzle.config.ts`, `src/index.ts`, `src/schema/index.ts`, etc.). | Critical | Keep |
| C85 | `lib/api-spec/` (3 files) | 0 B (2,927 B) | Tier 4 | **Protected §4B.** OpenAPI 3.1 spec + Orval codegen config. | Critical | Keep |
| C86 | `lib/api-zod/` (6 non-excluded files) | 0 B (1,173 B) | Tier 4 | **Protected §4B.** Generated Zod validation schemas imported by `api-server/src/routes/health.ts`. | Critical | Keep |
| C87 | `lib/api-client-react/` (6 non-excluded files) | 0 B (15,322 B) | Tier 4 | **Protected §4B.** Generated React Query hooks & `custom-fetch.ts`; referenced by `artifacts/craftofy/tsconfig.json:21` & `package.json:51`. | Critical | Keep |
| C88 | `Audit/` (8 files) | 0 B (431,148 B) | Tier 4 | **Protected §4C.** Audit documentation (`AUDIT_PART_1..5_REPORT.md`, `AUDIT_RULES.md`, `REFERENCE_TARGET.md`, `REFERENCE_VS_CURRENT_TECHNOLOGY_DECISION.md`). Git: `M Audit/REFERENCE_TARGET.md`, `?? Audit/REFERENCE_VS_CURRENT_TECHNOLOGY_DECISION.md`. | Critical | Keep |
| C89 | `Cleanup/CRAFTOfy-Cleanup-Audit-Prompt.md` | 0 B (16,397 B) | Tier 4 | **Git safety hold (§5F).** Untracked (`??`) owner-created prompt file governing this audit. | High | Keep |
| C90 | Root/Workspace Configs & Protected Dependencies (`package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `tsconfig*.json`, `vite.config.ts`, `index.html`, `.replit*`, `.gitignore`, `.gitattributes`, `.npmrc`, `artifacts/craftofy/package.json`) | 0 B (N/A) | Tier 4 | **Protected §4D & §4F.** Dependency pruning is out of scope; workspace/Vite/TS/Replit configs are required. | Critical | Keep |

---

## SECTION C — TIER 1 DETAILS

### C01 — `artifacts/craftofy/src/pages/not-found.tsx` (`762 B`, `.tsx`)

- **Why removable:** Starter template 404 component displaying `"404 Page Not Found / Did you forget to add the page to the router?"`. CraftoFy's canonical active 404 component is `artifacts/craftofy/src/components/ui/NotFound.jsx` (`C73`).
- **Search & configuration evidence (`CODE-VERIFIED` / `CONFIG-VERIFIED`):**
  - Targeted searches across `artifacts/`, `lib/`, `scripts/`, and root config files returned **0** static, relative, dynamic (`import()`), `require()`, `import.meta.glob`, route, or configuration references to `pages/not-found.tsx` or `not-found`.
  - Active 404 routing uses `NotFound.jsx` at `artifacts/craftofy/src/App.tsx:18,83` (`<Route path="*" element={<NotFound />} />`) and `artifacts/craftofy/src/pages/products/ProductDetails.jsx:5,118`.
- **Companion & command impact:** Imports only `Card, CardContent` from `@/components/ui/card` and `AlertCircle` from `lucide-react`. Deleting `not-found.tsx` removes it cleanly from `artifacts/craftofy/tsconfig.json` `"include": ["src/**/*"]` without breaking `pnpm.cmd dev`, `pnpm.cmd run typecheck`, or `pnpm.cmd run build`.
- **Git status:** Already tracked, clean working tree.

---

## SECTION D — TIER 2 COMPANION CHANGES

1. **`C02` — `artifacts/mockup-sandbox/` (`69` non-`node_modules` files, `209,383 B`):**
   - **Exact non-UI files (`14` files, `29,541 B`):**
     - `artifacts/mockup-sandbox/.replit-artifact/artifact.toml` (`344 B`)
     - `artifacts/mockup-sandbox/components.json` (`447 B`)
     - `artifacts/mockup-sandbox/index.html` (`4,356 B`)
     - `artifacts/mockup-sandbox/mockupPreviewPlugin.ts` (`4,819 B`)
     - `artifacts/mockup-sandbox/package.json` (`2,586 B`)
     - `artifacts/mockup-sandbox/tsconfig.json` (`531 B`)
     - `artifacts/mockup-sandbox/vite.config.ts` (`1,663 B`)
     - `artifacts/mockup-sandbox/src/.generated/mockup-components.ts` (`176 B`, empty `modules = {}`)
     - `artifacts/mockup-sandbox/src/App.tsx` (`3,800 B`)
     - `artifacts/mockup-sandbox/src/hooks/use-mobile.tsx` (`584 B`)
     - `artifacts/mockup-sandbox/src/hooks/use-toast.ts` (`3,956 B`)
     - `artifacts/mockup-sandbox/src/index.css` (`5,945 B`)
     - `artifacts/mockup-sandbox/src/lib/utils.ts` (`172 B`)
     - `artifacts/mockup-sandbox/src/main.tsx` (`162 B`)
   - **Exact UI files (`55` files, `179,842 B`):** `artifacts/mockup-sandbox/src/components/ui/*.tsx` (same 55 component filenames as `C08`–`C62`, no `Loading.jsx` or `NotFound.jsx`).
   - **Required companion changes before deletion:**
     1. Owner confirmation that Replit Canvas (`/__mockup` preview defined in `.replit-artifact/artifact.toml`) is not used.
     2. Regenerate `pnpm-lock.yaml` (line `435` registers `artifacts/mockup-sandbox:`) so `pnpm install --frozen-lockfile` in `scripts/post-merge.sh:3` continues passing.
     3. Delete local `artifacts/mockup-sandbox/node_modules/` if present on disk.

2. **`C03`–`C05` — `@workspace/scripts` placeholder (`scripts/src/hello.ts`, `scripts/package.json`, `scripts/tsconfig.json`, `508 B`):**
   - **Required companion changes:**
     1. Do **not** delete `scripts/src/hello.ts` alone while `scripts/tsconfig.json` (`"include": ["src"]`) and `scripts/package.json` (`"hello": "tsx ./src/hello.ts"`) remain, or `pnpm.cmd run typecheck` fails with `TS18003`.
     2. If retiring `@workspace/scripts`, also remove `- scripts` from `pnpm-workspace.yaml:41`, remove `--filter "./scripts"` from root `package.json:10`, and regenerate `pnpm-lock.yaml` (`L661`). Keep `scripts/post-merge.sh` (`C82`) unless `.replit:19` is also updated.

3. **`C06`–`C62` — `artifacts/craftofy/src/components/ui/*.tsx` (`55` files, `182,795 B`) + `hooks/use-mobile.tsx` (`606 B`) + `hooks/use-toast.ts` (`4,139 B`):**
   - **Required companion changes:**
     1. Confirm with owner (after visual reference comparison) that upcoming UI/hotspot modals will not adopt shadcn/ui primitives.
     2. Delete internally referenced UI files (`button.tsx`, `card.tsx`, `dialog.tsx`, `input.tsx`, `label.tsx`, `separator.tsx`, `sheet.tsx`, `skeleton.tsx`, `textarea.tsx`, `toast.tsx`, `toggle.tsx`, `tooltip.tsx`) **together** with their importers (`alert-dialog.tsx`, `button-group.tsx`, `calendar.tsx`, `carousel.tsx`, `command.tsx`, `field.tsx`, `form.tsx`, `input-group.tsx`, `item.tsx`, `pagination.tsx`, `sidebar.tsx`, `toaster.tsx`, `toggle-group.tsx`, `hooks/use-toast.ts`, `pages/not-found.tsx`) so `tsc -p tsconfig.json --noEmit` (`include: ["src/**/*"]`) does not break.
     3. Delete `hooks/use-mobile.tsx` (`C06`) and `hooks/use-toast.ts` (`C07`) alongside `sidebar.tsx` (`C49`) and `toaster.tsx` (`C59`) so they are not orphaned.
     4. Update or remove `artifacts/craftofy/components.json` (`C80`) and evaluate `artifacts/craftofy/src/lib/utils.ts` (`C79`) if all 55 `.tsx` UI primitives are removed. (Pruning unused `@radix-ui/*` packages in `artifacts/craftofy/package.json` belongs to a separate dependency-cleanup task.)

---

## SECTION E — TIER 3 BACKUP DECISIONS

All `8` files in `attached_assets/` (`207,801,989 B`) and `replit.md` (`1,566 B`) are Git-tracked with clean working-tree state and **0** runtime imports:

1. `attached_assets/Craftofy-Order_1786946455102.zip` (`181,095,585 B`) — Legacy Replit project zip (`38,115` entries; contains `.git/`, `.Trash-1000/`, `.agents/`, `.local/`, copies of all 7 sibling `attached_assets/` files, `0` `.glb`/`.gltf` files). Back up externally & verify `.git`/`.Trash-1000` history is unneeded before removal.
2. `attached_assets/eror__1781324889245.mp4` (`18,576,827 B`) — Error/reference screen recording (exact byte duplicate inside `C63` zip). Archive externally first.
3. `attached_assets/empty_room1_1781372414328.jpg` (`2,293,168 B`) — Sample test room photo (exact byte duplicate inside `C63` zip). Archive externally first.
4. `attached_assets/ChatGPT_Image_Jun_13,_2026,_11_09_42_PM_1781372469714.png` (`1,884,433 B`) — AI concept PNG (exact byte duplicate inside `C63` zip). Archive externally first.
5. `attached_assets/ChatGPT_Image_Jun_13,_2026,_11_41_46_PM_1781376169938.png` (`1,972,052 B`) — AI concept PNG (exact byte duplicate inside `C63` zip). Archive externally first.
6. `attached_assets/ChatGPT_Image_Jun_14,_2026,_12_15_26_AM_1781376780361.png` (`1,972,614 B`) — AI concept PNG (exact byte duplicate inside `C63` zip). Archive externally first.
7. `attached_assets/Pasted-Update-the-existing-CustomOrder-jsx-file-IMPORTANT-Do-N_1781323186010.txt` (`4,057 B`) — Historical AI Scanner specification prompt (exact byte duplicate inside `C63` zip). Archive externally first.
8. `attached_assets/Pasted-You-are-an-expert-Full-Stack-Developer-and-UI-UX-Archit_1781358508976.txt` (`3,253 B`) — Historical 360°/AI architecture prompt (exact byte duplicate inside `C63` zip). Archive externally first.
9. `replit.md` (`1,566 B`) — Unfilled Replit template (`# [Project name]`). Owner decision required.

---

## SECTION F — PROTECTED FILES

Protected files and directories (`0 B` reclaimable):

- **Active Runtime Components (§4A):** `artifacts/craftofy/src/components/ui/Loading.jsx`, `artifacts/craftofy/src/components/ui/NotFound.jsx`, `artifacts/craftofy/src/components/error-boundary.tsx` (reconnect recommended), plus all active storefront/customizer pages, layouts, `data/categories.js`, `craftofy_logo.png`, `index.css`, `main.tsx`, `App.tsx`, `public/favicon.svg`, `public/robots.txt`.
- **Active Files With Shared/Duplicated Helpers (§4E):** `CustomOrder.jsx`, `ProductDetails.jsx`, `Visualization360.jsx` (plus active `api/productApi.js`, keeping the file intact while noting unused exports `getProductsByCategory`, `getProductData`, `getProductId` at `L25-30` for future cleanup).
- **Backend, DB & API Scaffolding (§4B):** `artifacts/api-server/`, `lib/db/`, `lib/api-spec/`, `lib/api-zod/`, `lib/api-client-react/`.
- **Audit Documentation & Owner Prompt (§4C & §5F):** All `8` files in `Audit/` (`AUDIT_PART_1_REPORT.md`..`AUDIT_PART_5_REPORT.md`, `AUDIT_RULES.md`, `REFERENCE_TARGET.md`, `REFERENCE_VS_CURRENT_TECHNOLOGY_DECISION.md`) and `Cleanup/CRAFTOfy-Cleanup-Audit-Prompt.md`.
- **Shared Utilities, UI Config & Workspace Manifests (§4D & §4F):** `artifacts/craftofy/src/lib/utils.ts`, `artifacts/craftofy/components.json`, root `package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `tsconfig.json`, `tsconfig.base.json`, `artifacts/*/tsconfig.json`, `artifacts/*/vite.config.ts`, `artifacts/craftofy/index.html`, `.replit`, `.replitignore`, `.gitignore`, `.gitattributes`, `.npmrc`, and all `18` listed dependencies in `C90`.

---

## SECTION G — MISSING OR INCONCLUSIVE EVIDENCE

1. **`C81` — `artifacts/craftofy/public/opengraph.jpg` (`75,742 B`, `1280x720`):**  
   `INSUFFICIENT EVIDENCE — HOLD / DO NOT DELETE`. Served statically at `/opengraph.jpg`; `0` references found in `index.html` or `src/`, visual image content uninspected, and `index.html:9-14` already contains OpenGraph/Twitter meta tags (without `og:image`). Preserve unless confirmed obsolete.
2. **`C82` — `scripts/post-merge.sh` (`76 B`):**  
   `INSUFFICIENT EVIDENCE — HOLD / DO NOT DELETE`. Directly referenced by `.replit:19` (`[postMerge]`), with a known filter bug (`pnpm --filter db push` instead of `@workspace/db`). Preserve pending owner confirmation on whether Replit deployment remains active.
3. **UI Components & Mockup Sandbox (`C02`, `C06`–`C62`):**  
   Visual reference comparison against M1–M4 videos / 20+ screenshot PDF is `PENDING REFERENCE FILE ACCESS`, leaving future adoption of shadcn/ui primitives unconfirmed.

---

## SECTION H — PROJECT SAFETY VERIFICATION

No runtime, typecheck, or build commands were executed (`NOT EXECUTED` — strictly read-only verification):

- **`pnpm.cmd dev`** (`cross-env PORT=5173 BASE_PATH=/ pnpm --filter @workspace/craftofy run dev`):
  - **CODE-VERIFIED / CONFIG-VERIFIED:** Removing `C01`, `C02`, `C03`–`C05`, `C06`–`C62`, or `C63`–`C71` has **no** impact on `craftofy` dev server startup (`main.tsx` / `App.tsx` import none of them; `vite.config.ts:52` `@assets` alias is unreferenced). Removing any Tier 4 active runtime file (`C72`–`C78`) breaks active pages/routes.
- **`pnpm.cmd run typecheck`** (`pnpm run typecheck:libs && pnpm -r --filter "./artifacts/**" --filter "./scripts" --if-present run typecheck`):
  - **CODE-VERIFIED / CONFIG-VERIFIED:**
    - Removing `C01` (`not-found.tsx`) or `C63`–`C71` (`attached_assets/*`, `replit.md`) has **no** typecheck impact.
    - Removing internally imported `.tsx` UI files (`button.tsx`, `card.tsx`, `dialog.tsx`, `input.tsx`, `label.tsx`, `separator.tsx`, `sheet.tsx`, `skeleton.tsx`, `textarea.tsx`, `toast.tsx`, `toggle.tsx`, `tooltip.tsx`) or `hooks/use-mobile.tsx` / `hooks/use-toast.ts` / `lib/utils.ts` **without** their importers **breaks** `tsc -p tsconfig.json --noEmit` in `artifacts/craftofy`.
    - Removing `C03` (`scripts/src/hello.ts`) alone **breaks** `scripts` typecheck (`TS18003`).
    - Removing `C02` (`artifacts/mockup-sandbox/`) leaves `pnpm-lock.yaml:435` stale for `pnpm install --frozen-lockfile`.
- **`pnpm.cmd run build`** (`pnpm run typecheck && pnpm -r --if-present run build`):
  - **CONFIG-VERIFIED / INFERRED FROM CONFIG:** Runs `typecheck` first, then `build` across workspaces (`craftofy`, `mockup-sandbox`, `api-server`, etc.; `mockup-sandbox` also generates `src/.generated/mockup-components.ts` and requires `PORT`/`BASE_PATH`). Coordinated removal of `C01`, `C02` (with lockfile regen), `C03`–`C05` (with workspace/lockfile updates), `C06`–`C62` (with `components.json` update), or `C63`–`C71` preserves `craftofy`'s production Vite build.

---

## SECTION I — FINAL SAFETY CONFIRMATION

- **ZERO** existing project files deleted.
- **ZERO** existing project files renamed.
- **ZERO** existing project files moved.
- **ZERO** existing project files modified.
- **ZERO** dependencies installed or removed.
- **ZERO** Git operations executed that change repository state.
- **One** audit report file (`Cleanup/CLEANUP_VERIFICATION_REPORT.md`) created strictly at the explicit post-audit request of the owner.

No cleanup or deletion has been performed; awaiting explicit owner approval for any selected Tier 1–3 actions.
