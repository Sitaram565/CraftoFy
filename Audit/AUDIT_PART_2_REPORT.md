# CraftoFy — Technical Audit Report (Part 2/5)
## 3D System & Viewer Deep Audit

**Audit Phase:** Part 2 of 5 (Read-Only Source-Code Audit)  
**Date:** 2026-12-06  
**Status:** Complete (Part 2 scope only; Parts 3–5 pending)  
**Visual Reference Comparison Status:** **PENDING REFERENCE FILE ACCESS** (see Sections 1 & 8)

---

## 1. Audit Scope and Environment

### 1.1 Continuity & Reference Verification
- **Repository Root:** `E:\craftofy-development\craftofy` (Git reports `E:/craftofy-development/CraftoFy`)
- **Confirmed Branch:** `development` (read-only verification via `git branch --show-current`)
- **Pre-existing Working-Tree Status (`git status --short`):**
  - ` M pnpm-workspace.yaml` (pre-existing quote-style normalization noted in Part 1)
  - `?? Audit/` (contains `AUDIT_RULES.md`, empty `REFERENCE_TARGET.md`, `AUDIT_PART_1_REPORT.md`, and this new `AUDIT_PART_2_REPORT.md`)
- **Continuity Documents Read:**
  - `E:\craftofy-development\craftofy\Audit\AUDIT_RULES.md` (364 lines, 15,167 bytes)
  - `E:\craftofy-development\craftofy\Audit\REFERENCE_TARGET.md` (**0 bytes — still empty**)
  - `E:\craftofy-development\craftofy\Audit\AUDIT_PART_1_REPORT.md` (347 lines, 34,395 bytes)
- **Read-Only Verification:** Existing `Audit/` directory confirmed; `Audit/AUDIT_PART_2_REPORT.md` did not exist prior to writing. No source, config, dependency, or Part 1 files were modified.

### 1.2 Part 2 Inspection Scope
Using Part 1's handoff map, Part 2 inspected all 3D-related modules and source search hits across `artifacts/`, `lib/`, and `scripts/`:
- `artifacts/craftofy/src/pages/customorder/components/Visualization360.jsx` (897 lines)
- `artifacts/craftofy/src/pages/customorder/CustomOrder.jsx` (718 lines, specifically `ProductPreview3D` lines 105–249 & `AiScanner` lines 549–633)
- `artifacts/craftofy/src/pages/products/ProductDetails.jsx` (269 lines, specifically `ProductMesh3D` & `viewTab === '3d'`)
- `artifacts/craftofy/src/pages/customorder/components/DesignEditor.jsx` (211 lines, interface handoff into `Visualization360`)
- Targeted codebase search across `artifacts/`, `lib/`, and `scripts/` (excluding `node_modules/`, `dist/`, `build/`, `.git/`) for panorama, hotspot, walkthrough, model-loader, and WebGL patterns.

---

## 2. Executive Summary

CraftoFy **does contain a real WebGL 3D rendering pipeline** built with `three` (`0.184.0`) and `@react-three/fiber` (`9.7.0`), rather than static CSS or fake image swaps. However, the 3D implementation is **severely incomplete, architecturally disconnected from both uploaded room captures and a real 360° panorama/Marzipano tour system, and contains a critical camera-orientation bug that directly explains a completely black rendering viewport**.

Key findings:
1. **No 360° Panorama / Marzipano System Exists:** Despite naming (`Visualization360`, `"360° VIEW"`), there is **no Marzipano library, no equirectangular/cubemap panorama viewer, no multi-scene switching (`INTERIOR (1)` / `INTERIOR (2)`), no info hotspots, and no link hotspots**.
2. **No `.glb`/`.gltf` Model Loading or Texture Mapping:** All 3D objects across all three `<Canvas>` instances are hardcoded procedural Three.js primitive meshes (`boxGeometry`, `cylinderGeometry`, `planeGeometry`, etc.). Uploaded room images (`data.capturedImage`) and room dimensions (`data.length`, `data.width`, `data.height`) are never used in the 3D scene.
3. **Confirmed Black-Screen Root Cause in `Visualization360.jsx`:** `RoomShell` (`Visualization360.jsx:214-217`) omits the front wall at `z = +2.5` while `InsideCameraControls` (`lines 119-129`) and `CAM_PRESETS.front` (`line 42`) place the camera at `(0, 1.65, +2.0)` with `yaw = Math.PI` — aiming the camera **`+Z` outward away from the entire room** out of the missing front wall into an empty `bg-black` container. All 4 horizontal presets (`front`, `right`, `back`, `left`) face outward/into edges rather than inward into the room.
4. **UI-Only Controls & Disconnected Sync:** Bottom-bar `"2D FLOOR PLAN"` and `"WALKTHROUGH"` buttons just call `jumpTo('front')`; 3 of 10 left-sidebar sections (`Layout`, `Doors & Windows`, `Materials`) fall through to the furniture checklist; clicking a 3D object draws a green `SelBox` with zero transform/edit capability; `CustomOrder.jsx:612` forgets to pass `onBack` to `Visualization360`; and all wall/floor/ceiling/lighting/sofa/rug edits made in `Visualization360` are discarded when proceeding or backing out.

---

## 3. Overall 3D System Verdict

| Capability Dimension | Verdict | Explanation |
|---|---|---|
| **WebGL 3D Engine** | **REAL (Basic Procedural R3F)** | `@react-three/fiber` + `three` mount real `<canvas>` WebGL scenes in 3 places (`Visualization360`, `ProductPreview3D`, `ProductDetails`). |
| **Editable 3D Room** | **PARTIAL / PROTOTYPE** | Toggle furniture visibility and change flat material colors/light intensity on a fixed `6m × 5m × 2.8m` hardcoded living-room shell; no object move/rotate/scale, no real room dimensions, no `.glb` assets. |
| **360° Panorama / Marzipano Tour** | **NOT FOUND IN INSPECTED SCOPE** | No Marzipano or panorama sphere/tile engine exists; `360°` is purely a label on the procedural 3D room viewer. |
| **Hybrid 3D + Panorama Integration** | **NOT FOUND IN INSPECTED SCOPE** | Only the procedural Three.js room viewer exists; uploaded room photos (`capturedImage`) are never rendered inside the 3D viewer. |

---

## 4. Actual 3D Engine and Renderer Architecture

### 4.1 Declared vs. Imported vs. Initialized Dependencies
- `three` (`^0.184.0` in `artifacts/craftofy/package.json:84`, locked `0.184.0`): **Imported and initialized** via `@react-three/fiber` in `Visualization360.jsx`, `CustomOrder.jsx`, and `ProductDetails.jsx`.
- `@react-three/fiber` (`^9.6.1` in `artifacts/craftofy/package.json:80`, locked `9.7.0`): **Imported and initialized** (`Canvas`, `useFrame`, `useThree`).
- `@react-three/drei` (`^10.7.7` in `artifacts/craftofy/package.json:79`, locked `10.7.8`): **DECLARED BUT NOT CONNECTED** — **0 imports** across the entire codebase (`OrbitControls`, `Environment`, `useGLTF`, `Html`, etc. are not used).
- Panorama/asset loaders (`marzipano`, `pannellum`, `GLTFLoader`, `TextureLoader`, etc.): **NOT FOUND IN INSPECTED SCOPE**.

### 4.2 All 3 `<Canvas>` Rendering Entry Points

| Instance | File & Component | Purpose & Connection | Camera / Renderer Setup | Interactivity |
|---|---|---|---|---|
| **1. Room 3D Viewer** | `artifacts/craftofy/src/pages/customorder/components/Visualization360.jsx` (`Visualization360` -> `Scene`) | Step 5 (`viz`) of `AiScanner` inside `/custom-order` | `<Canvas shadows gl={{ toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.18, outputColorSpace: THREE.SRGBColorSpace, antialias: true }}>` inside `div.flex-1.relative.bg-black` (`line 791-792`) | Custom `InsideCameraControls` (drag look, scroll/nudge XZ translate), click-to-highlight `SelBox`, local material/toggle UI |
| **2. Manual Order Preview** | `artifacts/craftofy/src/pages/customorder/CustomOrder.jsx` (`ProductPreview3D` -> `PreviewMesh`, `lines 195–249`) | Step 6 (`Preview`) of `ManualWizard` inside `/custom-order` | `<Canvas camera={{ position: [2.2, 1.8, 2.2], fov: 45, near: 0.1, far: 50 }} shadows>` (`height: 280px`, `line 213-214`). R3F auto-calls `camera.lookAt(0,0,0)`. | **Non-interactive** — `AutoRotate` spins Y (`dt * 0.55`); reads `product`, `material`, `polish` from `ManualWizard` state. |
| **3. Catalog Product 3D** | `artifacts/craftofy/src/pages/products/ProductDetails.jsx` (`ProductDetails` -> `ProductMesh3D`, `lines 179–200`) | `"View in 3D"` tab on `/product/:id` | `<Canvas camera={{ position: [2.0, 1.6, 2.0], fov: 50, near: 0.05, far: 60 }} shadows>` (`height: 320px`, `line 180-181`). R3F auto-calls `camera.lookAt(0,0,0)`. | **Non-interactive** — `AutoRotate` spins Y (`dt * 0.45`); keyword-matches `product.title` / `product.category` from DummyJSON. |

*(Note: Verification in `artifacts/craftofy/node_modules/@react-three/fiber/dist/events-9ce18a08.esm.js:1489` confirmed R3F automatically invokes `camera.lookAt(0, 0, 0)` when `camera.position` is supplied without an explicit `rotation`, so Instances 2 and 3 aim at the origin.)*

---

## 5. Scene Creation and Rendering Flow

Inside `Visualization360.jsx`:
1. **Viewport Mount (`lines 720–801`):** Renders a `fixed inset-0 z-[999]` fullscreen shell (`document.body.style.overflow = 'hidden'`), with a top angle bar, left Room Editor sidebar, center `<div className="flex-1 relative bg-black">` containing `<Canvas>`, right Properties sidebar, and bottom action bar.
2. **Scene Graph (`Scene`, `lines 459–493`):**
   - **Lighting:** 1 `ambientLight` (`0.42 * lightBright`), 1 shadow-casting `directionalLight` (`1024×1024` shadow map at `[-2.4, 2.2, -0.8]`), plus **11 `pointLight`s inside `RoomShell`** (4 cove lights, 4 ceiling spotlights, 1 LED wall light, 2 window lights) and up to **5 additional `pointLight`s inside furniture** (3 in `Bookshelf`, 1 in `FloorLamp`, 1 per `Nightstand`).
   - **Room Architecture (`RoomShell`, `lines 193–266`):** Hardcoded `W = 6.0`, `D = 5.0`, `H = 2.8`, false ceiling `FC = 2.52`. Builds floor plane (`PlaneGeometry` + thin plank lines), **3 walls only** (back `-Z`, left `-X`, right `+X` — **front `+Z` wall omitted**), double ceiling + cove border boxes, 14 decorative wood slats, TV marble plane, vertical LED strip, left-wall glass window + curtains, and skirting strips.
   - **Furniture (`lines 271–454`):** Conditional rendering based on `active.includes(id)`: `LSofa`, `CoffeeTable`, `Armchair`, `TVWall`, `Bookshelf`, `Plant`, `FloorLamp`, `CeilingFan` (animated via `useFrame`), `DiningSet`, `Bed`, `Wardrobe`, `Nightstand` (2 instances for `'nightstand'` and `'side-table'`), and `StudyDesk`.
   - **Decor (`lines 377–394`):** `AreaRug` (`showRug`) and `WallArt` (`showArt`).
3. **Geometry & Materials:** All meshes use Three.js built-in geometric primitives (`boxGeometry`, `planeGeometry`, `cylinderGeometry`, `sphereGeometry`, `circleGeometry`, `torusGeometry`) with `meshStandardMaterial` (solid hex colors + `roughness`/`metalness`, zero textures or normal maps).

---

## 6. Camera and View Mode Audit

### 6.1 `InsideCameraControls` (`Visualization360.jsx:117–181`)
- **Camera Model:** Direct mutation of R3F's `PerspectiveCamera` (`fov: 72`, `near: 0.05`, `far: 80`), oriented via `camera.quaternion.setFromEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ'))`.
- **Drag Look:** Mouse/touch drag adjusts `yaw` (unbounded) and `pitch` (clamped `[-1.3, 1.3]` rad).
- **Wheel Zoom/Move:** `onWheel` translates `camera.position` along horizontal look direction (`dir.y = 0`), clamped to `x ∈ [-2.6, 2.6]`, `z ∈ [-2.2, 2.2]`, and **hard-resets `camera.position.y = 1.65`** (`line 165`).
- **D-Pad / `+` / `−` Overlay (`lines 804–816`):** Calls `nudge(forward, right)` (`st = 0.28` m per arrow click; `±0.70` m for `+`/`−`), clamped to the same XZ box without altering `y`.
- **Fullscreen Button (`line 814`):** Calls `document.documentElement.requestFullscreen?.()` (full document, no toggle-exit state).

### 6.2 Individual Verification of Every Camera & View Mode

| View / Control | Code Location | Behavior Verified in Code | Status | Issues / Spatial Orientation Findings |
|---|---|---|---|---|
| **Initial Camera** | `Visualization360.jsx:119,123` | `pos: [0, 1.65, 2.0]`, `yaw: Math.PI`, `pitch: -0.05` | `PARTIALLY IMPLEMENTED` (Broken default) | **Faces `+Z` (away from room)** out the missing front wall into `bg-black`! |
| **`01 Front View`** | `CAM_PRESETS.front` (`line 42`) + `jumpTo('front')` | Same as initial (`pos: [0, 1.65, 2.0]`, `yaw: Math.PI`, `pitch: -0.05`) | `PARTIALLY IMPLEMENTED` (Broken orientation) | Looks outward in `+Z` away from room; zero scene geometry is inside the frustum (see Section 11). |
| **`02 Right View`** | `CAM_PRESETS.right` (`line 43`) | `pos: [2.4, 1.65, 0]`, `yaw: -Math.PI/2`, `pitch: -0.05` | `PARTIALLY IMPLEMENTED` (Broken orientation) | Looks `+X` straight into the blank right wall `0.6m` away; room is behind camera. |
| **`03 Back View`** | `CAM_PRESETS.back` (`line 44`) | `pos: [0, 1.65, -2.1]`, `yaw: 0`, `pitch: -0.05` | `PARTIALLY IMPLEMENTED` (Broken orientation) | Looks `-Z` straight into the back wall `0.4m` away; room furniture is behind camera. |
| **`04 Left View`** | `CAM_PRESETS.left` (`line 45`) | `pos: [-2.4, 1.65, 0]`, `yaw: Math.PI/2`, `pitch: -0.05` | `PARTIALLY IMPLEMENTED` (Broken orientation) | Looks `-X` straight into the left window `0.6m` away; room furniture is behind camera. |
| **`05 Top View`** | `CAM_PRESETS.top` (`line 46`) | `pos: [0, 4.2, 0.5]`, `yaw: Math.PI`, `pitch: -1.3` | `PARTIALLY IMPLEMENTED` | True 3D camera from `y = 4.2` (above `H = 2.8` ceiling). Ceiling planes are back-face culled from above, but cove `boxGeometry` borders and spinning fan remain in the way; mouse wheel snaps `y` back to `1.65`. |
| **Left `360° View`** | `VIEW_MODES[0]` (`lines 37, 776`) | Sets `viewMode = '360'` and calls `jumpTo('front')` | `UI ONLY / PLACEHOLDER` (for 360° panorama) / `PARTIALLY IMPLEMENTED` (3D preset) | Not a panorama viewer; triggers the broken `front` camera preset. |
| **Left `Top View (3D)`** | `VIEW_MODES[1]` (`lines 38, 776`) | Sets `viewMode = 'top'` and calls `jumpTo('top')` | `PARTIALLY IMPLEMENTED` | Uses the same `CAM_PRESETS.top` 3D camera orientation (not a 2D canvas). |
| **Left `Walkthrough`** | `VIEW_MODES[2]` (`lines 39, 776`) | Sets `viewMode = 'walkthrough'` and calls `jumpTo('front')` | `UI ONLY / PLACEHOLDER` | Changes only button highlight and calls `jumpTo('front')`; identical controls to `360° View`, no WASD or collision. |
| **Bottom `2D FLOOR PLAN`** | `lines 869–872` | `{id:'360', label:'2D FLOOR PLAN'}` -> `onClick` calls `jumpTo('front')` | `UI ONLY / PLACEHOLDER` | **Completely fake label**: does NOT render a 2D floor plan; jumps to `front` 3D preset. |
| **Bottom `3D TOP VIEW`** | `lines 869–872` | Calls `jumpTo('top')` | `PARTIALLY IMPLEMENTED` | Jumps to `top` 3D camera, does not sync `viewMode` state or button highlight. |
| **Bottom `WALKTHROUGH`** | `lines 869–872` | Calls `jumpTo('front')` | `UI ONLY / PLACEHOLDER` | Permanently styled green regardless of active mode; jumps to `front` 3D preset. |
| **5 Top Thumbnails** | `VIEW_ANGLES` (`lines 48–54, 733–748`) | Renders static CSS `linear-gradient(...)` boxes | `UI ONLY / PLACEHOLDER` (thumbnails) | Thumbnails are decorative gradients, not live/rendered scene snapshots (camera jump itself is real). |

*(Note on `euler` math: In Three.js, `Euler(pitch, yaw, 0, 'YXZ')` rotates default `-Z` forward vector `(0,0,-1)` to `(-sin(yaw), 0, -cos(yaw))` horizontally, matching `InsideCameraControls`'s own `nudge` math at `lines 139–142`. Thus `yaw = Math.PI` looks `+Z`, `yaw = 0` looks `-Z`, `yaw = -π/2` looks `+X`, and `yaw = +π/2` looks `-X` — all 4 horizontal presets point away from the room center!)*

---

## 7. 360° Panorama Viewer Audit

- **Panorama Engine:** **NOT FOUND IN INSPECTED SCOPE**. Neither `marzipano`, `pannellum`, `photo-sphere-viewer`, nor any custom Three.js equirectangular `SphereGeometry` / `CubeTexture` panorama viewer exists in `artifacts/craftofy`, `artifacts/mockup-sandbox`, `lib/`, or `scripts/`.
- **Input / Asset Format:** `RoomCapture.jsx` captures a single flat image/frame (`data.capturedImage` as an ephemeral `blob:` URL), **never checks for equirectangular/2:1 panorama format**, and **`Visualization360.jsx` never reads `data.capturedImage` at all**.
- **Misleading Nomenclature:** Component name `Visualization360`, top-left title `"360° VIEW"`, and sidebar mode `"360° View"` label a procedural Three.js room mesh viewer, not a 360° panorama viewer.
- **Architectural Gap:** CraftoFy currently has **neither** a 360° panorama viewer **nor** a photo-derived 3D reconstruction; it only has a standalone procedural Three.js living-room scene.

---

## 8. Marzipano-Style Reference Comparison

> **Reference Document Notice:** `Audit/REFERENCE_TARGET.md` is **0 bytes (empty)** as of Part 2. Therefore, visual details from M1–M4 reference videos and screenshots remain **PENDING REFERENCE FILE ACCESS** per `AUDIT_RULES.md` Sections 2 & 15. The comparison below evaluates the explicit Marzipano-style requirements listed in Section 7 of the Part 2 prompt against CraftoFy's verified implementation.

| Reference Feature | Current CraftoFy Implementation | Actual Supporting Code / File Path | Functional Status | Gap / Limitation | Evidence & Confidence |
|---|---|---|---|---|---|
| **360° Panorama Viewer (Marzipano-style)** | None; `Visualization360` renders a procedural Three.js room (`<Canvas>`) | `artifacts/craftofy/src/pages/customorder/components/Visualization360.jsx` | `NOT FOUND IN INSPECTED SCOPE` | No Marzipano or equirectangular/cubemap renderer exists; `data.capturedImage` is unused. | High — full file & repo search verified 0 panorama dependencies/code. |
| **Multiple Panorama Scenes (`INTERIOR (1)`, `INTERIOR (2)`)** | Single hardcoded `RoomShell` (`6.0 × 5.0 × 2.8m`); `VIEW_ANGLES` are 5 camera angles in 1 room | `Visualization360.jsx:48-54, 193-266` | `NOT FOUND IN INSPECTED SCOPE` | Cannot load, store, or switch between multiple distinct room/panorama scenes. | High — verified single `Scene` component & static constants. |
| **Initial View Positioning (`yaw`, `pitch`, `fov`)** | Hardcoded `InsideCameraControls` defaults (`fov: 72`, `yaw: Math.PI`, `pitch: -0.05`) + `CAM_PRESETS` | `Visualization360.jsx:41-47, 119-129` | `PARTIALLY IMPLEMENTED` | Applies only to 3D `<Canvas>`, not saved per scene/project, and default `yaw: Math.PI` faces outward into black void. | High — directly inspected camera math. |
| **Info Hotspots** | Clicking furniture sets `selId` and draws translucent green `SelBox` | `Visualization360.jsx:186-188, 477-490, 798` | `NOT FOUND IN INSPECTED SCOPE` (as Info Hotspots) | No info hotspot markers, labels, tooltips, or popups exist (`selId` renders no UI info). | High — `selId` only drives `<SelBox>` visibility. |
| **Link Hotspots (Scene Switching)** | None | — | `NOT FOUND IN INSPECTED SCOPE` | No clickable scene-link markers or multi-scene graph exist. | High — full `Visualization360.jsx` read + codebase grep. |
| **View Movement & Camera Controls** | Mouse/touch yaw+pitch drag, wheel XZ move, D-pad `nudge` | `Visualization360.jsx:131-180, 804-816` | `PARTIALLY IMPLEMENTED` | Works in 3D scene after turning camera 180°, but lacks smooth inertia, WASD, collision, and panorama FOV zoom. | High — inspected event listeners. |
| **Scene Transitions** | Instant `camera.position.set` + `applyRot()` in `jumpTo` | `Visualization360.jsx:133-137, 536-539` | `NOT FOUND IN INSPECTED SCOPE` (panorama transitions) / `PARTIALLY IMPLEMENTED` (camera snap) | No animated camera tweening or crossfade transitions between scenes. | High — inspected `jumpTo`. |
| **Auto-Rotation Control** | Exists only as hardcoded `useFrame` spin in `ProductPreview3D` & `ProductDetails`; absent in `Visualization360` | `CustomOrder.jsx:109-113`; `ProductDetails.jsx:19-23` | `PARTIALLY IMPLEMENTED` | Cannot be toggled in `Visualization360` or paused in product previews. | High — inspected all 3 `Canvas` components. |
| **Connection to CraftoFy Editor State** | Reads initial `roomType`, `palette`, `placedFurniture` IDs; writes back selected IDs + `palette` only | `Visualization360.jsx:498-509, 542-549` | `PARTIALLY IMPLEMENTED` | Drops coordinates, room dimensions, uploaded image, and all 3D visual edits on save/exit. | High — inspected `initFurniture` & `handleNext`. |
| **Visual/Layout Parity with M1–M4 Videos & 20+ PDF Screenshots** | — | `Audit/REFERENCE_TARGET.md` (`0` bytes) | **PENDING REFERENCE FILE ACCESS** | `REFERENCE_TARGET.md` is empty; M1–M4 videos & PDF screenshots unavailable. | Confirmed `0`-byte file read. |

---

## 9. Walkthrough and Scene Navigation Audit

- **Walkthrough Mode (`Visualization360.jsx:39, 776, 869-871`):**
  - Clicking `Walkthrough` (left sidebar) or `WALKTHROUGH` (bottom bar) only calls `jumpTo('front')` (pointing camera out the missing front wall).
  - **No dedicated walkthrough mechanics exist:** no WASD/arrow keyboard listeners, no pointer-lock or smooth locomotion loop (`useFrame` is only used by `CeilingFan`), no collision bounds against furniture or inner structures, and no guided room-to-room path.
  - **Movement limits:** `nudge` and `onWheel` clamp camera XZ strictly to `[-2.6, 2.6] × [-2.2, 2.2]` (inside the `6.0 × 5.0m` room), and `onWheel` forces `y = 1.65`.

---

## 10. Editor-to-Viewer State Synchronization

### 10.1 Data Flow Trace (`AiScanner` ↔ `DesignEditor` ↔ `Visualization360` ↔ `CostEstimator`)
1. **`DesignEditor.jsx` -> `data` (`lines 85–104`):** Computes `placedFurniture` (`{ id, label, emoji, w, h, x, y }`), `palette`, and `style`, saved via `AiScanner`'s `updateData` (`localStorage['craftofy_ai_scanner_data']`).
2. **`data` -> `Visualization360.jsx` (`lines 498–524`):**
   - **Consumed:** `data.roomType` (fallback `'living'`; note `'kids'`, `'kitchen'`, `'pooja'`, `'outdoor'` fall back to `CATALOGS.living`!), `data.placedFurniture` **IDs only** (`initFurniture`, `lines 503-506`), and `data.palette`.
   - **Ignored:** `data.length`, `data.width`, `data.height`, `data.capturedImage`, `data.style`, `data.budget`, `data.colorPref`, and `placedFurniture[i].x/y/w/h`.
3. **Inside `Visualization360.jsx` (`lines 552–718`):**
   - **Connected local state -> 3D Scene:** `active` (toggles hardcoded furniture positions), `palette`, `wallColor`, `floorMat`, `ceilColor`, `lightTemp`, `lightBright`, `sofaMatId`, `rugColorId`, `showRug`, `showArt`.
   - **Broken/Missing `PropertiesContent` tabs:** `ROOM_EDITOR_SECTIONS` defines 10 tabs (`layout`, `walls`, `floor`, `ceiling`, `doors`, `furniture`, `decor`, `lighting`, `materials`, `plants`), **but `layout`, `doors`, and `materials` have no `case` branch** (`lines 553-718`) and render the `default:` furniture checklist!
   - **Selection (`selId`) Dead End:** Clicking a 3D furniture group toggles `selId` and displays `<SelBox>`, **but `selId` cannot trigger position, rotation, dimension, or deletion updates** — objects are locked at hardcoded coordinates.
4. **`Visualization360.jsx` -> `data` (`handleNext`, `lines 542–549`):**
   - Writes `{ placedFurniture: active.map(... { x:0, y:0, w:1.5, h:1.0 }), palette, selectedFurniture: active }` — **overwriting coordinates with `0,0` and losing `wallColor`, `floorMat`, `ceilColor`, `lightTemp`, `lightBright`, `sofaMatId`, `rugColorId`, `showRug`, `showArt`**.
5. **Broken Back Navigation (`CustomOrder.jsx:612`):**
   - `AiScanner` passes `{ onNext: goNext, data, setData }` to `Visualization360` — **omitting `onBack`**. Clicking desktop `← Back` (`line 885`) or mobile `✕` (`line 753`) calls `undefined` and does nothing.

---

## 11. Black/Blank Rendering Investigation

> **Context:** The screen recording referenced in the prompt reportedly showed a black/blank rendering area around `1:47`. Per strict read-only audit rules, this issue was investigated purely via source code without claiming runtime reproduction.

### Finding 11.1 — Outward-Facing Camera Into Missing Front Wall Over `bg-black` Container
- **Classification:** **Confirmed cause** *(directly verifiable by 3D frustum geometry in source code)*.
- **Exact Evidence:**
  - `Visualization360.jsx:791`: Canvas wrapper is `<div className="flex-1 relative bg-black">` with no `<color attach="background" />` inside `<Canvas>`.
  - `Visualization360.jsx:214-217`: `RoomShell` builds only 3 walls (`-Z`, `-X`, `+X`); **there is no front wall at `z = +HD` (`+2.5`)**. Floor and ceiling end at `z = +2.5`.
  - `Visualization360.jsx:42, 119, 123, 127`: Initial camera AND `CAM_PRESETS.front` place the camera at `(0, 1.65, +2.0)` with `fov = 72°`, `pitch = -0.05 rad` (`-2.86°`), `yaw = Math.PI`.
  - Under Three.js `'YXZ'` Euler convention, `yaw = Math.PI` aims forward along **`+Z`** (out of the room, only `0.5m` from the open front edge `z = +2.5`). At `Δz = 0.5m` forward:
    - The bottom frustum ray (`-38.86°`) is at `y = 1.65 - 0.5 * tan(38.86°) ≈ 1.25m` (above `y = 0` floor).
    - The top frustum ray (`+33.14°`) is at `y = 1.65 + 0.5 * tan(33.14°) ≈ 1.98m` (below `FC = 2.52m` ceiling).
    - Horizontal rays (`±52°` at 16:9) stay within `x ≈ ±0.64m` (inside `±3.0m` walls).
  - **Result:** On mount — and whenever clicking `01 Front View`, `360° View`, `Walkthrough`, `2D FLOOR PLAN`, or `WALKTHROUGH` (`lines 734, 776, 871`) — **zero meshes intersect the camera frustum**, producing a 100% solid black (`bg-black`) viewport.

### Finding 11.2 — Excess Point Lights / Shader Uniform Limit & WebGL Context Loss Without Error Fallback
- **Classification:** **Possible cause requiring runtime verification**.
- **Exact Evidence:**
  - `Visualization360.jsx:231-240, 250, 255-256, 335, 347, 440`: `RoomShell` + furniture mount up to **18 simultaneous `<pointLight>`s + 1 shadow-casting `<directionalLight>`**. On GPUs/drivers with lower WebGL uniform limits, shader compilation can fail silently or drop rendering to black.
  - `Visualization360.jsx:792-801`, `CustomOrder.jsx:214`, `ProductDetails.jsx:181`: None of the 3 `<Canvas>` elements attach `webglcontextlost` / `webglcontextrestored` handlers, test WebGL support, or provide a non-null `<Suspense>` fallback.
  - `artifacts/craftofy/src/main.tsx` & `src/components/error-boundary.tsx`: `ErrorBoundary` exists in `src/components/error-boundary.tsx` **but is unused** (0 imports), so any WebGL or Three.js initialization error renders nothing or crashes silently over `bg-black`.

### Finding 11.3 — Broken `onBack` Trap & `AiScanner` Step Re-mount Behavior
- **Classification:** **Possible contributing cause requiring runtime verification**.
- **Exact Evidence:** `CustomOrder.jsx:612` omits `onBack` when mounting `Visualization360`, and `Visualization360.jsx:529` locks `document.body.style.overflow = 'hidden'`. Also, `ProductPreview3D` (`CustomOrder.jsx:214`) renders inside a non-scrollable container only when `step === 5` of `ManualWizard`, and `ProductDetails.jsx:181` mounts/unmounts a `<Canvas>` each time `viewTab` toggles between `'photos'` and `'3d'`.

---

## 12. Viewer Reliability and Resource Management

- **Animation Loops:** `CeilingFan` (`Visualization360.jsx:365`), `ProductPreview3D`'s `AutoRotate` (`CustomOrder.jsx:111`), and `ProductDetails`'s `AutoRotate` (`ProductDetails.jsx:21`) run continuous `useFrame` loops regardless of visibility/idle state.
- **Repeated Re-render Allocations:**
  - `Visualization360.jsx:552` defines `PropertiesContent` as an inner function component inside `Visualization360`, causing full unmount/remount of the right-panel UI on every parent state update (including slider drags on `lightBright`), triggering repeated `<Scene>` diffs across all furniture & 18 lights.
  - `CustomOrder.jsx:115-124` (`PreviewMesh`) creates `<meshStandardMaterial>` JSX elements (`m`, `cush`) and helper closures inside render on every state update.
- **Event Listeners & DOM Cleanup:**
  - `InsideCameraControls` (`Visualization360.jsx:168-179`) registers 7 DOM/window listeners and properly removes all 7 in `useEffect` cleanup.
  - `Visualization360` (`lines 528-531`) sets `document.body.style.overflow = 'hidden'` and restores `''` on unmount.
- **GPU / WebGL Lifecycle:**
  - Relies exclusively on R3F automatic disposal of JSX primitives; no `onCreated` WebGL context-loss handling, no `preserveDrawingBuffer` or snapshot capture, no `ErrorBoundary`, and no `Loading` fallback (`<Suspense fallback={null}>`).
  - Repeatedly switching `viewTab` (`photos` ↔ `3d`) in `ProductDetails.jsx` or navigating across `ManualWizard` / `AiScanner` creates and tears down separate WebGL contexts.

---

## 13. Verified Features

- **WebGL `<Canvas>` Initialization (`VERIFIED FUNCTIONAL`):** `@react-three/fiber` + `three` initialize real WebGL rendering contexts in `Visualization360.jsx:792`, `CustomOrder.jsx:214`, and `ProductDetails.jsx:181`.
- **Procedural 3D Meshes & PBR Lighting (`VERIFIED FUNCTIONAL`):** Real Three.js meshes (`RoomShell`, 14 furniture components, `PreviewMesh`, `ProductMesh3D`) with shadow mapping (`castShadow`/`receiveShadow`), `ACESFilmicToneMapping`, `ambientLight`, `directionalLight`, and `pointLight`s.
- **Interactive Camera Look & XZ Movement (`VERIFIED FUNCTIONAL`, once rotated into room):** Mouse/touch drag adjusts `yaw`/`pitch`, and wheel / D-pad buttons translate XZ position within `[-2.6, 2.6] × [-2.2, 2.2]` (`Visualization360.jsx:131-180`).
- **Live Material / Color / Lighting Toggles in `Visualization360` (`VERIFIED FUNCTIONAL` locally):** Wall colors, floor materials, ceiling colors, sofa upholstery, rug color, overall palette, light temperature, brightness slider, rug/art toggles, and furniture presence checkboxes visibly update `<Scene>` props (`Visualization360.jsx:552-718`).
- **Auto-Rotating Product 3D Previews (`VERIFIED FUNCTIONAL`):** `ProductPreview3D` (`CustomOrder.jsx:195-249`) and `ProductDetails` 3D tab (`ProductDetails.jsx:178-201`) render auto-rotating procedural meshes synced with selected wood/polish or product category keywords.

---

## 14. Partially Implemented Features

- **Camera Angle Presets (`PARTIALLY IMPLEMENTED`):** `jumpTo` updates camera position/orientation on the live scene (`Visualization360.jsx:41-47, 536-539`), **but all 4 horizontal presets (`front`, `right`, `back`, `left`) face outward/into walls instead of the room interior**, and `top` sits above the ceiling with wheel-scroll snapping `y` down to `1.65`.
- **`ManualWizard` 3D Preview (`PARTIALLY IMPLEMENTED`):** Only 7 of 20 `PRODUCTS` have custom procedural geometry in `PreviewMesh` (`CustomOrder.jsx:125-192`); the remaining 13 render a generic cube; no user orbit/zoom controls exist.
- **`ProductDetails` 3D Viewer (`PARTIALLY IMPLEMENTED`):** Only 7 keyword buckets exist in `ProductMesh3D` (`ProductDetails.jsx:37-98`); ignores actual product photos/dimensions and offers no interactive camera rotation/zoom.
- **Editor-to-Viewer State Synchronization (`PARTIALLY IMPLEMENTED`):** Consumes only `roomType`, `palette`, and `placedFurniture` IDs on entry (`Visualization360.jsx:499-509`), ignores room dimensions and layout coordinates, and discards all wall/floor/ceiling/lighting/upholstery changes on `handleNext` (`lines 542-549`).
- **Object Selection (`PARTIALLY IMPLEMENTED`):** Clicking furniture toggles `selId` and mounts `<SelBox>` (`Visualization360.jsx:186-188, 798`), but provides no move, rotate, resize, delete, or info UI.

---

## 15. UI-Only, Mock, or Unconnected Features

- **`2D FLOOR PLAN` Bottom-Bar Button (`UI ONLY / PLACEHOLDER`):** `Visualization360.jsx:869-872` just calls `jumpTo('front')` — renders no 2D floor plan.
- **`Walkthrough` / `WALKTHROUGH` Mode Buttons (`UI ONLY / PLACEHOLDER`):** `Visualization360.jsx:776, 869-872` merely highlight a button and call `jumpTo('front')` with zero walkthrough navigation.
- **`360° View` Mode Button & `"360° VIEW"` Header (`UI ONLY / PLACEHOLDER` for 360° Panorama):** Triggers the procedural 3D room's broken `front` camera preset, not a 360° panorama viewer.
- **Top View Angle Thumbnails (`UI ONLY / PLACEHOLDER` thumbnails):** `VIEW_ANGLES` (`lines 48-54, 733-748`) display static CSS `linear-gradient(...)` swatches rather than scene previews.
- **Left Sidebar `Layout`, `Doors & Windows`, `Materials` Tabs (`UI ONLY / PLACEHOLDER`):** `ROOM_EDITOR_SECTIONS` (`lines 24-35`) lists these 3 tabs, but `PropertiesContent()` (`lines 553-718`) has no `case` for them and falls back to `Furniture in Room`.
- **`@react-three/drei` Package (`DECLARED BUT NOT CONNECTED`):** Declared in `artifacts/craftofy/package.json:79`, 0 imports anywhere in `src/`.
- **`ErrorBoundary` Component (`DECLARED BUT NOT CONNECTED`):** Defined in `src/components/error-boundary.tsx`, 0 imports anywhere in `src/`.

---

## 16. Missing Features and Technical Gaps

1. **No Marzipano / 360° Equirectangular Panorama Viewer (`NOT FOUND IN INSPECTED SCOPE`).**
2. **No Multi-Scene Storage or Switching (`INTERIOR (1)`, `INTERIOR (2)`) (`NOT FOUND IN INSPECTED SCOPE`).**
3. **No Info Hotspots or Scene-Link Hotspots (`NOT FOUND IN INSPECTED SCOPE`).**
4. **No `.glb`/`.gltf` Model Loading or Texture Asset Pipeline (`NOT FOUND IN INSPECTED SCOPE`).**
5. **Uploaded Photo/Video Input Disconnected from 3D/Panorama Viewer:** `data.capturedImage` is never rendered inside `Visualization360.jsx`.
6. **Custom Room Dimensions Disconnected:** `data.length`, `data.width`, `data.height` from `RoomDetails.jsx` are ignored by `RoomShell`'s fixed `W=6.0, D=5.0, H=2.8` constants.
7. **Broken Back Prop:** `CustomOrder.jsx:612` never passes `onBack` to `Visualization360`, leaving desktop `← Back` and mobile `✕` buttons non-functional.
8. **Missing WebGL Error Handling & Context-Loss Recovery:** Zero `ErrorBoundary`, zero `webglcontextlost` handlers, and `fallback={null}` on `<Suspense>`.
9. **Code Duplication:** `AutoRotate` and procedural furniture meshes are duplicated across `CustomOrder.jsx`, `ProductDetails.jsx`, and `Visualization360.jsx`.

---

## 17. Evidence Table with Exact File Paths

| Item / Finding | Exact File Path | Symbol / Line Range | Status Label |
|---|---|---|---|
| WebGL room `<Canvas>` & lighting config | `artifacts/craftofy/src/pages/customorder/components/Visualization360.jsx` | `Visualization360`, `Scene` (`L459-493`, `L791-801`) | `VERIFIED FUNCTIONAL` |
| Outward-facing camera presets & missing `+Z` front wall | `artifacts/craftofy/src/pages/customorder/components/Visualization360.jsx` | `CAM_PRESETS` (`L41-47`), `InsideCameraControls` (`L117-181`), `RoomShell` (`L214-217`) | `PARTIALLY IMPLEMENTED` (Confirmed black-view cause) |
| Fake `2D FLOOR PLAN` & `WALKTHROUGH` buttons | `artifacts/craftofy/src/pages/customorder/components/Visualization360.jsx` | `VIEW_MODES` (`L36-40`), bottom bar (`L868-875`), sidebar (`L775-780`) | `UI ONLY / PLACEHOLDER` |
| Static CSS gradient view thumbnails | `artifacts/craftofy/src/pages/customorder/components/Visualization360.jsx` | `VIEW_ANGLES` (`L48-54`, `L733-748`) | `UI ONLY / PLACEHOLDER` |
| Missing `layout`/`doors`/`materials` property panels | `artifacts/craftofy/src/pages/customorder/components/Visualization360.jsx` | `ROOM_EDITOR_SECTIONS` (`L24-35`), `PropertiesContent` (`L552-718`) | `UI ONLY / PLACEHOLDER` |
| Selection highlight with no edit handlers | `artifacts/craftofy/src/pages/customorder/components/Visualization360.jsx` | `SelBox` (`L186-188`), `selId` (`L510, L798`) | `PARTIALLY IMPLEMENTED` |
| Editor state loss on `handleNext` | `artifacts/craftofy/src/pages/customorder/components/Visualization360.jsx` | `initFurniture` (`L503-506`), `handleNext` (`L542-549`) | `PARTIALLY IMPLEMENTED` |
| Missing `onBack` prop passed to `Visualization360` | `artifacts/craftofy/src/pages/customorder/CustomOrder.jsx` | `AiScanner` (`L612`) vs `Visualization360` (`L498, L753, L885`) | `PARTIALLY IMPLEMENTED` (Broken exit) |
| Manual order 3D procedural preview | `artifacts/craftofy/src/pages/customorder/CustomOrder.jsx` | `AutoRotate`, `PreviewMesh`, `ProductPreview3D` (`L109-249`) | `PARTIALLY IMPLEMENTED` |
| Catalog product 3D tab | `artifacts/craftofy/src/pages/products/ProductDetails.jsx` | `AutoRotate`, `ProductMesh3D`, `viewTab` (`L19-99, L178-201`) | `PARTIALLY IMPLEMENTED` |
| `@react-three/drei` dependency | `artifacts/craftofy/package.json` | `"@react-three/drei": "^10.7.7"` (`L79`) | `DECLARED BUT NOT CONNECTED` |
| Unused `ErrorBoundary` | `artifacts/craftofy/src/components/error-boundary.tsx` | `ErrorBoundary` (`L67-106`) | `DECLARED BUT NOT CONNECTED` |
| Marzipano / panorama / hotspots / `.glb` loaders | `artifacts/`, `lib/`, `scripts/` | Repo-wide search (`0` hits) | `NOT FOUND IN INSPECTED SCOPE` |
| Visual target comparison (`REFERENCE_TARGET.md`) | `Audit/REFERENCE_TARGET.md` | `0` bytes (empty file) | `UNKNOWN — NEEDS VERIFICATION` (**PENDING REFERENCE FILE ACCESS**) |

---

## 18. Recommended Future Work — Prioritized, No Code Changes

1. **`CRITICAL` — Fix `Visualization360` Camera Yaw Presets, Missing Front Wall & Black-Screen Causes:**
   - *Why it matters:* Today the viewer literally initializes facing out an open void into `bg-black`, rendering a completely black viewport on load and on `01 Front View` / `360°` / `Walkthrough` / `2D Floor Plan` clicks.
2. **`CRITICAL` — Clarify & Architect the Hybrid 3D + 360° Panorama Experience (Pending Reference Access):**
   - *Why it matters:* `Visualization360` currently has zero panorama tour capability (no Marzipano/equirectangular scenes, no `INTERIOR (1)`/`(2)` switching, no Info/Link hotspots) and ignores the user's captured room photo. Once `REFERENCE_TARGET.md` and visual references are provided, decide whether to implement a real Marzipano/equirectangular panorama tour alongside the editable 3D scene or unify both cleanly.
3. **`CRITICAL` — Fix Missing `onBack` Prop & Persist Full 3D Scene State in `AiScanner`:**
   - *Why it matters:* Users are currently trapped in the fullscreen `Visualization360` overlay on mobile/back clicks, and all wall/floor/ceiling/lighting/sofa/rug edits are lost when proceeding to cost estimation.
4. **`HIGH` — Add WebGL Support Detection, `ErrorBoundary`, `webglcontextlost` Recovery & Light Budget Optimization:**
   - *Why it matters:* Up to 18 simultaneous `pointLight`s plus multiple unguarded `<Canvas>` instances risk shader failures or blank canvases on mobile/low-end GPUs with zero fallback UI.
5. **`HIGH` — Implement Real Object Transform / Placement Controls & Dynamic Room Dimensions:**
   - *Why it matters:* Currently `selId` only draws a translucent box, `DesignEditor` placement coordinates are thrown away, and `RoomDetails` dimensions are ignored.
6. **`HIGH` — Replace Procedural Boxes with `.glb`/`.gltf` Asset Loader Pipeline & Remove Fake UI Buttons (`2D FLOOR PLAN`, Unwired Tabs):**
   - *Why it matters:* Hardcoded `boxGeometry` furniture cannot represent real customizable CraftoFy SKUs, and fake buttons mislead users.
7. **`MEDIUM` — Refactor `PropertiesContent` Out of `Visualization360` & Deduplicate `AutoRotate` / Procedural Mesh Helpers:**
   - *Why it matters:* Eliminates unnecessary UI remounting during slider interactions and removes duplicated 3D mesh code across `CustomOrder.jsx`, `ProductDetails.jsx`, and `Visualization360.jsx`.
8. **`LOW` — Remove or Actually Utilize `@react-three/drei` (e.g., `OrbitControls`, `useGLTF`) and Live-Render View Angle Thumbnails:**
   - *Why it matters:* Eliminates dead dependency bloat and replaces misleading gradient thumbnail buttons.

---

## 19. Unresolved Questions and Runtime Verification Needs

1. **Exact Target Visual & Marzipano Behavior (`PENDING REFERENCE FILE ACCESS`):** `Audit/REFERENCE_TARGET.md` is 0 bytes; M1–M4 videos and the 20+ screenshot PDF are required to verify exact hotspot styling, scene-switching flows, and UI layout parity.
2. **Exact Cause at `1:47` in Screen Recording:** Source code proves the default `front` view renders solid black (`bg-black`) due to outward camera `yaw = Math.PI` and missing front wall; whether the `1:47` black frame in the external screen recording corresponds specifically to entering `Visualization360` / clicking `Front` / `360°` / `Walkthrough`, or to WebGL context loss / 18-light shader failure on that machine, **requires runtime verification**.
3. **Mobile & Low-End GPU Shader Limits:** Verify at runtime whether `RoomShell`'s 13–18 simultaneous `pointLight`s compile cleanly without dropping WebGL frames or context on target mobile browsers.
4. **Canvas Flex Sizing on Safari / Mobile WebViews:** Verify at runtime whether `<div className="flex-1 relative bg-black">` inside `fixed inset-0` computes non-zero canvas height across mobile Safari/Chrome address-bar changes.
5. **Context Leakage Across Repeated `ProductDetails` Tab Toggles:** Verify whether toggling `Photos` ↔ `View in 3D` repeatedly leaks GPU resources or triggers `Too many active WebGL contexts` warnings.

---

## 20. Handoff Notes for Part 3, Part 4, and Part 5

- **For Part 3 (AI, Room Analysis, Photo/Video/Live-Scan Processing & Structured Scene Data):**
  - `artifacts/craftofy/src/pages/customorder/components/RoomCapture.jsx` (photo upload, video single-frame extraction at `0.5s`, `getUserMedia` live scan, `blob:` URL storage)
  - `artifacts/craftofy/src/pages/customorder/components/RoomDetails.jsx` (optional room type, L×W×H, budget, color preference)
  - `artifacts/craftofy/src/pages/customorder/components/RoomAnalysis.jsx` (`ANALYSIS_STEPS` timers and hardcoded stats)
  - `artifacts/craftofy/src/pages/customorder/components/DesignEditor.jsx` (coordinates calculation `x`/`y` that Part 2 confirmed are discarded by `Visualization360`)
  - `artifacts/craftofy/src/pages/customorder/CustomOrder.jsx` (`STORAGE_KEY = 'craftofy_ai_scanner_data'`, `AiScanner` state flow)

- **For Part 4 (Editor, Products, Furniture, Materials, Assets & Connections):**
  - `artifacts/craftofy/src/pages/customorder/components/Visualization360.jsx` (10 editor tabs — 3 unwired; `CATALOGS` — only 4 of 8 room types mapped; `PALETTES`, `WALL_COLORS`, `FLOOR_MATS_LIST`, `CEIL_COLORS`, `SOFA_OPTS`, `RUG_OPTS`)
  - `artifacts/craftofy/src/pages/customorder/components/DesignEditor.jsx` (`FURNITURE_CATALOG`, `COLOR_PALETTES`, `STYLES`)
  - `artifacts/craftofy/src/pages/customorder/CustomOrder.jsx` (`PRODUCTS`, `SIZES`, `MATERIALS`, `POLISH_TYPES`, `EXTRAS`, `ManualWizard` — 13/20 products lack dedicated `PreviewMesh` geometry)
  - `artifacts/craftofy/src/api/productApi.js`, `src/data/categories.js`, `src/pages/products/*`, `src/pages/home/*`, `src/pages/cart/*`
  - `attached_assets/` (`Craftofy-Order_1786946455102.zip`, PNGs, JPG, MP4) and duplicate shadcn/ui `.tsx` trees in `artifacts/craftofy/src/components/ui/` vs `artifacts/mockup-sandbox/src/components/ui/`

- **For Part 5 (Backend, Database, Storage, Estimate/Order, Auth/Admin, Performance & Security):**
  - `artifacts/craftofy/src/pages/customorder/components/CostEstimator.jsx` (note `Visualization360` drops `floorMat`/`wallColor`/`sofaMatId` before reaching `CostEstimator`, and all 3 package cards display `grand`)
  - `artifacts/craftofy/src/pages/customorder/components/FinalSummary.jsx`, `CustomOrder.jsx` (`ManualWizard` submit), `src/pages/orders/MyOrders.jsx` (`localStorage` order persistence)
  - `artifacts/craftofy/src/pages/admin/AdminPanel.jsx`, `src/pages/auth/Login.jsx`, `Signup.jsx`, `Profile.jsx`
  - `artifacts/api-server/src/*`, `lib/db/src/*`, `lib/api-spec/*`, `lib/api-client-react/*`, `lib/api-zod/*`, `scripts/*`
  - Viewer/app-wide performance & reliability gaps identified in Part 2: unused `ErrorBoundary`, missing WebGL context-loss handling, high `pointLight` count, and uncleaned `blob:` URLs across reloads.
