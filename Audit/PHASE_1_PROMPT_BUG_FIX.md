# CRAFTOFY — PHASE 1 POST-REVIEW BLOCKER FIXES

## Objective

Resolve the independent Codex review findings without rewriting or rebuilding Phase 1.

Repository:
E:\craftofy-development\CraftoFy

Required branch:
feature/backend-db-foundation-v2

Base implementation:
b1caa01 (verify actual HEAD first)

Primary agent: Antigravity Pro / Hydrogen XHigh

## 1. PRE-EDIT SAFETY

- Verify exact repository root and active branch.
- Verify upstream tracking and clean/uncommitted state.
- Read Audit/PHASE_1_IMPLEMENTATION_REPORT.md.
- Read the independent Codex review from E:\craftofy-development\CraftoFy\Audit\PHASE_1_CODEX_REVIEW.MD.
- Do not switch branches.
- Preserve the existing Phase 1 implementation.
- Never read or print .env values.

If the branch or repository state is unexpected, stop.

## 2. FIX A — NEON CONNECTION SEPARATION

Update:

lib/db/drizzle.config.ts

Requirements:

- Drizzle migrations and schema push commands should use:
  DATABASE_URL_UNPOOLED || DATABASE_URL
- Runtime lib/db/src/index.ts must continue using DATABASE_URL only.
- Do not accidentally switch runtime to the unpooled connection.

Update root .env.example:

DATABASE_URL=postgresql://placeholder-pooled
DATABASE_URL_UNPOOLED=postgresql://placeholder-direct

Use placeholders only.

Never expose real credentials.

## 3. FIX B — DATABASE SNAPSHOT INTEGRITY

Update:

lib/db/src/schema/orders.ts
lib/db/src/schema/designs.ts
lib/db/src/schema/scenes.ts

Requirements:

1. Make orders.design_snapshot NOT NULL.

2. Add a composite unique constraint on rooms(id, design_id).

3. Add a composite foreign key from scenes(room_id, design_id) to rooms(id, design_id), with appropriate ON DELETE behavior, preventing cross-design room references.

4. Correct the corresponding Drizzle relation/schema declarations.

5. Enforce immutable design_versions at PostgreSQL level.

When OLD.is_immutable = true, attempts to update the frozen snapshot row must be rejected.

At minimum protect:

- snapshot_data
- version_number
- design_id
- is_immutable

6. Enforce orders.design_snapshot immutability after insertion.

IMPORTANT:
Orders must still permit legitimate changes to status, payment state, delivery state and other non-snapshot fields.

Do not block normal order lifecycle updates.

Implement PostgreSQL trigger functions and BEFORE UPDATE triggers using reviewed SQL.

## 4. MIGRATION STRATEGY

The existing migration 0000 has already been committed.

Do not silently rewrite historical migration 0000.

Generate a new versioned migration, for example:

0001_snapshot_integrity.sql

Use:

pnpm.cmd --filter @workspace/db run generate

Append or include the custom PostgreSQL trigger SQL in the versioned migration and ensure its statements are tracked correctly in the Drizzle migration journal.

Verify:

- No destructive DROP/TRUNCATE statements.
- Correct constraint ordering.
- Correct trigger behavior.
- Re-running the migration through the normal Drizzle migration ledger does not reapply completed migrations.

Run Drizzle Kit check from repository root and lib/db.

Do NOT apply any database migration yet.

## 5. FIX C — API CLIENT COOKIE CREDENTIALS

Update:

lib/api-client-react/src/custom-fetch.ts

Use:

credentials: options.credentials ?? "include"

Preserve explicit per-request overrides.

This prepares the client for HTTP-only cookie sessions in Phase 2.

## 6. FIX D — VERSIONED MIGRATION SCRIPT

Inspect:

scripts/post-merge.sh

Replace the unsafe automatic schema push with versioned migration execution:

pnpm --filter @workspace/db migrate

Ensure this is appropriate for the actual deployment hook and requires DATABASE_URL_UNPOOLED where configured.

Do not automatically execute it against an unverified database.

## 7. TESTING

Run:

pnpm.cmd -w run typecheck:libs

pnpm.cmd --filter @workspace/api-server run build

pnpm.cmd --filter @workspace/craftofy run build

Verify:

- Drizzle generate succeeds.
- Drizzle check succeeds.
- Snapshot constraints and triggers are present in reviewed SQL.
- API client credentials behavior is correct.
- No new TypeScript errors.
- The 14 existing TS7016 errors are not modified or suppressed.

Do not apply Neon migrations.

## 8. STRICT NON-GOALS

Do not:

- Modify 3D/AI components.
- Implement Authentication.
- Add Photo Sphere Viewer.
- Change frontend UI.
- Install unrelated packages.
- Modify main, development or backup-branch.
- Delete existing files or cleanup backups.
- Change the 14 legacy TS7016 errors.
- Expose secrets.

## 9. GIT CHECKPOINTS

Stay on:

feature/backend-db-foundation-v2

Create clear commits for:

1. Neon direct migration connection and migration script.
2. Snapshot constraints and PostgreSQL triggers.
3. API client credentials.

Push ONLY this feature branch.

Never force-push.

## 10. FINAL REPORT

Append a section to:

Audit/PHASE_1_IMPLEMENTATION_REPORT.md

Title:
Post-Review Blocker Fixes

Document:

- Exact files modified.
- Constraint and trigger design.
- Migration filename.
- Test results.
- Commit hashes.
- Push status.
- Confirmation no database migration was applied.
- Confirmation protected branches remain untouched.

Complete these fixes only.

Do not start Phase 2.
