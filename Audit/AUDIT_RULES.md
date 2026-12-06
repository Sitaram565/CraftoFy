# CRAFTOFY — UNIVERSAL AUDIT RULES

## Mandatory Rules for Every Audit Phase

These rules apply to every audit phase, section, investigation, comparison, and report. Follow them throughout the entire audit.

---

## 1. STRICT READ-ONLY MODE

The audit is strictly READ-ONLY.

You may inspect existing project files, search source code, trace functionality, examine architecture, and perform safe read-only checks.

DO NOT:

- Create, modify, delete, rename, move, or overwrite project files.
- Fix bugs or implement features.
- Refactor or restructure code.
- Install, uninstall, upgrade, or downgrade dependencies.
- Run migrations or modify databases.
- Change configurations, environment variables, storage, APIs, or integrations.
- Change UI, styling, components, routes, or application behavior.
- Deploy, publish, commit, push, or switch Git branches.
- Perform any action that changes the existing project state.

Do not use commands that may modify project files or install dependencies.

If an investigation requires a modifying or potentially destructive action, STOP and report why it would be required. Never perform it.

## 2. REFERENCE FILE ACCESS — STRICT REQUIREMENT

The product owner may provide these visual references separately:

1. M1, M2, M3, and M4 reference videos.
2. A PDF containing 20+ ordered screenshots of the intended CraftoFy editor and its controls.
3. Current CraftoFy screen recordings showing the existing implementation.

IMPORTANT:

- These files are not automatically available in every session.
- Never claim to have watched, opened, inspected, or understood a reference unless you actually accessed and inspected it.
- For the initial repository audit, use only the written product requirements authorized in the current audit task.
- Do not invent visual details from unavailable videos, screenshots, or recordings.
- Do not complete visual reference-gap analysis without access to the relevant visual references.
- Mark the visual reference comparison as **PENDING REFERENCE FILE ACCESS**.
- Keep repository findings separate from pending visual reference comparisons.

If REFERENCE_TARGET.md is available, treat it as written reference documentation, not as proof that the original videos or screenshots have been inspected. Use it only when the current audit task authorizes it.

## 3. BOUNDED REPOSITORY EXPLORATION

This is a targeted technical investigation, not an unlimited repository search.

Follow this order:

1. Inspect the project root and a limited repository structure.
2. Identify workspace configuration and actual application packages.
3. Identify application entry points and relevant package manifests.
4. Trace existing routes and connected user flows.
5. Identify relevant source files, components, functions, and dependencies.
6. Follow actual imports, function calls, API connections, state, and data flow.
7. Inspect additional files only when necessary to verify a specific finding.

Do not recursively inspect the entire repository without a reason.

Do not repeatedly search unrelated directories for a feature that has not been found.

If a feature is not found after a reasonable, targeted search:

- Mark it **NOT FOUND IN INSPECTED SCOPE**.
- State which relevant directories or files were checked.
- Record what was not verified.
- Move to the next audit item.

Do not spend excessive time searching unrelated locations for completely absent implementations.

## 4. EXCLUDE LARGE, GENERATED, AND IRRELEVANT DIRECTORIES

Do not recursively inspect the following directories:

- node_modules/
- node_modules/.pnpm/
- .pnpm-store/
- .git/
- dist/
- build/
- out/
- coverage/
- .cache/
- .next/
- .turbo/
- temporary and generated output directories
- framework-generated files
- third-party package source and internal implementation files
- unrelated vendor or dependency directories

Also exclude equivalent dependency, cache, and generated directories when they use different names.

IMPORTANT EXCEPTION:

Do not confuse CraftoFy's own application/workspace packages with third-party installed dependencies.

For example, if packages/ or apps/ contains actual CraftoFy application source code, inspect the relevant source files when required. Do not skip an entire workspace merely because it contains the word "packages".

## 5. LARGE PACKAGE AND CONFIGURATION FILE RULES

Avoid wasting context and investigation time on repeated or very large dependency information.

### package.json

- Inspect only relevant root and application package.json files.
- Extract only what is needed: workspace identity, scripts, relevant direct dependencies, and package relationships.
- Do not repeatedly read every package.json.
- Do not inspect unrelated dependency details.

### pnpm-workspace.yaml

- Inspect only to identify actual workspace packages and their locations.
- Do not repeatedly reopen it unless new evidence requires it.

### pnpm-lock.yaml / package-lock.json / yarn.lock

- Do not read or print the entire lockfile.
- Do not perform a complete dependency/version inventory.
- Inspect a specific package entry only when a finding requires verification of its installed or resolved version.
- Avoid repeating dependency checks already completed.

### Installed packages

- Never recursively inspect installed package files.
- Do not read third-party package internals merely to understand how CraftoFy uses a dependency.
- Prefer inspecting CraftoFy's own imports, configuration, and integration code.
- Inspect dependency documentation or internals only when a specific technical issue cannot otherwise be verified.

Do not run dependency installation or package-upgrade commands during the audit.

## 6. BINARY ASSETS AND LARGE FILES

For large images, videos, PDFs, 3D models, and other binary assets:

1. Inspect filename, directory, file extension, format, and size first.
2. Do not read binary contents as ordinary text.
3. Do not open or process every asset unnecessarily.
4. Inspect representative assets when they are relevant to an audit finding.
5. Inspect detailed metadata only when required.

For GLB/GLTF assets:

- Identify available model files and their locations.
- Inspect representative files and metadata where technically possible.
- Check format, size, mesh/material/texture information when relevant.
- Do not attempt to process the complete asset library without a specific reason.

Do not mistake the existence of an asset file for proof that it is loaded or used by the application.

## 7. ENVIRONMENT SECRETS AND SECURITY

- Never reveal, print, copy, or include environment secret values in reports.
- Never expose API keys, passwords, tokens, private credentials, or database connection strings.
- Do not read .env or secret-bearing environment files.
- Do not dump environment variables.
- Do not expose sensitive information discovered accidentally.
- If secret exposure is suspected, report the file path and nature of the risk without reproducing the secret.

Inspect only safe configuration information that is necessary for the audit.

## 8. EVIDENCE-BASED FEATURE VERIFICATION

The presence of a feature in the product requirements does not prove that the feature exists in the codebase.

Never assume that:

- A visible UI means the underlying feature works.
- A button is connected to a real handler.
- A component is used in the active application flow.
- An API is functional because its URL or function exists.
- AI is real because the interface uses AI-related terminology.
- A 3D viewer is functional because a viewer component exists.
- Data is saved because a save button exists.

Trace actual implementation through relevant:

- Files and directories.
- Components and functions.
- Event handlers and state.
- Imports and connections.
- API calls and responses.
- Backend services and data sources.
- Database/storage operations.
- Persistence and displayed results.

Support important findings with exact file paths and relevant function/component names.

Never invent APIs, database tables, components, models, integrations, or functionality.

## 9. FEATURE CLASSIFICATION

Use these classifications when evaluating implementation:

- REAL — Implemented and demonstrably functional.
- PARTIAL — Some functionality exists, but important parts are incomplete.
- MOCK — Placeholder, hardcoded, simulated, or demonstration functionality.
- UNUSED — Exists in the project but is not connected to the active application flow.
- BROKEN — Exists but fails, is disconnected, or does not work as intended.
- UNKNOWN — Available evidence is insufficient to determine its actual status.

Use **NOT FOUND IN INSPECTED SCOPE** when a feature is not located after a reasonable targeted search.

This is a search finding, not proof that the feature does not exist anywhere in the repository.

Do not classify a feature as REAL merely because its UI looks complete.

## 10. FEATURE-SPECIFIC INVESTIGATION

For 3D, GLB/GLTF, rendering, panorama, hotspots, camera, walkthrough, AI, database, storage, product integrations, and other requested systems:

1. Establish whether an actual implementation exists.
2. Identify the relevant source files and connections.
3. Trace the actual implementation and data flow.
4. Identify missing, incomplete, disconnected, mocked, or broken parts.
5. Report the result using evidence.

If a feature is partially implemented, identify the missing connections.

If a feature is absent from the inspected scope, document the gap.

Do not build, simulate, or invent missing functionality.

## 11. AI AND INPUT VERIFICATION

Investigate these input types separately wherever they are included in the audit scope:

- Standard room photographs.
- Video input.
- 360-degree panorama input.
- Live room scanning.

Do not assume that supporting one input type means supporting all others.

Verify actual processing, model/API usage, input handling, output structure, error handling, and data connections.

Distinguish actual AI processing from hardcoded, mocked, or simulated results.

Verify confidence handling and user confirmation wherever implemented.

Do not claim an AI capability works without implementation evidence.

## 12. 3D, PANORAMA, AND EDITOR VERIFICATION

Verify these capabilities independently wherever relevant:

- Actual 3D rendering.
- Model loading and asset connections.
- Camera controls and viewpoints.
- Object positioning, rotation, and scaling.
- Material, texture, and color customization.
- Scene state and persistence.
- Panorama rendering and navigation.
- Hotspots and scene switching.
- Walkthrough functionality.
- Product mapping and synchronization.

Important distinctions:

- An editable 3D scene is not the same as a rendered image.
- A 360-degree panorama is not the same as an editable 3D scene.
- Rotating a panorama is not equivalent to a genuine 3D walkthrough.
- A UI control is not proof that the corresponding 3D object or material actually changes.

## 13. CONTEXT AND TIME EFFICIENCY

Preserve context, reduce unnecessary file reads, and avoid duplicated investigation.

- Prioritize existing connected functionality and actual user-facing flows.
- Prioritize critical architecture and data connections.
- Investigate relevant AI and 3D implementations.
- Examine missing target capabilities after understanding the current implementation.
- Avoid repeatedly opening the same files.
- Avoid full-file reads when a relevant function, component, or section is sufficient.
- Do not dump large directories, package lists, lockfiles, or command outputs into context.
- Reuse verified findings from earlier audit sections.
- Do not repeat an investigation unless new evidence requires it.

Prefer targeted searches and limited file ranges.

Do not spend disproportionate time or context tokens investigating unrelated code.

## 14. AUDIT CONTINUITY AND CHECKPOINTS

If the investigation becomes too large for one session:

- Create a detailed checkpoint only when explicitly authorized to save audit reports.
- Record completed audit sections and pending sections.
- Record verified findings with evidence and file paths.
- Record searches already performed to prevent duplication.
- Record unresolved questions and limitations.
- Record the next recommended audit step.

Stop safely after preparing the checkpoint.

Do not continue an oversized investigation by repeatedly expanding the scope.

Do not modify project source files to save audit findings.

## 15. REFERENCE COMPARISON — PENDING

Until the owner provides accessible visual references and authorizes comparison:

- Keep visual reference comparison marked **PENDING REFERENCE FILE ACCESS**.
- Do not claim visual matching or mismatch based on assumptions.
- Do not invent missing visual details.
- Keep current repository findings separate from future visual comparison findings.

When visual references become accessible and comparison is authorized, compare actual implementation against the relevant reference material.

## 16. RECOMMENDATION CLASSIFICATION

Where recommendations are requested, use:

- KEEP — Retain the existing implementation.
- IMPROVE — Improve an existing implementation.
- RECONNECT — Connect existing but disconnected functionality.
- REPLACE — Replace an existing implementation with evidence and reasons.
- BUILD — Develop a missing capability.

Base recommendations on verified findings, importance, dependencies, user impact, and implementation risk.

Do not recommend replacing working systems without evidence.

Preserve useful existing architecture, components, assets, and integrations wherever practical.

## 17. REPORTING AND AUDIT INTEGRITY

Every important finding should clearly communicate:

- Feature or audit area.
- Classification.
- Verified implementation status.
- Exact relevant file paths.
- Relevant component/function/API names.
- Evidence and actual data flow.
- Missing connections or limitations.
- What could not be verified and why.

Separate confirmed facts, assumptions, unresolved questions, and recommendations.

Do not exaggerate implementation quality or hide failures.

Maintain consistent classifications and conclusions across audit sections.

If new evidence changes a previous conclusion, explain the evidence and correction.

## 18. NO DEVELOPMENT DURING AUDIT

The purpose of this task is to investigate and report the existing CraftoFy implementation.

Do not begin development, implementation, bug fixing, refactoring, dependency installation, or feature simulation during the audit.

If a first development task is requested, recommend only the highest-priority evidence-supported task.

Do not execute that task.

The audit is complete only when the requested scope has been examined and its findings, gaps, and limitations have been reported honestly.
