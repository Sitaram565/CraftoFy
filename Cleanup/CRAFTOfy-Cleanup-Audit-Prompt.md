# CRAFTOFY — STRICT READ-ONLY DUPLICATE & UNNECESSARY FILE VERIFICATION AUDIT

You are performing a STRICT READ-ONLY Pre-Cleanup Verification Audit for CraftoFy.

**Project Path:**
`E:\craftofy-development\craftofy`

## PRIMARY OBJECTIVE

Identify duplicate, unused, obsolete, legacy, redundant, and potentially unnecessary project files and folders.

The objective is to reduce unnecessary project files, repository clutter, and storage usage WITHOUT breaking any existing functionality, development workflow, build process, or future planned architecture.

This is an investigation and verification task ONLY.

**No deletion or cleanup will be performed during this task.**

The project owner will review your findings first and will provide a separate explicit deletion instruction later.

---

## 1. ABSOLUTE READ-ONLY RULES

1. DO NOT delete, rename, move, modify, overwrite, or create any project file.
2. DO NOT create `CLEANUP_VERIFICATION_REPORT.md` or any other report file.
3. DO NOT create temporary files, backup files, scripts, logs, or other artifacts.
4. DO NOT install, uninstall, update, or remove dependencies.
5. DO NOT modify package.json, lockfiles, configuration files, source code, assets, or Git files.
6. DO NOT run cleanup commands such as `rm`, `del`, `rmdir`, `Remove-Item`, or equivalent destructive operations.
7. DO NOT execute Git checkout, reset, clean, stash, commit, merge, or push operations.
8. DO NOT modify database, APIs, storage, environment variables, or deployment configuration.

**The only permitted activities are read-only file inspection, targeted searches, reference tracing, metadata inspection, and reporting findings in the existing Antigravity chat.**

Follow all rules in:

`Audit/AUDIT_RULES.md`

Preserve the actual folder capitalization found in the repository.

## 2. OUTPUT LOCATION — VERY IMPORTANT

DO NOT create a Markdown report or any other file.

Display the complete verification results directly in your FINAL RESPONSE IN THIS SAME ANTIGRAVITY CHAT WHERE THIS PROMPT WAS PROVIDED.

The user must be able to identify every candidate file directly from that chat and later refer to its exact path when authorizing deletion.

For every candidate, display:

- Unique Candidate ID (C01, C02, C03...)
- Exact relative file/folder path
- Exact filename
- File size or total folder size
- Classification tier
- Evidence of usage or non-usage
- Exact references and search results
- Deletion risk
- Dependencies or companion files
- Expected impact on project commands
- Final recommendation

Do not provide only a summary or say that a report has been saved somewhere.

**Every candidate's actual filename and complete path must be visible in the chat response.**

## 3. CREDIT-SAVING INVESTIGATION RULES

Start directly from the already identified candidates in:

- `Audit/AUDIT_PART_5_REPORT.md` — Section 15
- `Audit/REFERENCE_VS_CURRENT_TECHNOLOGY_DECISION.md` — Section 31

Also perform a limited targeted check for other obvious duplicates or unnecessary files inside:

- Root project directory
- `artifacts/`
- `lib/`
- `scripts/`

Do not unnecessarily repeat the five previous audit phases.

Do not reread complete audit reports when only the specified candidate sections are needed.

Do not repeatedly search the same files.

### EXCLUDED DIRECTORIES

Never recursively scan:

- `node_modules/`
- `node_modules/.pnpm/`
- `.pnpm-store/`
- `.git/`
- `dist/`
- `build/`
- `out/`
- `coverage/`
- `.cache/`
- `.next/`
- `.turbo/`
- Other generated or temporary directories.

Do not read the full contents of:

- `pnpm-lock.yaml`
- `package-lock.json`
- `yarn.lock`

Inspect only relevant package metadata, scripts, workspace configuration, and specific dependency entries.

Do not inspect third-party package internals.

CraftoFy's own application source and package source code must NOT be excluded merely because they are inside `artifacts/` or `lib/`.

## 4. PROTECTED DO-NOT-DELETE LIST

The following are protected and must always be classified as:

**TIER 4 — DO NOT DELETE**

### A. Active Application Components

Especially:

- `artifacts/craftofy/src/components/ui/Loading.jsx`
- `artifacts/craftofy/src/components/ui/NotFound.jsx`
- `artifacts/craftofy/src/components/error-boundary.tsx`

Also protect all components currently connected to active application routes and flows.

### B. Backend, Database & API Scaffolding

Protect:

- `artifacts/api-server/`
- `lib/db/`
- `lib/api-spec/`
- `lib/api-zod/`
- `lib/api-client-react/`

These are required or planned for the development roadmap.

### C. Audit Documentation

Protect ALL files inside the actual Audit documentation directory.

### D. Planned or Active Dependencies

Do not recommend removing these dependencies merely because a simple import search does not find them:

- react
- react-dom
- react-router-dom
- three
- @react-three/fiber
- @react-three/drei
- @tanstack/react-query
- @workspace/api-client-react
- zod
- formik
- yup
- axios
- react-icons
- tailwindcss
- @tailwindcss/vite
- vite
- typescript
- cross-env

Dependency removal is outside the scope of this file cleanup audit.

### E. Active Files Containing Shared or Duplicated Logic

Never mark these active runtime files for deletion:

- `CustomOrder.jsx`
- `ProductDetails.jsx`
- `Visualization360.jsx`

The presence of duplicated helper logic does NOT make an active application component an unnecessary file.

### F. Other Protected Categories

Also protect:

- Root package and workspace configuration files.
- Vite and TypeScript configurations.
- Shared utility files.
- Active routes and page components.
- Existing API and frontend integration scaffolds.
- Files scheduled for future roadmap integration.
- Any file whose deletion could break application startup or existing features.

## 5. REQUIRED VERIFICATION FOR EVERY CANDIDATE

Do not declare a file unnecessary based only on its filename, age, apparent duplication, or absence of an obvious import.

For every candidate, verify the following.

### A. File Identity and Size

Record:

- Exact relative path.
- Exact filename.
- File extension.
- File size.
- For folders, total size and file count, without double-counting nested candidates.

Never infer that two files are duplicates just because their names are similar.

Compare actual contents or relevant functionality where appropriate.

### B. Import and Usage Verification

Perform targeted searches across:

- `artifacts/`
- `lib/`
- `scripts/`
- Root source/configuration files.

Check for:

- Static imports.
- Relative imports.
- Dynamic imports.
- `require()` references.
- Re-exports.
- Barrel exports.
- Aliases.
- `import.meta.glob`.
- Runtime-generated paths.
- String-based file references.
- Asset URLs.
- Public/static asset references.
- References from scripts.

Use targeted searches rather than repeatedly scanning the whole repository.

### C. Configuration and Build Reference Verification

Check relevant references in:

- Root `package.json`
- Workspace `package.json` files
- `pnpm-workspace.yaml`
- `tsconfig.json`
- `tsconfig.base.json`
- Relevant `artifacts/*/tsconfig.json`
- Relevant `artifacts/*/vite.config.ts`
- `components.json`
- `index.html`
- `.replit`
- `.gitignore`

Check relevant path aliases, especially `@assets`.

If a reference is found, record its exact location.

### D. Runtime and Development Impact

For each candidate, investigate the likely impact of its removal on:

1. `pnpm.cmd dev`
2. `pnpm.cmd run typecheck`
3. `pnpm.cmd run build`

Determine whether the file is:

- Required directly.
- Required indirectly.
- Used only during build.
- Referenced by scripts or configurations.
- Not connected to these processes.

IMPORTANT:

Do NOT execute commands that can create or modify build outputs, caches, generated files, or other project artifacts.

Do not claim that runtime/build verification was performed if you only inspected code.

Clearly distinguish:

- CODE-VERIFIED
- CONFIG-VERIFIED
- RUNTIME-TESTED (only if independently verified without modifying project state)
- INFERRED / NOT EXECUTED

### E. Companion File Verification

If a candidate belongs to a group of related components, inspect the relevant relationships.

For example, if unused `.tsx` UI components are suspected, also verify:

- `hooks/use-mobile.tsx`
- `hooks/use-toast.ts`
- `lib/utils.ts`
- `pages/not-found.tsx`
- `components.json`

Check whether removing one file would break or orphan another file.

Do not recommend isolated deletion when companion configuration or dependency updates are required.

### F. Git Safety Check

Use read-only Git status inspection if available.

Identify whether any candidate is:

- Modified.
- Untracked.
- Newly added.
- Already tracked.
- Part of an existing owner-created change.

Never recommend deleting modified or untracked files without explicit owner review.

Do not assume a clean working tree.

### G. Asset and Historical Value Verification

For `attached_assets/` and other large asset folders:

1. Inspect filenames, formats, sizes, and directory structure.
2. Search for active `@assets` aliases and filename references.
3. Check whether active application code loads the files dynamically.
4. Check whether they contain historical reference material, screen recordings, archives, mockups, or source assets.
5. Identify which files may need an external backup before any future deletion.

Relevant examples include:

- `Craftofy-Order_1786946455102.zip`
- `.mp4`
- `.jpg`
- `.png`
- `.txt`

Do not open or process every binary file unnecessarily.

A lack of runtime references does NOT prove that an asset has no historical or business value.

## 6. CLASSIFICATION SYSTEM

Assign every candidate to exactly ONE tier.

### TIER 1 — POTENTIALLY SAFE TO DELETE AFTER OWNER APPROVAL

All of the following must be established:

- No active imports.
- No dynamic imports or indirect references.
- No configuration or build references.
- No runtime asset references.
- No companion dependency.
- No identified impact on development commands.
- No unresolved Git changes.
- No known future roadmap use.
- Sufficient evidence that the file is genuinely redundant.

Even Tier 1 files must NOT be deleted during this audit.

### TIER 2 — DELETE ONLY WITH COMPANION / CONFIGURATION UPDATES

The candidate is not needed by active runtime, but deletion requires:

- Configuration changes.
- Removing paired unused files.
- Updating references.
- Resolving orphaned dependencies.
- Adjusting scripts or aliases.

List every required companion change and exact path.

Do NOT perform any of these changes.

### TIER 3 — OWNER BACKUP / DECISION REQUIRED

Examples:

- Large archives.
- Screen recordings.
- Reference videos.
- Historical mockups.
- Original design files.
- Old project exports.
- Templates such as `replit.md`.
- Files with possible historical or business value.

Even when unused by runtime, do not consider these safe for deletion without owner approval and backup decisions.

### TIER 4 — DO NOT DELETE / PROTECTED / INSUFFICIENT EVIDENCE

Include:

- Active files.
- Required configuration.
- Backend/DB/API scaffolding.
- Planned dependencies.
- Active components.
- Shared utilities.
- Files whose deletion risks application failure.
- Candidates for which verification is incomplete or inconclusive.

For uncertain candidates, explicitly write:

`INSUFFICIENT EVIDENCE — HOLD / DO NOT DELETE`

Do not force an uncertain candidate into Tier 1.

## 7. SPECIFIC KNOWN CLEANUP CANDIDATES

Investigate the previously identified candidates carefully.

### A. `attached_assets/`

Approximately 207 MB was previously reported.

Verify whether individual assets are actively referenced.

Do not recommend deleting the entire directory as one unit if it contains files with different purposes.

Provide individual candidate paths or clearly separated subfolder groups.

### B. `artifacts/mockup-sandbox/`

Check its actual code connections, imports, scripts, configurations, and historical value.

Do not assume that sandbox means unused.

### C. Suspected Unused `.tsx` UI Components

Approximately 55 files were previously suspected.

Do not blindly classify all of them as unused.

Check each candidate's:

- Exact path.
- Imports.
- Re-exports.
- Routes.
- Shared utility dependencies.
- Hooks.
- UI configuration dependencies.

Separate genuinely unused files from active or indirectly required files.

### D. Other Obvious Duplicates

Check for:

- Duplicate component copies.
- Unused source files.
- Old implementations.
- Redundant documentation or templates.
- Orphaned scripts.
- Duplicate static assets.

Do not perform broad unrelated exploration.

## 8. DISK SPACE CALCULATION

Calculate estimated reclaimable disk space for each tier.

Requirements:

- Use actual file sizes wherever possible.
- Do not double-count files nested inside candidate folders.
- Do not include protected files.
- Do not count files that are only conditionally removable as immediately reclaimable.
- Separate Tier 1 potential space from Tier 2 conditional space and Tier 3 owner-decision space.
- Tier 4 reclaimable space must be zero.
- Clearly label estimates and any size-inspection limitations.

## 9. FINAL RESPONSE FORMAT — SAME ANTIGRAVITY CHAT

Display results directly in your current response.

Do not save any report file.

### SECTION A — AUDIT SUMMARY

| Tier   | Description                       | Candidate Count | Estimated Space |
| ------ | --------------------------------- | --------------: | --------------: |
| Tier 1 | Potentially safe after approval   |                 |                 |
| Tier 2 | Requires companion/config changes |                 |                 |
| Tier 3 | Owner backup/decision             |                 |                 |
| Tier 4 | Protected/insufficient evidence   |                 |                 |

### SECTION B — COMPLETE CANDIDATE INVENTORY

List every candidate with:

| ID  | Exact Path / Filename | Size | Tier | Key Evidence | Deletion Risk |
| --- | --------------------- | ---: | ---- | ------------ | ------------- |

Do not omit exact filenames.

### SECTION C — TIER 1 DETAILS

For each Tier 1 candidate, explain why it appears removable and provide the supporting search/configuration evidence.

### SECTION D — TIER 2 COMPANION CHANGES

List exact files and configuration changes that would be required.

### SECTION E — TIER 3 BACKUP DECISIONS

List the historical assets and folders requiring owner review.

### SECTION F — PROTECTED FILES

Identify important files and folders that must remain untouched.

### SECTION G — MISSING OR INCONCLUSIVE EVIDENCE

List any candidates for which safe deletion could not be established.

### SECTION H — PROJECT SAFETY VERIFICATION

Summarize the assessed impact on:

- `pnpm.cmd dev`
- `pnpm.cmd run typecheck`
- `pnpm.cmd run build`

Clearly state which assessments are code/configuration based and which were actually tested.

### SECTION I — FINAL SAFETY CONFIRMATION

Provide explicit confirmation:

- ZERO files deleted.
- ZERO files renamed.
- ZERO files moved.
- ZERO project files modified.
- ZERO dependencies installed or removed.
- ZERO Git operations that change repository state.
- ZERO report files or temporary files created.

---

## 10. FINAL INSTRUCTION

The most important priority is preserving the working CraftoFy project.

Do not optimize for maximum deletion.

Optimize for maximum verified cleanup with minimum risk.

A file must not be recommended for removal merely because it looks old, duplicated, unused, or unnecessary.

When evidence is uncertain, preserve the file.

**STOP AFTER COMPLETING THE READ-ONLY VERIFICATION AND DISPLAYING THE FINDINGS IN THIS SAME CHAT.**

Wait for explicit owner approval before performing any cleanup or deletion.
