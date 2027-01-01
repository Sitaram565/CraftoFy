# CraftoFy — Phase 2 Independent Read-Only Review

- **Verdict:** CHANGES REQUIRED

## Exact blockers

1. **Workspace TypeScript build (`tsc --build`, required by root `typecheck` and `build`) fails on `@workspace/api-client-react` and `@workspace/api-zod` (8 errors introduced by Phase 2 OpenAPI/Orval regeneration):**
   - `lib/api-client-react/tsconfig.json:8` specifies `"lib": ["dom", "es2022"]` without `"dom.iterable"`, causing `TS2339: Property 'entries' does not exist on type 'Headers'` across all 7 regenerated mutation helpers at `lib/api-client-react/src/generated/api.ts:163`, `lib/api-client-react/src/generated/api.ts:251`, `lib/api-client-react/src/generated/api.ts:490`, `lib/api-client-react/src/generated/api.ts:578`, `lib/api-client-react/src/generated/api.ts:734`, `lib/api-client-react/src/generated/api.ts:817`, and `lib/api-client-react/src/generated/api.ts:1258`.
   - `lib/api-spec/openapi.yaml:304-312` defines an inline `requestBody` schema on `PATCH /admin/orders/{id}/status` instead of a named schema under `components.schemas`, causing Orval to generate both `export const UpdateAdminOrderStatusBody` (`lib/api-zod/src/generated/api.ts:425`) and `export type UpdateAdminOrderStatusBody` (`lib/api-zod/src/generated/types/updateAdminOrderStatusBody.ts:8`), which fail to re-export in `lib/api-zod/src/index.ts:1-2` (`TS2308: Module "./generated/api" has already exported a member named 'UpdateAdminOrderStatusBody'`).

2. **OpenAPI and regenerated `@workspace/api-zod` / `@workspace/api-client-react` schemas reject partial address updates allowed by the backend:**
   - `artifacts/api-server/src/routes/addresses.ts:40` validates `PATCH /api/auth/me/addresses/:id` with `addressSchema.partial().strict()` (matching `artifacts/craftofy/src/lib/auth-api.ts:100` `Partial<Omit<Address, "id">>`).
   - `lib/api-spec/openapi.yaml:390-393` defines `AddressPatch` using `allOf: [{ $ref: "#/components/schemas/AddressInput" }]`, which inherits `required: [label, name, phone, line1, city, state, pincode]` from `lib/api-spec/openapi.yaml:377`. As a result, `lib/api-zod/src/generated/api.ts:276-284` (`UpdateMyAddressBody`) and `lib/api-client-react/src/generated/api.schemas.ts:138` (`export type AddressPatch = AddressInput`) require all 7 fields on `PATCH`.

3. **`AdminPanel.jsx` relies on a runtime monkey-patch in `App.tsx` for `authApi.adminUsers()`:**
   - `artifacts/craftofy/src/pages/admin/AdminPanel.jsx:121` calls `authApi.adminUsers()`, which is missing from `artifacts/craftofy/src/lib/auth-api.ts:76-104`. It only functions when mounted via `AdminPanelRoute` in `artifacts/craftofy/src/App.tsx:29-39`, which mutates the `authApi` module singleton during render; rendering `AdminPanel` directly (for example in component tests) fails with `TypeError: authApi.adminUsers is not a function`.
   - *(Note: The previous `artifacts/craftofy/src/pages/admin/AdminPanel.jsx:8` TypeScript `type` import build blocker was fixed in commit `dc92d2a`; an in-memory `vite build` passes across all 303 modules.)*

## Minor notes / gaps

1. **Stale implementation report and dirty working tree (`Audit/PHASE_2_IMPLEMENTATION_REPORT.md`, `Audit/PHASE_2_PROMPT.md`):**
   - The committed `Audit/PHASE_2_IMPLEMENTATION_REPORT.md` (at `eebda3a`) still claims the CraftoFy Vite build fails on `AdminPanel.jsx:8:23` even though commit `dc92d2a` resolved it, and omits `eebda3a` and `dc92d2a` from Checkpoint commits.
   - The working tree currently has unstaged edits on `Audit/PHASE_2_IMPLEMENTATION_REPORT.md` (table formatting and an appended Codex transcript at lines 168-193) and untracked `Audit/PHASE_2_PROMPT.md`.

2. **Additional OpenAPI / backend schema alignment gaps:**
   - `artifacts/api-server/src/auth/repository.ts:183` includes `designSnapshot` on serialized `Order` responses, whereas `Order` in `lib/api-spec/openapi.yaml:402-420` omits `designSnapshot`.
   - `lib/api-spec/openapi.yaml:326-341` lists a `503 HealthStatus` response on `PATCH /admin/orders/{id}/status` instead of the `400` and `404` responses returned by `artifacts/api-server/src/routes/admin.ts:34-41`; `PATCH /auth/me`, `POST /auth/me/addresses`, and `PATCH/DELETE /auth/me/addresses/{id}` also omit `400`/`401` error responses in `lib/api-spec/openapi.yaml`.
   - `artifacts/craftofy/src/lib/auth-api.ts:48-104` uses a hand-rolled `fetch` helper instead of consuming `@workspace/api-client-react` (`lib/api-client-react/src/custom-fetch.ts:363`), though both send `credentials: "include"`. Likewise, backend auth/address/admin routes validate with local Zod schemas rather than `@workspace/api-zod`.

3. **Vitest, test coverage, browser tests, and live migration status:**
   - **Vitest:** Not installed and not run. Only `artifacts/api-server/tests/auth-security.test.mjs` exists, passing 11/11 tests under Node's built-in `node:test` runner via `tsx`.
   - **Test coverage gaps (`artifacts/api-server/tests/auth-security.test.mjs:1-277`):** Tests invoke individual router stacks with mocked repositories and synthetic requests/responses; there are no HTTP integration tests through `artifacts/api-server/src/app.ts` (`cors`, `cookieParser`, `originGuard`, `Cache-Control: no-store`, 500 error handler), no PostgreSQL-backed query tests, and no automated coverage for `PATCH /api/auth/me`, `/api/auth/me/addresses` CRUD and cross-user isolation, `GET /api/admin/orders`, `GET /api/admin/users`, `PATCH /api/admin/orders/:id/status`, `artifacts/api-server/src/bootstrap-admin.ts`, `isActive: false` rejection, `origin: "null"` / `Origin`-vs-`Referer` mismatch, or `signupRateLimit` route wiring.
   - **Browser auth tests:** Not run (no browser test runner or frontend test suite is installed).
   - **Database migration status:** `lib/db/src/schema/addresses.ts`, `lib/db/src/schema/relations.ts`, `lib/db/drizzle/0002_ambitious_phantom_reporter.sql`, `lib/db/drizzle/meta/0002_snapshot.json`, and `lib/db/drizzle/meta/_journal.json` pass `drizzle-kit check` and `@workspace/db` `tsc --noEmit`, but migration `0002` has **not** been applied to a live PostgreSQL database.

4. **Operational and code-hygiene notes:**
   - `artifacts/api-server/src/app.ts:44` leaves Express `trust proxy` disabled and `artifacts/api-server/src/middleware/rate-limit.ts:20-48` uses a per-process in-memory `Map` keyed by IP, which does not share limits across instances and will coalesce clients behind a reverse proxy.
   - `artifacts/api-server/src/bootstrap-admin.ts:7-44` does not call `closeDb()` (`lib/db/src/index.ts:100`) before exiting, leaving the CLI process waiting for idle pool timeout.
   - `artifacts/craftofy/src/pages/auth/Login.jsx:11` enforces `.min(12)` on the login form, which is stricter than `LoginRequest` (`minLength: 1`) in `lib/api-spec/openapi.yaml:355` and `credentialsSchema` in `artifacts/api-server/src/auth/router.ts:12`.
   - `artifacts/craftofy/src/pages/admin/AdminPanel.jsx:93,108` still persists `craftofy_settings` in `localStorage` (gated by `role === "admin"`); `artifacts/craftofy/src/lib/storage.ts:142` keeps an unused `safeReadUser` helper (`artifacts/craftofy/src/lib/auth-context.tsx:23` clears `craftofy_user` on mount); `artifacts/craftofy/src/pages/admin/AdminPanel.jsx:159` and `artifacts/craftofy/src/pages/profile/Profile.jsx:175` contain non-standard `/ >` self-closing JSX tags (valid JSX and built by Vite).

5. **Verified compliant areas:**
   - Current branch is `feature/auth-rbac-security` (`dc92d2a`); `main`, `development`, and `backup-branch` match their remotes with no unintended edits; `.env` is ignored and untracked/uncommitted; `.env.example` contains placeholders only; all 11 Phase 3 3D/editor/storefront files are unmodified; `artifacts/craftofy` `tsc --noEmit` produces only the 14 legacy `TS7016` errors (`App.tsx:4-6,8-18`); `artifacts/api-server` typecheck and `esbuild` pass; password hashing (`scrypt` + random salt + `timingSafeEqual`), opaque SHA-256 DB sessions, expiry/rotation/revocation, cookie flags, `Cache-Control: no-store`, `CORS_ORIGIN` `originGuard`, public `customer` signup enforcement, `requireAuth`/`requireAdmin`, user-ID scoping on `/api/orders/mine` and addresses, secret-safe `bootstrap-admin.ts`, and removal of `craftofy_users`/`ADMIN_USER`/`ADMIN_PASS`/`craftofy_admin`/fake-2FA UI all pass inspection.

---

# POST-REVIEW BUG FIX REPORT

**Date & Time (IST):** 2027-01-01 15:30:14 IST (`2027-01-01T15:30:14+05:30`)
**Branch:** `feature/auth-rbac-security`

## Files Changed & Summary of Fixes

1. **TypeScript `tsc --build` blockers resolved:**
   - `lib/api-client-react/tsconfig.json`: Added `"dom.iterable"` to `"lib"` (`["dom", "dom.iterable", "es2022"]`) so `Headers.prototype.entries()` in generated Orval mutation helpers typechecks without `TS2339`.
   - `lib/api-spec/openapi.yaml`: Replaced the inline `requestBody` schema on `PATCH /admin/orders/{id}/status` with a `$ref` to a named `UpdateOrderStatusRequest` schema under `components.schemas`, eliminating the duplicate `UpdateAdminOrderStatusBody` export collision (`TS2308`) in `@workspace/api-zod`.
2. **Partial address update schema (`AddressPatch`) fixed & clients regenerated:**
   - `lib/api-spec/openapi.yaml`: Replaced `allOf: [{ $ref: "#/components/schemas/AddressInput" }]` on `AddressPatch` with optional properties (`label`, `name`, `phone`, `line1`, `city`, `state`, `pincode`), `minProperties: 1`, and `additionalProperties: false` matching backend `addressSchema.partial().strict()`.
   - Regenerated `@workspace/api-zod` (`lib/api-zod/src/generated/api.ts`, `lib/api-zod/src/generated/types/addressPatch.ts`, `lib/api-zod/src/generated/types/index.ts`, replacing `updateAdminOrderStatusBody*.ts` with `updateOrderStatusRequest*.ts`) and `@workspace/api-client-react` (`lib/api-client-react/src/generated/api.ts`, `lib/api-client-react/src/generated/api.schemas.ts`) via Orval v8.30.0.
3. **`authApi.adminUsers()` runtime monkey-patch removed:**
   - `artifacts/craftofy/src/lib/auth-api.ts`: Added `adminUsers: () => request<{ users: AuthUser[] }>("/api/admin/users")` directly on `authApi`.
   - `artifacts/craftofy/src/App.tsx`: Removed `AdminPanelRoute` and the unused `authApi` import, routing `/admin` directly to `<AdminPanel />`.

## Build & Typecheck Results

- `pnpm.cmd exec tsc --build` & `pnpm.cmd run typecheck:libs`: **PASS** (exit code `0`; all 8 prior errors in `@workspace/api-client-react` and `@workspace/api-zod` resolved).
- `tsc -p artifacts/api-server/tsconfig.json --noEmit`: **PASS** (exit code `0`).
- `tsc -p lib/db/tsconfig.json --noEmit`: **PASS** (exit code `0`).
- `tsc -p artifacts/craftofy/tsconfig.json --noEmit`: **FAIL with only the 14 legacy `TS7016` errors** in `artifacts/craftofy/src/App.tsx` (lines 4–6, 8–18); no new errors.
- `artifacts/craftofy` Vite production build (`vite build --config vite.config.ts`): **PASS** (303 modules transformed, built cleanly in 22.54s, exit code `0`).
- `artifacts/api-server` build (`node ./artifacts/api-server/build.mjs`): **PASS** (exit code `0`).
- Security/RBAC tests (`tsx --test artifacts/api-server/tests/auth-security.test.mjs`): **PASS** (11/11 passed, 0 failed).

## Commit & Push Status

- **Commit hash:** `e15bdd2` (`e15bdd21b18659d96c1ee942c6b3c7aa5d242957`) — `fix(phase2): resolve tsc --build, AddressPatch, and adminUsers blockers`
- **Push status:** **PASS** — pushed `dc92d2a..e15bdd2` to `origin/feature/auth-rbac-security` (`https://github.com/Sitaram565/CraftoFy.git`).
- **Uncommitted audit files:** `Audit/PHASE_2_ANTIGRAVITY_REVIEW.md`, `Audit/PHASE_2_IMPLEMENTATION_REPORT.md`, `Audit/PHASE_2_PROMPT.md`, and `Audit/PHASE_2_PROMPT_BUG_FIX.md` remain uncommitted.
