# CraftoFy — Technical Audit Report (Part 3/5)
## AI Room Analysis, Photo, Video & Live Scan Deep Audit

**Audit Phase:** Part 3 of 5 (Read-Only Source-Code Audit)  
**Date:** 2026-12-06  
**Status:** Complete (Part 3 scope only; Parts 4–5 pending)  
**Visual Reference Comparison Status:** **PENDING REFERENCE FILE ACCESS** (`Audit/REFERENCE_TARGET.md` is `0` bytes)

---

## 1. Audit Scope and Environment

### 1.1 Continuity & Environment Verification
- **Repository Root:** `E:\craftofy-development\craftofy` (Git reports `E:/craftofy-development/CraftoFy`)
- **Confirmed Branch:** `development` (`git branch --show-current`)
- **Pre-existing Working-Tree Status (`git status --short`):**
  - ` M pnpm-workspace.yaml` (pre-existing quote normalization)
  - `?? Audit/` (`AUDIT_RULES.md`, empty `REFERENCE_TARGET.md`, `AUDIT_PART_1_REPORT.md`, `AUDIT_PART_2_REPORT.md`, and this new `AUDIT_PART_3_REPORT.md`)
- **Required Continuity Documents Read:**
  - `E:\craftofy-development\craftofy\Audit\AUDIT_RULES.md` (364 lines)
  - `E:\craftofy-development\craftofy\Audit\REFERENCE_TARGET.md` (`0` bytes — empty)
  - `E:\craftofy-development\craftofy\Audit\AUDIT_PART_1_REPORT.md` (347 lines)
  - `E:\craftofy-development\craftofy\Audit\AUDIT_PART_2_REPORT.md` (340 lines)
- **Read-Only Verification:** Existing `Audit/` directory confirmed; `Audit/AUDIT_PART_3_REPORT.md` did not previously exist. No source, configuration, package, `.env`, or prior report files were modified or opened improperly.

### 1.2 Part 3 Inspected Scope
Using Part 1 and Part 2 handoff notes, Part 3 audited:
- `artifacts/craftofy/src/pages/customorder/CustomOrder.jsx` (`AiScanner`, `STORAGE_KEY`, lines 549–633)
- `artifacts/craftofy/src/pages/customorder/components/RoomCapture.jsx` (309 lines)
- `artifacts/craftofy/src/pages/customorder/components/RoomDetails.jsx` (131 lines)
- `artifacts/craftofy/src/pages/customorder/components/RoomAnalysis.jsx` (128 lines)
- `artifacts/craftofy/src/pages/customorder/components/DesignEditor.jsx` (211 lines)
- `artifacts/craftofy/src/pages/customorder/components/Visualization360.jsx` (input consumption & handoff boundaries)
- `artifacts/craftofy/src/pages/customorder/components/FinalSummary.jsx` (submission cleanup check)
- Targeted repo-wide search across `artifacts/craftofy/src`, `artifacts/api-server/src`, `artifacts/mockup-sandbox/src`, `lib/`, and `scripts/src/` for AI SDKs, vision/CV keywords, WebRTC/WebXR, media capture, and env references (without reading `.env` contents).

---

## 2. Executive Summary

**Verdict:** CraftoFy's "AI Room Scanner" performs **zero AI processing, zero computer vision, zero spatial/depth scanning, and zero backend/provider communication**.

What appears in the UI as an AI pipeline (`RoomCapture` → `RoomDetails` → `RoomAnalysis` → `DesignEditor` → `Visualization360`) is **purely a client-side UI simulation**:
1. `RoomCapture.jsx` acquires a single 2D JPEG/image `blob:` URL (from a photo file, a single `0.5s` video frame, or a single WebRTC camera snapshot) and stores it in React state + `localStorage['craftofy_ai_scanner_data']`.
2. `RoomDetails.jsx` presents optional form fields with the misleading badge *"Optional — AI can auto-detect"*, yet skipping `roomType` causes `DesignEditor.jsx:71` to silently default to `'living'`.
3. `RoomAnalysis.jsx` **does not even accept `setData`**, performs **no pixel reading, no HTTP call, and no inference**, runs a hardcoded **7.6-second `setTimeout` sequence** over 8 static labels, and renders **identical hardcoded metrics** (`6–8` furniture spots, `4` lighting points, `3` design options) regardless of input.
4. `Visualization360.jsx` **never reads `data.capturedImage` or `data.length`/`width`/`height`**, and discards `DesignEditor`'s computed `x`/`y` coordinates — explaining completely why every user input produces the same hardcoded room result.

---

## 3. Room Capture Architecture

**Entry Component:** `artifacts/craftofy/src/pages/customorder/components/RoomCapture.jsx` (`RoomCapture({ onNext, data, setData })`), mounted as Step 0 (`id: 'capture'`) inside `AiScanner` (`CustomOrder.jsx:608`).

- **State & Storage:** Local UI mode (`idle | camera | scanning` — note `'camera'` state is never set anywhere), `dragOver`, and `error`. Captured outputs are persisted via `AiScanner`'s `updateData` (`CustomOrder.jsx:568-574`) into `localStorage['craftofy_ai_scanner_data']` as `{ capturedImage: blobUrl, imageName: string }`.
- **Media Capture Elements:** Two hidden `<input type="file">` controls (`fileInputRef` accepting `image/*`, `videoInputRef` accepting `video/*`), one hidden `<canvas ref={canvasRef}>` for raster frame extraction, and one `<video ref={videoPreview}>` for live WebRTC camera preview.
- **No Upload / Backend / Reconstruction:** Captured blobs remain purely in browser memory (`URL.createObjectURL`) and are never uploaded via `fetch`, `axios`, `FormData`, or object storage.

---

## 4. Supported Input Types

| Input Type | UI Support in `RoomCapture.jsx` | Actual Processing Performed | Result Stored | Classification |
|---|---|---|---|---|
| **Standard Room Photos** | Drag-and-drop, `Upload Photo`, `Open Camera (Photo)` (`L243-272`) | Creates client `URL.createObjectURL(file)` (`L32`) | `{ capturedImage: 'blob:...', imageName }` | **PARTIAL** (Client preview only; no AI/upload; `blob:` breaks across reloads) |
| **Room Videos** | Drag-and-drop, `Upload Video` (`L114, L251-256`) | Seeks hidden `<video>` to `t = 0.5s`, draws 1 frame to `<canvas>`, converts to 1 JPEG blob (`L36-61`) | Single `blob:` JPEG URL (`*_frame.jpg`) | **PARTIAL / BROKEN** (Discards rest of video; no multi-frame or motion analysis) |
| **360° Panorama Input** | None | Not implemented (`NOT FOUND IN INSPECTED SCOPE`) | None | **NOT FOUND IN INSPECTED SCOPE** |
| **Live Room Scanning** | `Live Scan` button + grid overlay (`L64-108, L127-164`) | Requests 2D `getUserMedia` camera preview; `Capture Room` snaps 1 JPEG frame to `<canvas>` (`L89-102`) | Single `blob:` JPEG URL (`room_scan_<ts>.jpg`) | **MOCK** (2D snapshot masquerading as room scan; no depth/AR/WebXR/SLAM) |

---

## 5. Normal Photo Analysis

- **Capture Path (`RoomCapture.jsx:29-33, 243-248, 268-272`):** `handleImageFile(file)` checks only `!file.type.startsWith('image/')` and passes `URL.createObjectURL(file)` to `save(url, file.name)`.
- **Analysis Path (`RoomAnalysis.jsx`):** Displays `<img src={data.capturedImage} />` (`L46`) overlaid with a CSS `24px × 24px` green grid (`L50-51`). No `<canvas>` pixel extraction, EXIF parsing, Base64/Blob upload, or vision API call occurs.
- **Result:** Photo pixels are never inspected by any algorithm or model.

---

## 6. Room Video Analysis

- **Capture Path (`RoomCapture.jsx:36-61, 114, 251-256`):** `extractVideoFrame(file)` checks `!file.type.startsWith('video/')`, mounts a temporary `document.createElement('video')`, waits for `loadeddata`, seeks to `vid.currentTime = 0.5`, and on `seeked` draws **exactly one frame** to `canvasRef` and exports `image/jpeg` at quality `0.92`.
- **Technical Limitations Verified in Code:**
  1. **Zero multi-frame / temporal processing:** Video is immediately discarded (`URL.revokeObjectURL(url)` at `L57`) after extracting a single frame; no optical flow, multi-view geometry, or keyframe sampling exists.
  2. **Short video / codec failure gaps:** Videos shorter than `0.5s` or failing decode (`L60`) leave no `URL.revokeObjectURL` cleanup on error, and there is no loading spinner while waiting for `loadeddata` → `seeked`.
  3. **No downstream video analysis:** The extracted JPEG frame receives the same zero-analysis path in `RoomAnalysis.jsx` as a normal photo.

---

## 7. Live Room Scan Analysis

- **Browser APIs Inspected:** Uses `navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false })` (`RoomCapture.jsx:68-71`).
- **Absent Spatial APIs:** Repository search confirmed **0 usages** of `navigator.xr` / `XRSession` (WebXR), `MediaRecorder`, `ImageCapture`, `RTCPeerConnection`, LiDAR/depth APIs, SLAM, or third-party scanning SDKs.
- **Actual Behavior (`L89-164`):**
  - Renders a live 2D `<video>` feed with decorative green corner markers, CSS grid lines, and a pulsing `"SCANNING"` badge (`L135-147`).
  - Does **not** record video, collect continuous scan frames, measure distances, detect planes/walls/floors/ceilings/doors/windows, or generate 3D geometry.
  - Clicking `"Capture Room"` (`captureFromCamera`, `L89-102`) draws a single 2D video frame onto `<canvas>`, turns it into a JPEG `blob:` URL, and stops the camera tracks.
- **Device & Browser Fallback Gaps (`L68-85`):**
  - Does not check `if (!navigator.mediaDevices?.getUserMedia)` before calling `.getUserMedia(...)`, so non-HTTPS LAN origins or unsupported WebViews trigger a generic `TypeError` message caught at `L77-85`.
  - No fallback wizard path is linked from the error banner (user must switch to photo/video upload manually).

---

## 8. AI Provider and Model Integration

| Dimension | Audit Result | Evidence |
|---|---|---|
| **Provider / Model Name** | **NOT FOUND IN INSPECTED SCOPE** | 0 references to Gemini, OpenAI, Anthropic/Claude, HuggingFace, MiDaS, ZoeDepth, PyTorch, OpenCV, MediaPipe, TensorFlow, or ONNX across all source/manifest files. |
| **AI SDKs in `package.json`** | **NOT FOUND IN INSPECTED SCOPE** | Inspected root, `artifacts/craftofy/package.json`, and `artifacts/api-server/package.json` in Part 1 — none declared. |
| **Backend AI Endpoints** | **NOT FOUND IN INSPECTED SCOPE** | `artifacts/api-server/src/routes/index.ts` & `health.ts` serve only `GET /api/healthz`; `lib/api-spec/openapi.yaml` defines only `/healthz`. |
| **Environment / API Key Config** | **NOT FOUND IN INSPECTED SCOPE** | Source grep for `import.meta.env` and `process.env` returned only `DEV`, `BASE_URL`, `NODE_ENV`, `LOG_LEVEL`, `PORT`, `DATABASE_URL` (`.env` files not read; none present at checked root/`artifacts` paths). |
| **Execution Mode** | Client-side only (no AI execution) | `RoomAnalysis.jsx` runs strictly in-browser timers. |

---

## 9. Actual API/SDK Request Flow

**Not applicable — no AI/vision API or SDK call exists.**  
The only HTTP client call in the entire frontend (`artifacts/craftofy/src/api/productApi.js`) queries `https://dummyjson.com` for store catalog items (`axios.get`), completely unrelated to `CustomOrder` or room analysis.

---

## 10. Mock and Static Data Investigation

Tracing the complete pipeline reveals **exact structural reasons** why all user inputs produce identical results:

```
User Input (Photo / Video 0.5s frame / Live 2D snapshot)
  -> RoomCapture.jsx: save(blobUrl, imageName) -> data.capturedImage
  -> RoomDetails.jsx: optional { roomType, length, width, height, budget, colorPref }
  -> RoomAnalysis.jsx({ onNext, data })  <-- DOES NOT EVEN RECEIVE `setData`!
       ├─ Does not read `data.imageName`, pixel data, `length`, `width`, `height`, or `budget`
       ├─ Runs 8 hardcoded `setTimeout` steps (400ms start + 7,200ms total = 7.6s)
       ├─ Shows hardcoded stats: "6–8 Furniture Spots", "4 Lighting Points", "3 Design Options"
       └─ Writes ZERO analysis results back to `data`!
  -> DesignEditor.jsx({ onNext, data, setData })
       ├─ Defaults `roomType` to 'living' if user skipped RoomDetails (`L71`)
       ├─ Defaults dimensions to 15 x 12 ft if skipped (`L86-87`)
       └─ Saves static `FURNITURE_CATALOG[roomType]` + linear row coords `x/y`
  -> Visualization360.jsx({ onNext, data, setData })
       ├─ Ignores `data.capturedImage` completely
       ├─ Ignores `data.length`, `data.width`, `data.height`, `data.style`, `data.budget`, `data.colorPref`
       ├─ Discards `placedFurniture[i].x/y/w/h` (`initFurniture`, L503-506)
       └─ Renders identical hardcoded `6.0m x 5.0m x 2.8m` `RoomShell` & fixed coordinates!
```

**Root Causes Verified in Code:**
1. **`RoomAnalysis.jsx:14` omits `setData`:** `CustomOrder.jsx:610` passes `setData={updateData}`, yet `RoomAnalysis` declares `function RoomAnalysis({ onNext, data })`. It is structurally incapable of outputting AI analysis results.
2. **Hardcoded Timer Sequence (`RoomAnalysis.jsx:3-27`):** `ANALYSIS_STEPS` simulates 8 progress stages using `setTimeout` (`duration` 700–1100ms).
3. **Hardcoded Summary Stats (`RoomAnalysis.jsx:106-117`):** Always renders `{ 'Furniture Spots': '6–8', 'Lighting Points': '4', 'Design Options': '3' }`.
4. **Hardcoded Room & Furniture Fallback (`DesignEditor.jsx:71`, `Visualization360.jsx:19, 499`):** Skipping `RoomDetails` falls back to `'living'` (`15 × 12` ft in `DesignEditor`), and `Visualization360` ignores all captured images/dimensions anyway.

---

## 11. Structured Room Analysis Output

- **Real AI JSON Schema:** **NOT FOUND IN INSPECTED SCOPE**. No Zod/Yup schema or TypeScript interface exists for AI room-analysis output.
- **Detected Scene Elements Supported by AI:** **NONE.** Walls, wall coordinates, ceiling, floor, doors, windows, furniture bounding boxes, lighting sources, materials, confidence scores, warnings, and natural-language AI summaries are all absent from `RoomAnalysis.jsx`.
- **Actual `localStorage['craftofy_ai_scanner_data']` Shape Produced by User Picks:**
  - `RoomCapture.jsx:23`: `{ capturedImage: string | null, imageName: string | null }`
  - `RoomDetails.jsx:22`: `{ roomType?: string, length?: string, width?: string, height?: string, budget?: string, colorPref?: string }`
  - `RoomAnalysis.jsx`: *(writes nothing)*
  - `DesignEditor.jsx:102`: `{ placedFurniture: [{ id, label, emoji, w, h, x, y }], palette: string, style: string }`
  - `Visualization360.jsx:547`: `{ placedFurniture: [{ id, label, emoji, x:0, y:0, w:1.5, h:1.0 }], palette: string, selectedFurniture: string[] }`
  - `CostEstimator.jsx:84`: `{ selectedPackage: string, estimate: { price, subtotal, gst, package } }`

---

## 12. Room Geometry and Measurement Accuracy

| Measurement Source | Location | Behavior & Units | Verified or Estimated? | Gaps / Issues |
|---|---|---|---|---|
| **User Text Inputs** | `RoomDetails.jsx:58-76` | Three `<input type="number">` fields (`length`, `width`, `height`) labeled `(in feet, optional)` | User-entered (unverified) | No min/max/positive validation (`-10` or `0` accepted); values not validated; ignored by `Visualization360`. |
| **Hardcoded Fallback Dimensions** | `DesignEditor.jsx:86-87, 123` | `parseFloat(data.length) || 15`, `parseFloat(data.width) || 12` (feet) | Hardcoded template | Used only to space selected furniture icons along a row (`spacingX`), which `Visualization360` immediately discards. |
| **3D Room Constants** | `Visualization360.jsx:19` | `W=6.0, D=5.0, H=2.8, FC=2.52` (Three.js scene units, meters) | Hardcoded template | **Unit & geometry mismatch:** User inputs feet in `RoomDetails`, `Visualization360` hardcodes a `6m × 5m × 2.8m` room regardless of input. |
| **Camera / Depth / AI Measurement** | — | **NOT FOUND IN INSPECTED SCOPE** | None | No camera intrinsics, reference object scaling, depth map, or AR/LiDAR measurement exists. |

---

## 13. Confidence and User Confirmation

- **Confidence Values (Room Type, Objects, Dimensions):** **NOT FOUND IN INSPECTED SCOPE.**
- **Misleading Copy:** `RoomDetails.jsx:39` displays `"Optional — AI can auto-detect"` next to `Room Type`, implying automatic visual classification if left blank. In reality, leaving `roomType` blank causes `DesignEditor.jsx:71` (`const roomType = data.roomType || 'living'`) and `Visualization360.jsx:499` to silently assume **Living Room** without any detection or warning.
- **User Confirmation / Correction:** Users can manually select `roomType`, dimensions, and furniture in `RoomDetails.jsx` and `DesignEditor.jsx`, but there is no AI detection review/confirmation screen, no low-confidence warning, and no mechanism to reconcile AI guesses with user edits.

---

## 14. AI Output-to-Scene Data Flow

1. **Persistence Mechanism:** All step data resides in `AiScanner` React state (`CustomOrder.jsx:563-574`) mirrored synchronously to `window.localStorage` under key `craftofy_ai_scanner_data`. Zero remote persistence occurs.
2. **Step-by-Step Handoff & Data Loss:**
   - **Capture → Details:** `capturedImage` (`blob:` URL) and `imageName` pass cleanly in-session, **but break on page reload** because `blob:` URLs expire when the document unloads.
   - **Details → Analysis:** `data.capturedImage` is shown visually; `roomType`, `length`, `width`, `height`, `budget`, `colorPref` are ignored; `RoomAnalysis` outputs **nothing**.
   - **Analysis → DesignEditor:** Receives only what user entered in Steps 1–2. Note `ROOM_TYPES` in `RoomDetails` includes `pooja`, `kitchen`, `outdoor`, while `FURNITURE_CATALOG` in `DesignEditor.jsx:13-51` only defines `living`, `bedroom`, `dining`, `study`, `kids` (others fall back to `default`).
   - **DesignEditor → Visualization360:** `DesignEditor.jsx:91-102` writes `placedFurniture` (`x`, `y`, `w`, `h`), `palette`, and `style`. As verified in Part 2, `Visualization360.jsx` reads **only** `roomType` (4 of 8 types), `placedFurniture.map(f => f.id)`, and `palette` — **discarding `x`, `y`, `w`, `h`, `style`, `length`, `width`, `height`, `budget`, `colorPref`, and `capturedImage`**.
   - **FinalSummary Cleanup Gap (`FinalSummary.jsx:47-51`):** Submitting an AI order writes to `craftofy_custom_orders` **but never clears `craftofy_ai_scanner_data`**, causing future `/custom-order` → `AI Room Scanner` sessions to reopen the old session's stale state and expired `blob:` image.

---

## 15. External Services and Dependencies

| Service / Package | Source Reference | Integration Status | Responsibility |
|---|---|---|---|
| **AI / Vision Providers** (Gemini, OpenAI, Anthropic, etc.) | — | **NOT FOUND IN INSPECTED SCOPE** | None currently integrated. *(Note: developer IDE/CLI access to AI coding tools does not provide production API keys or quotas for CraftoFy.)* |
| **Image / Video Processing APIs** | — | **NOT FOUND IN INSPECTED SCOPE** | Client HTML5 `<canvas>` / `<video>` frame grab only (`RoomCapture.jsx`). |
| **Object Storage** | `.replit:29-30` (`[objectStorage]` `defaultBucketID`) | **DECLARED IN PLATFORM CONFIG ONLY** | No storage SDK or upload endpoint exists in app code; media stays in client `blob:` URLs. |
| **Backend API (`@workspace/api-server`)** | `artifacts/api-server/src/` | **DISCONNECTED / HEALTHZ ONLY** | Exposes only `GET /api/healthz`; no `/api/ai/*` or upload routes exist. |
| **DummyJSON Catalog API** | `artifacts/craftofy/src/api/productApi.js` | **ACTIVE (UNRELATED TO AI)** | Supplies ready-made catalog products (`https://dummyjson.com`), unused by `AiScanner`. |

---

## 16. AI/Input Performance Risks

1. **Unbounded Image & Video File Inputs (`RoomCapture.jsx:29-61`):** No max file size or resolution cap before `URL.createObjectURL` or drawing `vid.videoWidth × vid.videoHeight` onto `<canvas>` — multi-hundred-MB videos or 4K/8K images can spike browser memory.
2. **Unrevoked `blob:` Object URLs (`RoomCapture.jsx:32, 55-60, 98, 118-122`):** `clear()` (`Retake`) clears `capturedImage` without calling `URL.revokeObjectURL(...)`; video `error` (`L60`) and empty-blob (`L55`) paths also fail to revoke `url`.
3. **Orphaned `setTimeout` Chain (`RoomAnalysis.jsx:18-27`):** Only the initial `400ms` timer is stored and cleared on unmount (`L25-26`); recursive timers inside `runNext()` (`L23`) continue firing if the user navigates back mid-analysis.
4. **No Decode/Loading State During Video Extraction (`RoomCapture.jsx:36-61`):** Large local video files take noticeable time to load metadata and seek to `0.5s` with zero loading indicator.
5. **No Downscaling / Compression Before Future AI Upload:** Currently irrelevant because nothing is uploaded, but `RoomCapture.jsx` preserves full camera/video resolution blobs (`1920×1080+` or raw uploads) without normalization.

---

## 17. AI/Input Security and Privacy Risks

1. **Overly Permissive MIME Check (`RoomCapture.jsx:31, 38`):** `file.type.startsWith('image/')` permits `image/svg+xml` (active XML/SVG payloads if ever rendered unsafely or uploaded to a public bucket later).
2. **Missing `navigator.mediaDevices` Guard (`RoomCapture.jsx:68`):** Direct `.getUserMedia(...)` call fails on insecure HTTP non-localhost contexts and surfaces raw `err.message` (`L82`) to UI.
3. **Live Camera Track Leak on Fast Unmount (`RoomCapture.jsx:64-76`):** If user navigates back while `getUserMedia` permission dialog is open, the resolved `MediaStream` tracks are never stopped by the already-executed unmount cleanup (`L18`).
4. **Stale `localStorage` Retention of Room Metadata & Expired `blob:` URLs (`CustomOrder.jsx:571`, `FinalSummary.jsx:47-51`):** `craftofy_ai_scanner_data` is never cleared on order submission, leaving prior customer room inputs (`imageName`, dimensions, budget, room type) in `localStorage`.
5. **Missing Server-Side Validation & Auth:** Once a real AI backend is added, any client-side upload must be authenticated, rate-limited, size/type validated server-side, and protected from API-key exposure (`VITE_*` keys must NEVER be used for AI providers).

---

## 18. REAL / PARTIAL / MOCK / UNUSED / BROKEN / UNKNOWN Matrix

| Feature / Capability | File & Symbol | Data Source | Classification | Notes |
|---|---|---|---|---|
| **Photo File Selection / Drag-Drop** | `RoomCapture.jsx` (`handleImageFile`, `handleDrop`) | Local `File` -> `blob:` URL | **PARTIAL** | Works in-session, lacks size/MIME whitelist, leaks `blob:` URLs, breaks on reload. |
| **Open Camera (Photo) Input** | `RoomCapture.jsx:268-272` | `<input capture="environment">` | **BROKEN** (UX bug) | Mutates `capture` attribute permanently on `fileInputRef`, breaking subsequent gallery picks. |
| **Video Frame Extraction** | `RoomCapture.jsx:36-61` (`extractVideoFrame`) | Local video `t = 0.5s` -> 1 JPEG | **PARTIAL** | Extracts only 1 frame; discards rest of video; no video analysis. |
| **Live Room Scan (`getUserMedia`)** | `RoomCapture.jsx:64-108` (`startScan`, `captureFromCamera`) | 2D webcam stream -> 1 JPEG | **MOCK** (as "Room Scan") | Real 2D camera preview + 1 snapshot, but zero depth/AR/3D scan data. |
| **360° Panorama Upload / Capture** | — | — | **NOT FOUND IN INSPECTED SCOPE** | No UI or processing for equirectangular/360° inputs. |
| **Room Details Capture** | `RoomDetails.jsx` | Manual form state | **PARTIAL** | Captures user preferences, lacks validation, misleading `"AI can auto-detect"` label. |
| **AI Room Analysis** | `RoomAnalysis.jsx` (`ANALYSIS_STEPS`) | Hardcoded array + `setTimeout` | **MOCK** | Pure 7.6s timer animation with static `6–8` / `4` / `3` stats; writes nothing to `data`. |
| **AI Provider / Vision SDK / Backend** | — | — | **NOT FOUND IN INSPECTED SCOPE** | No SDK, endpoint, prompt, or env key reference exists. |
| **Design Editor Layout Generator** | `DesignEditor.jsx:85-104` (`handleNext`) | Static `FURNITURE_CATALOG` | **PARTIAL / MOCK** | Computes row coordinates (`x`,`y`) without room geometry; `Visualization360` discards them. |
| **AI Output-to-3D Scene Connection** | `Visualization360.jsx:498-509` | `data.roomType`, `placedFurniture` IDs, `palette` | **BROKEN** (mostly disconnected) | Ignores `capturedImage`, dimensions, style, coordinates; always renders fixed `6m×5m` room. |
| **Confidence / Confirmation Flow** | — | — | **NOT FOUND IN INSPECTED SCOPE** | Zero confidence values or uncertainty checks. |
| **Scan Draft Reset on Submit** | `FinalSummary.jsx:25-52` | `localStorage` | **BROKEN** | Never clears `craftofy_ai_scanner_data` after order creation. |

---

## 19. Confirmed Bugs and Technical Gaps

1. **`RoomAnalysis.jsx` is a 100% fake `setTimeout` simulation (`RoomAnalysis.jsx:3-27, 104-118`):** No AI model, no API call, no `setData` prop, identical output for every input.
2. **Expired `blob:` URLs persisted in `localStorage` (`RoomCapture.jsx:23,32,56,98`, `CustomOrder.jsx:571`):** Refreshing `/custom-order` reloads a dead `blob:` URL into `RoomCapture` and `RoomAnalysis`.
3. **`FinalSummary.jsx` never clears `craftofy_ai_scanner_data` (`FinalSummary.jsx:47-51`):** Subsequent AI scanner launches open into stale completed state and broken `blob:` image from the previous order.
4. **Sticky `capture="environment"` attribute (`RoomCapture.jsx:269`):** Clicking `Open Camera (Photo)` breaks `Upload Photo` until page refresh.
5. **Same-file re-upload bug (`RoomCapture.jsx:282-285`):** File inputs do not reset `e.target.value = ''`, blocking re-selection after `Retake`.
6. **Camera track leak if unmounted before `getUserMedia` resolves (`RoomCapture.jsx:17-19, 64-76`).**
7. **Orphaned `setTimeout` callbacks on unmount (`RoomAnalysis.jsx:20-26`).**
8. **Misleading `"AI can auto-detect"` fallback (`RoomDetails.jsx:39` vs `DesignEditor.jsx:71`):** Skipping `Room Type` silently forces `'living'`.
9. **Unit & geometry disconnect (`RoomDetails.jsx:60` vs `Visualization360.jsx:19`):** Feet entered by user are ignored by hardcoded meter constants.
10. **No `navigator.mediaDevices` availability guard (`RoomCapture.jsx:68`).**

---

## 20. Evidence Table with Exact File Paths

| Finding | Exact File Path | Function / Symbol / Lines | Status |
|---|---|---|---|
| Photo `createObjectURL` & loose MIME check | `artifacts/craftofy/src/pages/customorder/components/RoomCapture.jsx` | `handleImageFile` (`L29-33`) | **PARTIAL** |
| Single `0.5s` video frame extraction only | `artifacts/craftofy/src/pages/customorder/components/RoomCapture.jsx` | `extractVideoFrame` (`L36-61`) | **PARTIAL / BROKEN** |
| 2D `getUserMedia` camera snapshot | `artifacts/craftofy/src/pages/customorder/components/RoomCapture.jsx` | `startScan`, `captureFromCamera` (`L64-108`) | **MOCK** (as scan) |
| Sticky `capture="environment"` & unrevoked URLs | `artifacts/craftofy/src/pages/customorder/components/RoomCapture.jsx` | `clear` (`L118-122`), `L268-285` | **BROKEN** |
| Optional room inputs & `"AI can auto-detect"` | `artifacts/craftofy/src/pages/customorder/components/RoomDetails.jsx` | `RoomDetails` (`L39, L58-76`) | **PARTIAL / MOCK** (copy) |
| Timed simulation, missing `setData`, hardcoded stats | `artifacts/craftofy/src/pages/customorder/components/RoomAnalysis.jsx` | `ANALYSIS_STEPS`, `RoomAnalysis` (`L3-27, L104-118`) | **MOCK** |
| Silent `'living'` & `15×12` defaults + ignored coords | `artifacts/craftofy/src/pages/customorder/components/DesignEditor.jsx` | `DesignEditor`, `handleNext` (`L71, L85-104`) | **PARTIAL** |
| `localStorage['craftofy_ai_scanner_data']` persistence | `artifacts/craftofy/src/pages/customorder/CustomOrder.jsx` | `STORAGE_KEY`, `AiScanner` (`L560-615`) | **PARTIAL** |
| Missing scanner-draft clear on order submit | `artifacts/craftofy/src/pages/customorder/components/FinalSummary.jsx` | `handleSubmit` (`L25-52`) | **BROKEN** |
| AI SDKs / backend AI routes / WebXR / 360° inputs | `artifacts/`, `lib/`, `scripts/` | Repo-wide source & manifest search | **NOT FOUND IN INSPECTED SCOPE** |

---

## 21. Existing Capabilities to Preserve

1. **Modular 7-Step `AiScanner` Stepper Architecture (`CustomOrder.jsx:550-633`):** Clean separation between Capture, Details, Analysis, Editor, 3D View, Estimate, and Summary.
2. **`RoomCapture` Client Media Ergonomics (`RoomCapture.jsx`):** Drag-and-drop, file picker, video frame grabber mechanics (extendable to multi-keyframe sampling), and `getUserMedia` preview skeleton.
3. **Optional Room Metadata Form (`RoomDetails.jsx`):** Non-blocking UX allowing users to supply room type, dimensions, budget, and color preferences when known.
4. **Manual Order Wizard Fallback (`CustomOrder.jsx:254-547`):** Independent working alternative flow for customers ordering single custom furniture pieces without room scanning.

---

## 22. Capabilities Requiring Improvement

1. **`RoomCapture.jsx`:** Add strict file size/type allowlist (exclude SVG), fix `capture="environment"` mutation, reset file input values, revoke `blob:` URLs, guard `navigator.mediaDevices`, stop leaked camera streams on abort, and support multi-keyframe sampling for video + 360° equirectangular uploads.
2. **`RoomDetails.jsx`:** Add numeric validation + unit selector (`ft`/`m`/`cm`), remove misleading `"AI can auto-detect"` badge until real classification is wired, and allow reviewing/overriding AI-detected values *after* analysis rather than before.
3. **`AiScanner` Draft Persistence (`CustomOrder.jsx` & `FinalSummary.jsx`):** Do not persist ephemeral `blob:` URLs in `localStorage`; store uploaded asset IDs/URLs (or bounded thumbnails in IndexedDB/server storage) and clear `craftofy_ai_scanner_data` upon order submission.

---

## 23. Missing Capabilities

1. **Server-Side AI/Vision Pipeline:** No backend endpoint, vision LLM / CV model integration, prompt orchestration, or rate-limited API proxy exists.
2. **Real Structured Room Schema & Validation:** No validated JSON schema (Zod/OpenAPI) for room type, estimated vs. user-verified dimensions, walls/openings, detected furniture list, materials, lighting, or confidence scores.
3. **Multi-Input Differentiation:** Photo, video (multi-frame), 360° panorama, and live-capture paths do not have distinct processing or validation pipelines.
4. **User Confirmation / Correction Step:** No interactive step to review detected furniture, room classification, or confidence warnings before entering the editor/3D scene.
5. **Image Storage & Upload Infrastructure:** No backend multipart/presigned upload route connecting captured room media to object storage and AI analysis.

---

## 24. Recommended AI Architecture

*(Target architecture guidance only — no implementation performed during audit.)*

```
[Client: RoomCapture]
  ├─ Photo / 360° Panorama (validated MIME + size, resized client-side)
  ├─ Video (multi-keyframe sampler -> N representative frames)
  └─ Live Camera (2D guided multi-angle capture or WebXR when supported)
        │  (POST multipart / presigned upload)
        ▼
[Backend: @workspace/api-server (or dedicated Vision microservice)]
  ├─ Server-side auth, rate limit, size/MIME check, private API keys
  ├─ Store media in Object Storage (assign persistent assetId)
  ├─ Vision / Multimodal AI Model (explicitly distinguishes estimated vs measured)
  └─ Validate strict Zod / JSON Schema -> { roomType, confidence, estimatedDimensions,
       walls, openings, detectedItems[], styleSuggestions, warnings[] }
        │
        ▼
[Client: RoomAnalysis + User Confirmation Step]
  ├─ Show real progress + error/retry states (no fake fixed timers)
  ├─ Require user review/confirmation of detected roomType, items & dimensions
  └─ Hydrate DesignEditor & 3D/Panorama Viewer with validated structured scene data
```

**Important Distinctions:**
- Keep **computer-vision estimation** clearly tagged as `estimated` with confidence scores, never presenting single-photo estimates as verified physical measurements.
- Keep **detected facts** (existing furniture/walls/colors) separate from **AI design suggestions**.
- Keep all AI provider credentials strictly server-side (never `VITE_*`), and note that production API billing/quotas must be provisioned independently of any developer coding tool subscription.

---

## 25. Prioritized Future Work

1. **`CRITICAL` — Build Server-Side Room Analysis Endpoint & Vision Model Integration (`artifacts/api-server`, `lib/api-spec`):** Replaces the completely fake `RoomAnalysis.jsx` timer loop with real structured room analysis and Zod validation.
2. **`CRITICAL` — Define Canonical Structured Scene Schema & Connect Output to `DesignEditor` / `Visualization360`:** Ensures `RoomAnalysis` actually writes `setData`, and `Visualization360` consumes dimensions, image/panorama assets, and placed object transforms instead of discarding them.
3. **`HIGH` — Add User Confirmation & Confidence Review UI:** Shows AI confidence, lets users confirm/override room type, dimensions, and detected furniture before scene generation.
4. **`HIGH` — Fix `RoomCapture.jsx` & `AiScanner` Persistence Bugs:** Eliminate dead `blob:` URLs in `localStorage`, sticky `capture="environment"`, leaked `getUserMedia` streams, SVG acceptance, and stale `craftofy_ai_scanner_data` after order submit.
5. **`HIGH` — Separate Input Pipelines for Photo, Video (Multi-Frame), 360° Panorama, and Live Guided Capture:** Avoid collapsing video and live scan into a blind single-frame `0.5s` snapshot.
6. **`MEDIUM` — Implement Persistent Media Upload to Object Storage + Cleanup Lifecycle.**

---

## 26. Part 4 and Part 5 Handoff Notes

### Part 4 — Editor, Product and Asset Audit
- **Files to inspect:**
  - `artifacts/craftofy/src/pages/customorder/components/DesignEditor.jsx` (`FURNITURE_CATALOG`, `COLOR_PALETTES`, `STYLES`)
  - `artifacts/craftofy/src/pages/customorder/components/Visualization360.jsx` (all 10 editor tabs — `layout`, `walls`, `floor`, `ceiling`, `doors`, `furniture`, `decor`, `lighting`, `materials`, `plants`, `CATALOGS` coverage gaps for `kids`/`kitchen`/`pooja`/`outdoor`, material/color overrides)
  - `artifacts/craftofy/src/pages/customorder/CustomOrder.jsx` (`PRODUCTS`, `SIZES`, `MATERIALS`, `POLISH_TYPES`, `EXTRAS`, `ManualWizard` product-to-3D mapping)
  - `artifacts/craftofy/src/api/productApi.js`, `src/data/categories.js`, `src/pages/products/*`, `src/pages/home/*`, `src/pages/cart/*`
  - `attached_assets/` (`Craftofy-Order_1786946455102.zip`, PNGs, JPG, MP4) and duplicate shadcn/ui `.tsx` libraries (`artifacts/craftofy/src/components/ui/` vs `artifacts/mockup-sandbox/src/components/ui/`)
- **Questions to verify:** How product selections map to 3D models/materials, whether any `.glb`/texture assets reside inside `Craftofy-Order_1786946455102.zip`, and how much of the editor UI is functional vs duplicate/unused.

### Part 5 — Backend, Data and Final Audit
- **Files to inspect:**
  - `artifacts/craftofy/src/pages/customorder/components/CostEstimator.jsx` (package pricing card display bug + pricing math)
  - `artifacts/craftofy/src/pages/customorder/components/FinalSummary.jsx` & `CustomOrder.jsx` (order persistence to `craftofy_custom_orders`, missing `craftofy_ai_scanner_data` cleanup)
  - `artifacts/craftofy/src/pages/orders/MyOrders.jsx`, `src/pages/admin/AdminPanel.jsx`, `src/pages/auth/Login.jsx`, `Signup.jsx`, `Profile.jsx`
  - `artifacts/api-server/src/*`, `lib/db/src/*`, `lib/api-spec/*`, `lib/api-client-react/*`, `lib/api-zod/*`, `scripts/*`
- **Questions to verify:** Authentication/admin security (`localStorage` credentials/users), cost calculation accuracy, DB schema readiness for projects/scans/orders/assets, and app-wide performance/security consolidation.
