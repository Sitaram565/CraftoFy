# CRAFTOFY — PHASE 1 IMPLEMENTATION (POST-CLEANUP)

## Backend / Database Foundation, Cross-Platform Wiring & Frontend Crash Guards

You are the primary implementation engineer for CraftoFy.

This task follows:

1. Five completed technical audit reports.
2. Final Reference vs Current Technology Decision.
3. Final Development Readiness Validation.
4. Completed Pre-Development Cleanup and Git Branch Synchronization.

Use the latest cleaned repository as the source of truth.

Do NOT blindly reuse outdated findings or branch information from older reports.

==================================================

## 1. CURRENT PROJECT ENVIRONMENT

==================================================

Repository Root:

E:\craftofy-development\craftofy

Active Git Branch:

feature/backend-db-foundation-v2

Starting Commit:

d827c46

Development Branch:

development

Protected Branches:

main
backup-branch

Current Environment:

- Windows 11
- VS Code
- Git
- Node.js v24.20.0
- npm 11.19.0
- pnpm 11.24.0
- Antigravity Pro / Hydrogen XHigh

Primary Package Manager:

pnpm

Use `pnpm.cmd` for Windows PowerShell commands.

The application has already been successfully tested locally using:

`pnpm.cmd dev`

Do not unnecessarily reinstall dependencies.

==================================================

## 2. POST-CLEANUP PROJECT STATE — IMPORTANT

==================================================

Pre-development cleanup is completed and merged into development through PR #1.

Cleanup Merge Commit:

d827c46

The following changes have already been made:

1. Removed unused:
   `artifacts/craftofy/src/pages/not-found.tsx`

2. Removed:
   `artifacts/mockup-sandbox/`

3. Preserved active:
   `artifacts/craftofy/src/components/ui/*.tsx`

4. Backed up all 8 original `attached_assets/` files outside Git:

   `E:\craftofy-development\Backups\CraftoFy_PreCleanup\attached_assets\`

5. Removed `attached_assets/` from the repository after SHA-256 verification.

6. Synchronized `pnpm-lock.yaml` without intentionally upgrading dependency versions.

7. Created:

   `Cleanup/PRE_DEVELOPMENT_CLEANUP_EXECUTION_REPORT.md`

8. Kept the old branch `feature/backend-db-foundation` untouched.

9. Created the new branch:

   `feature/backend-db-foundation-v2`

Do not:

- Recreate deleted folders.
- Restore attached_assets.
- Delete the external backup.
- Delete retained active UI components.
- Recreate mockup-sandbox.
- Modify the old backend branch.
- Modify main or backup-branch.

Read the available cleanup reports before making changes.

==================================================

## 3. CRITICAL BASELINE — PRESERVE EXISTING RESULTS

==================================================

The post-cleanup testing report records:

| Test                               | Existing Result                        |
| ---------------------------------- | -------------------------------------- |
| CraftoFy frontend production build | PASS                                   |
| API server build                   | PASS                                   |
| Development server and key pages   | PASS                                   |
| Overall typecheck                  | 14 pre-existing TS7016 errors          |
| Overall root build                 | Fails due to the same 14 TS7016 errors |

These 14 errors originate from existing JSX imports in App.tsx and related TypeScript configuration.

IMPORTANT:

Do NOT attempt to resolve the 14 pre-existing TS7016 errors during this backend phase.

Do not modify:

- artifacts/craftofy/tsconfig.json to suppress these errors
- tsconfig.base.json to weaken strictness
- existing JSX modules merely to make the task appear complete

Record the initial baseline and compare the final results.

Do not claim that a pre-existing failure was introduced by this task.

Do not introduce additional TypeScript errors.

==================================================

## 4. FIRST VERIFY THE CURRENT WORKING BRANCH

==================================================

Before editing:

- Verify repository root.
- Verify active branch is feature/backend-db-foundation-v2.
- Verify HEAD starts from d827c46 or its legitimate subsequent feature commits.
- Inspect current Git working tree.
- Verify upstream tracking.
- Read the final audit documents.
- Read the cleanup execution report.
- Read the cleanup verification report if present.
- Read the final readiness report.

If the active branch or starting state differs unexpectedly, STOP and report the discrepancy.

Do not automatically switch branches.

Do not overwrite existing user work.

==================================================

## 5. MAIN OBJECTIVE

==================================================

Implement:

Phase 1 — Backend/Database Foundation, Cross-Platform Workspace Wiring and Frontend Crash Guards.

The existing storefront and CustomOrder experience must remain backward compatible.

The purpose is to establish a reliable technical foundation for later phases.

==================================================

## 6. BACKEND & CROSS-PLATFORM SERVER WIRING

==================================================

Inspect and improve only the necessary files.

Primary files:

- artifacts/api-server/package.json
- artifacts/api-server/src/index.ts
- artifacts/api-server/src/app.ts
- artifacts/api-server/src/routes/health.ts
- root package.json
- artifacts/craftofy/vite.config.ts
- scripts/post-merge.sh

Requirements:

1. API server must start in Windows PowerShell and Linux.

2. Declare cross-env directly in api-server devDependencies if required.

3. Provide development PORT default 8080.

4. Preserve explicit production PORT configuration.

5. Replace POSIX-specific environment commands where necessary.

6. Keep frontend development independent of backend/database availability.

7. Configure safe CORS origins through CORS_ORIGIN.

8. If HTTP-only sessions are introduced in later phases, ensure CORS supports credentials safely without wildcard origins.

9. Add Vite `/api` proxy to:

   `http://localhost:8080`

   Make the target configurable through VITE_API_PROXY_TARGET.

10. Supply safe default PORT and BASE_PATH values for the active CraftoFy Vite configuration.

11. Preserve applicable Replit environment overrides.

12. The old mockup-sandbox has already been removed. Do not recreate its Vite configuration or introduce stale workspace dependencies for it.

13. Inspect the root preinstall script. If the POSIX `sh` command fails under Windows PowerShell, replace it with a cross-platform Node-based pnpm validation script while preserving the pnpm-only policy.

14. Verify scripts/post-merge.sh uses the correct workspace filter:

`@workspace/db`

Do not change package versions unnecessarily.

Do not manually edit pnpm-lock.yaml.

Use pnpm to manage any required dependency changes.

==================================================

## 7. POSTGRESQL & DRIZZLE DATABASE FOUNDATION

==================================================

Use the existing:

- lib/db/
- lib/db/package.json
- lib/db/drizzle.config.ts
- lib/db/src/index.ts
- lib/db/src/schema/

Inspect current dependencies and configuration before modifying them.

Build a normalized, modular PostgreSQL schema foundation.

Required domain entities:

- users
- sessions
- products
- product_variants
- assets_3d
- material_variants
- designs
- design_versions
- rooms
- scenes
- scene_objects
- panoramas
- hotspots
- estimates
- orders
- order_items
- app_settings

These are foundational domain models, not a request to implement all future CRUD APIs or business features in Phase 1.

Requirements:

1. Use Drizzle ORM and proper foreign-key relationships.

2. Use UUID/string IDs wherever appropriate.

3. Separate mutable design drafts from immutable design/order snapshots.

4. Distinguish:
   - uploaded_360 panoramas
   - rendered_from_3d panoramas

5. Include explicit measurement_source values such as:
   - user_verified
   - ai_estimated
   - measured_ar
   - default

6. Store spatial measurements in metric units.

7. Store INR currency using exact integer minor units, without floating-point pricing errors.

8. Ensure API serialization never leaks JavaScript BigInt values into JSON.

9. Keep Zod import/version boundaries consistent across DB, API and generated clients.

10. Use modular schema files and export all required tables through the central schema index.

11. Avoid unnecessary speculative tables or relationships.

12. Database connection must not crash a frontend-only API-server startup when DATABASE_URL is absent.

13. Use lazy or otherwise safe database initialization.

==================================================

## 8. DATABASE ENVIRONMENT & MIGRATIONS

==================================================

Use DATABASE_URL from a Git-ignored root `.env`.

Never print:

- DATABASE_URL
- database password
- API secret
- token
- any other credential

Check whether `.env` exists without displaying its contents.

Create or update `.env.example` with placeholders only.

Ensure environment loading works consistently when commands execute from:

- repository root
- lib/db/

Before applying any migration:

1. Confirm DATABASE_URL is configured.
2. Confirm the target is the dedicated CraftoFy development database.
3. Confirm the intended target database is empty and contains no unrelated application data.
4. Never apply schema changes to an unknown database.

Prefer version-controlled Drizzle SQL migrations:

`generate` → review generated SQL → `migrate`

If database configuration is missing or target verification fails:

- Continue safe schema/config/API implementation.
- Generate migration files where possible.
- Do not apply migrations.
- Mark database integration testing as BLOCKED.
- Explain exactly what is required to unblock it.

Do not invent a successful database connection.

Do not use destructive migration flags.

==================================================

## 9. OPENAPI / ORVAL / ZOD CONTRACT

==================================================

Inspect:

- lib/api-spec/openapi.yaml
- lib/api-spec/orval.config.ts
- lib/api-client-react/
- lib/api-zod/

Requirements:

1. Standardize API schemas and Zod usage.

2. Resolve the existing Orval useBigInt serialization risk.

3. Avoid OpenAPI int64 schemas producing unsafe JavaScript BigInt JSON values.

4. Ensure dates are represented consistently between API JSON and TypeScript clients.

5. Update health response contracts.

6. Generate only necessary baseline health/database contracts.

7. Preserve existing workspace names and package boundaries.

8. Regenerate generated clients using the existing pnpm codegen command.

Do not blindly rewrite generated files manually.

==================================================

## 10. FRONTEND CRASH GUARDS

==================================================

Implement reusable helper:

`artifacts/craftofy/src/lib/storage.ts`

Provide safe JSON parsing for objects and arrays.

Inspect all identified unsafe JSON.parse locations.

Apply compatible guards to:

- artifacts/craftofy/src/App.tsx
- artifacts/craftofy/src/pages/auth/Login.jsx
- artifacts/craftofy/src/pages/auth/Signup.jsx
- artifacts/craftofy/src/pages/profile/Profile.jsx
- artifacts/craftofy/src/pages/customorder/CustomOrder.jsx
- artifacts/craftofy/src/pages/customorder/components/FinalSummary.jsx
- artifacts/craftofy/src/pages/orders/MyOrders.jsx
- artifacts/craftofy/src/pages/admin/AdminPanel.jsx

Handle:

- Malformed JSON
- JSON null
- Wrong data types
- Arrays supplied where objects are expected
- Objects supplied where arrays are expected
- Missing localStorage keys

Preserve these exact existing localStorage key names and their supported data shapes:

- craftofy_cart
- craftofy_user
- craftofy_users
- craftofy_addresses
- craftofy_custom_orders
- craftofy_ai_scanner_data
- craftofy_admin
- craftofy_settings

Also guard Object.values(cart).

Mount the existing ErrorBoundary from the active CraftoFy component directory around the application.

Provide a reliable error recovery mechanism consistent with its existing component API.

Do not create a duplicate ErrorBoundary.

Do not change the 14 existing TS7016 issues in this task.

==================================================

## 11. BACKWARD COMPATIBILITY

==================================================

Preserve:

- Existing 12 application routes.
- Storefront behavior.
- DummyJSON product browsing for now.
- ManualWizard.
- AiScanner.
- Existing page navigation.
- Existing CustomOrder component contracts.
- Existing localStorage key names and data shapes.

Do not silently replace existing frontend behavior with backend-dependent loading states.

Backend/database should be optional for the current frontend development workflow.

`pnpm.cmd dev` must continue to launch the CraftoFy frontend.

==================================================

## 12. TESTING AND ACCEPTANCE CRITERIA

==================================================

Run and document:

A. Frontend:

- `pnpm.cmd dev`
- Existing routes and key pages
- LocalStorage malformed-data recovery

B. Backend:

- API server build
- API server startup on port 8080
- GET /api/healthz

C. API:

- Vite /api proxy
- Frontend continues working with API server stopped
- Health response accurately reports database status

D. Database:

- Schema validation
- Migration generation
- Migration application only on verified development database
- Database connectivity test if configured

E. OpenAPI:

- Orval code generation
- Generated client/schema consistency

F. Build:

- Active frontend package build
- API server build
- Overall workspace typecheck
- Root build

IMPORTANT TEST REPORTING:

The existing 14 TS7016 errors must remain separately documented.

Do not claim overall typecheck or root build passed if those original failures remain.

Verify that Phase 1 introduces no additional TypeScript errors.

Where the root build stops because of the known baseline typecheck errors, test the individual package build scripts separately.

Do not weaken TypeScript strictness or suppress unrelated errors merely to obtain a passing build.

==================================================

## 13. STRICT NON-GOALS

==================================================

Do NOT implement:

- Photo Sphere Viewer
- Marzipano
- 3D viewer redesign
- Camera fixes
- RoomAnalysis redesign
- Real AI API
- Video AI analysis
- Live AR scanning
- GLB asset pipeline
- Authentication routes
- Password/session UI
- Payment gateway
- Order UI redesign
- Product catalog redesign
- Duplicate/legacy file cleanup

Do not modify:

- Visualization360.jsx
- RoomCapture.jsx
- RoomAnalysis.jsx
- DesignEditor.jsx

Do not delete or restore cleaned files.

Do not modify main or backup-branch.

==================================================

## 14. GIT CHECKPOINTS

==================================================

Work ONLY on:

`feature/backend-db-foundation-v2`

Make meaningful commits after:

1. Cross-platform server and Vite configuration.
2. Database and OpenAPI foundation.
3. Frontend crash guards.
4. Final testing.

Use clear commit messages.

Stage only explicitly reviewed project files.

NEVER stage or commit `.env`, credentials, tokens or local database secrets.

Do not use broad `git add -A` without reviewing all staged paths.

Push only the current feature branch.

Do not merge into development or main.

Do not force-push.

Keep the completed old branch `feature/backend-db-foundation` untouched.

==================================================

## 15. FINAL IMPLEMENTATION REPORT

==================================================

Create:

`Audit/PHASE_1_IMPLEMENTATION_REPORT.md`

Include:

1. Executive summary.
2. Starting Git commit and active branch.
3. Every file created/modified.
4. Backend changes.
5. Database tables and relationships.
6. Environment configuration.
7. OpenAPI and generated-client changes.
8. Frontend crash guard changes.
9. Test commands and exact outcomes.
10. Original 14 TS7016 baseline comparison.
11. Database migration status.
12. Remaining blockers.
13. Commit hashes.
14. Branch push status.
15. Confirmation that main and backup-branch remain untouched.
16. Explicit confirmation that cleaned assets and folders were not recreated.

Never claim a test passed unless it actually passed.

==================================================

## COMPLETION RULE

==================================================

Complete Phase 1 only.

Do not begin Phase 2.

Do not merge the feature branch.

At completion, provide:

- What works now.
- What remains blocked.
- Exact test results.
- Commit history.
- Files changed.
- Whether manual owner action is still needed.
  CRITICAL REPORTING REQUIREMENT:
  Do NOT skip, summarize away, or omit any action, file change, command, test output, error, warning, blocker, skipped step, or commit hash from Audit/PHASE_1_IMPLEMENTATION_REPORT.md. Every single change, verification result, and untouched/blocked item must be explicitly documented with exact details. Nothing should be left undocumented.

The final project should remain runnable with:

`pnpm.cmd dev`

The existing customer-facing interface must remain functional.

Do not sacrifice the working frontend merely to complete backend scaffolding.
