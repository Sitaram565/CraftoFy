# CRAFTOFY — PHASE 2 IMPLEMENTATION

## Real Authentication, RBAC and User Data Isolation

PRIMARY AGENT: Codex

Repository:
E:\craftofy-development\CraftoFy

Required branch:
feature/auth-rbac-security

Base:
Latest approved development branch including Phase 1.

## 1. SAFETY AND CONTEXT

Verify:

- Correct repository.
- Correct feature branch.
- Clean starting state.
- Phase 1 merge is present.

Read:

- Phase 1 implementation report.
- Independent Phase 1 review.
- Final technical readiness report.
- Existing login, signup, profile and admin components.

Do not repeat Phase 1.

Do not modify Phase 3's 3D editor files.

## 2. MAIN OBJECTIVE

Replace the current insecure client-side authentication with real database-backed authentication and authorization.

Use existing PostgreSQL tables and Phase 1 API infrastructure.

## 3. BACKEND AUTHENTICATION

Implement under artifacts/api-server/src:

- POST /api/auth/signup
- POST /api/auth/login
- POST /api/auth/logout
- GET /api/auth/me
- PATCH /api/auth/me
- POST /api/auth/change-password

Requirements:

1. Use Node built-in crypto.scrypt with random salts.
2. Verify hashes with timingSafeEqual.
3. Never store passwords in plaintext.
4. Use random opaque session tokens.
5. Store only SHA-256 hashes of session tokens in PostgreSQL.
6. Validate session expiry on every authenticated request.
7. Rotate/create sessions safely at login.
8. Invalidate sessions on logout.
9. Set HTTP-only cookies.
10. Use Secure cookies in production.
11. Configure SameSite appropriately for the actual deployment topology, with safe configuration for cross-site deployments.
12. Never return password_hash or raw session tokens in API responses.

Public signup must ALWAYS create customer-role users.

Only an authorized environment-driven bootstrap process may create the initial admin.

Do not allow public requests to assign admin privileges.

## 4. CSRF, ORIGIN AND RATE LIMITING

CORS is not CSRF protection.

Implement origin verification for state-changing cookie-authenticated requests.

- Validate Origin against an explicit allowlist.
- Use Referer verification where appropriate.
- Reject unsafe requests with missing or disallowed origin information according to the API security policy.
- Protect POST, PATCH, PUT and DELETE.
- Add reasonable login/signup rate limits.
- Avoid leaking whether an email address exists.

Test cross-origin state-changing request rejection.

## 5. AUTHORIZATION / RBAC

Implement reusable middleware:

- requireAuth
- requireAdmin

Implement:

GET /api/orders/mine

GET /api/admin/overview

GET /api/admin/orders

PATCH /api/admin/orders/:id/status

Every customer request must be scoped to the authenticated database user ID.

A customer must never access another customer's orders.

Admin endpoints must return:

- 401 when unauthenticated.
- 403 when authenticated without admin permission.

## 6. ADMIN BOOTSTRAP

Provide an environment-driven, idempotent admin bootstrap script.

Variables:

ADMIN_EMAIL
ADMIN_PASSWORD
ADMIN_NAME

Requirements:

- Never hardcode credentials.
- Never log credential values.
- Never expose admin passwords in source or browser.
- Never let public signup create admins.
- Do not overwrite an existing administrator password on repeated bootstrap execution.

Document placeholder variables in .env.example.

## 7. FRONTEND MIGRATION

Preserve the existing design and Formik/Yup UI styling.

Update:

- App.tsx
- Login.jsx
- Signup.jsx
- Profile.jsx
- MyOrders.jsx
- AdminPanel.jsx
- NavBar.jsx / BottomNav.jsx only if required.
- A reusable authentication context or hook.

Requirements:

1. Hydrate authentication through GET /api/auth/me.
2. Gracefully handle backend offline state.
3. Remove plaintext password storage and reads from craftofy_users.
4. Remove ADMIN_USER and ADMIN_PASS constants.
5. Remove visible demo admin credentials.
6. Remove localStorage craftofy_admin access bypass.
7. Never store password/session tokens in localStorage.
8. Display the authenticated user profile from the API.
9. Scope MyOrders to the authenticated user.
10. Prevent one account from seeing another account's data.
11. Implement real change-password functionality.
12. Do not show fake 2FA or Verified badges.
13. Preserve the public storefront when signed out.

Review guest cart/draft handling carefully.

Do not automatically assign anonymous browser orders or addresses to an account without a safe ownership/consent rule.

If a persistent user-address table is required for existing Profile functionality, add an appropriately normalized table through a versioned Drizzle migration.

## 8. API CONTRACT

Update OpenAPI schemas and regenerate:

- @workspace/api-zod
- @workspace/api-client-react

Preserve existing package boundaries and use the Phase 1 credentials: include behavior.

## 9. AUTOMATED TESTS

Use Vitest.

Test:

- Password hashing/verification.
- Signup and duplicate account handling.
- Login with valid/invalid credentials.
- Session creation and expiration.
- /me authenticated/unauthenticated.
- Logout invalidation.
- Change-password behavior.
- 401 and 403 authorization.
- Customer A cannot read Customer B's orders.
- Public signup cannot create admin.
- CSRF/Origin validation.
- Rate limiting.

## 10. STRICT FILE OWNERSHIP

Allowed domains:

- artifacts/api-server/src/**
- artifacts/api-server/package.json
- lib/api-spec/**
- generated lib/api-zod/**
- generated lib/api-client-react/**
- lib/db/** only when required for user-scoped address/schema or auth support
- scripts/** for safe admin bootstrap
- Frontend auth/profile/admin files listed above.

DO NOT MODIFY:

- CustomOrder.jsx
- Visualization360.jsx
- DesignEditor.jsx
- RoomDetails.jsx
- RoomCapture.jsx
- RoomAnalysis.jsx
- CostEstimator.jsx
- FinalSummary.jsx
- ProductListPage.jsx
- ProductDetails.jsx
- Cart.jsx

These are reserved for later development phases.

## 11. TESTING

Run:

- Vitest.
- API typecheck.
- API build.
- API codegen.
- DB schema checks.
- CraftoFy package build.
- Auth browser tests.

Do not claim a test passed without executing it.

Do not weaken TypeScript strictness.

The known 14 TS7016 errors remain separate legacy issues.

## 12. GIT

Work only on:

feature/auth-rbac-security

Make meaningful checkpoint commits.

Push only this feature branch.

Do not merge into development or main.

Do not touch backup-branch.

Never stage .env.

## 13. FINAL REPORT

Create:

Audit/PHASE_2_IMPLEMENTATION_REPORT.md

Include:

- Exact files changed.
- Endpoint list.
- Authentication/session design.
- Cookie/CSRF protection.
- RBAC behavior.
- Tests and results.
- Database migrations.
- Commit hashes.
- Remaining issues.

Complete Phase 2 only.
