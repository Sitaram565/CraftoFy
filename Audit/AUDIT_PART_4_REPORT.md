# CraftoFy — Technical Audit Report (Part 4/5)
## Editor, Product Catalog & 3D Asset Audit

**Audit Phase:** Part 4 of 5 (Read-Only Source-Code & Asset Metadata Audit)  
**Date:** 2026-12-06  
**Status:** Complete (Part 4 scope only; Part 5 pending)  
**Visual Reference Comparison Status:** **PENDING REFERENCE FILE ACCESS** (`Audit/REFERENCE_TARGET.md` is `0` bytes)

---

## 1. Part 4 Scope and Inspection Limits

### 1.1 Continuity & Repository Verification
- **Repository Root:** `E:\craftofy-development\craftofy` (Git reports `E:/craftofy-development/CraftoFy`)
- **Confirmed Branch:** `development` (`git branch --show-current`)
- **Pre-existing Working-Tree Status (`git status --short`):**
  - ` M pnpm-workspace.yaml` (pre-existing quote normalization)
  - `?? Audit/` (`AUDIT_RULES.md`, empty `REFERENCE_TARGET.md`, `AUDIT_PART_1_REPORT.md`, `AUDIT_PART_2_REPORT.md`, `AUDIT_PART_3_REPORT.md`, and this new `AUDIT_PART_4_REPORT.md`)
- **Prior Reports & References Read:** `Audit/AUDIT_RULES.md`, `Audit/REFERENCE_TARGET.md` (`0` bytes), `Audit/AUDIT_PART_1_REPORT.md`, `Audit/AUDIT_PART_2_REPORT.md`, and `Audit/AUDIT_PART_3_REPORT.md`.
- **Read-Only Verification:** Existing `Audit/` directory confirmed; `Audit/AUDIT_PART_4_REPORT.md` did not exist prior to creation. No application source files, configs, packages, assets, or earlier reports were modified or deleted.

### 1.2 Part 4 Inspected Files & Metadata Checks
- **Catalog, Storefront & Cart:** `artifacts/craftofy/src/api/productApi.js`, `src/data/categories.js`, `src/pages/products/{ProductListPage.jsx, ProductCard.jsx, ProductDetails.jsx}`, `src/pages/home/{CategorySection.jsx, FeaturedProducts.jsx}`, `src/pages/cart/{Cart.jsx, CartItem.jsx, OrderSummary.jsx}`.
- **Editor & Customizer:** `artifacts/craftofy/src/pages/customorder/CustomOrder.jsx`, `components/{DesignEditor.jsx, Visualization360.jsx}` (reusing Parts 1–3 findings without redundant deep-auditing of WebGL internals).
- **Assets & UI Duplication:** `artifacts/craftofy/public/*`, `artifacts/craftofy/src/craftofy_logo.png`, `attached_assets/*` (metadata, image dimensions, and `tar -tf` archive table-of-contents inspection on `Craftofy-Order_1786946455102.zip` without extracting), and SHA256/content comparison between `artifacts/craftofy/src/components/ui/` and `artifacts/mockup-sandbox/src/components/ui/`.
- **Limitations:** Static code and metadata inspection only; runtime DummyJSON network calls and UI interaction flows were not executed.

---

## 2. Editor Architecture and Relevant Components

CraftoFy does **not** have a unified editor. Instead, customization and editing are split across **three disconnected UI modules**:

1. **`DesignEditor.jsx` (`artifacts/craftofy/src/pages/customorder/components/DesignEditor.jsx`, 211 lines):** Step 4 of `AiScanner`. A 2D checklist screen for selecting furniture IDs (`FURNITURE_CATALOG`), 1 of 6 `STYLES`, and 1 of 5 `COLOR_PALETTES`. Generates flat row coordinates (`x`, `y`) that `Visualization360.jsx` immediately discards.
2. **`Visualization360.jsx` (`artifacts/craftofy/src/pages/customorder/components/Visualization360.jsx`, 897 lines):** Step 5 of `AiScanner`. A fullscreen (`fixed inset-0 z-[999]`) Three.js editor with 10 left-sidebar section buttons (`ROOM_EDITOR_SECTIONS`), 3 `VIEW_MODES`, 5 `VIEW_ANGLES`, and a right-hand `PropertiesContent` panel.
3. **`ManualWizard` (`artifacts/craftofy/src/pages/customorder/CustomOrder.jsx`, lines 16–547):** Standalone 7-step form (`PRODUCTS`, `SIZES`, `MATERIALS`, `POLISH_TYPES`, `EXTRAS`) with a non-interactive `ProductPreview3D` canvas (`lines 195–249`).

---

## 3. Editor Feature Audit

| Feature Area | File & Component | State Source | Event Handler | Effect on 3D Scene | Persists Across Steps / Reload? |
|---|---|---|---|---|---|
| **Pre-3D Furniture / Style / Palette Picker** | `DesignEditor.jsx` | Local `selected`, `palette`, `style` | `toggle`, `handleNext` (`L81-104`) | Passes IDs + `palette` only (`x`/`y`/`style` ignored by `Visualization360`) | Written to `localStorage['craftofy_ai_scanner_data']` |
| **Wall Color** | `Visualization360.jsx:554-567` | Local `wallColor` | `setWallColor(w.hex)` | Updates `RoomShell` 3 wall meshes (`L194, 215-217`) | **NO** — lost on `handleNext` & reload |
| **Floor Material** | `Visualization360.jsx:568-583` | Local `floorMat` | `setFloorMat(m.id)` | Flat hex color change via `FLOOR_COLOR_MAP` (`L84-86`) | **NO** — lost on `handleNext` & reload |
| **Ceiling Color** | `Visualization360.jsx:584-598` | Local `ceilColor` | `setCeilColor(c.hex)` | Updates ceiling, cove & skirting flat hex (`L196, 219-229`) | **NO** — lost on `handleNext` & reload |
| **Main Sofa / Palette / Rug (`Furniture` tab)** | `Visualization360.jsx:599-639` | Local `sofaMatId`, `palette`, `rugColorId` | `setSofaMatId`, `setPalette`, `setRugColorId` | Updates scene palette/sofa/rug colors (`L460-467`) | Only `palette` saved in `handleNext` (`L547`) |
| **Lighting Temp & Brightness** | `Visualization360.jsx:640-670` | Local `lightTemp`, `lightBright` | `setLightTemp`, `setLightBright` | Adjusts `ambientLight` & `directionalLight` (`L462-472`; 16 `pointLight`s ignore it) | **NO** — lost on `handleNext` & reload |
| **Decor (`Area Rug`, `Wall Art`)** | `Visualization360.jsx:686-700` | Local `showRug`, `showArt` | `setShowRug`, `setShowArt` | Mounts/unmounts `AreaRug` & `WallArt` (`L475-476`) | **NO** — lost on `handleNext` & reload |
| **Plants Toggle** | `Visualization360.jsx:671-685` | Local `active` | `toggleItem('plant')` | Mounts/unmounts fixed `Plant` at `[2.55,0,-2.05]` | Saved as ID in `placedFurniture` (`L543-547`) |
| **Furniture Add/Remove Checklist** | `Visualization360.jsx:701-716` | Local `active` | `toggleItem(item.id)` | Only reachable via `default:` fallthrough of **broken** tabs (`layout`, `doors`, `materials`)! | Saved as IDs with `{x:0, y:0, w:1.5, h:1.0}` |
| **Manual Product / Material / Polish** | `CustomOrder.jsx:254-547` | Local `ManualWizard` `state` | `set(k, v)` | Updates `ProductPreview3D` color/roughness (`L115-193`); ignores `size` & `extras` | Saved on final order submit only |

---

## 4. Room and Structure Editing Findings

- **`Layout` (`Visualization360.jsx:25`):** **MOCK / BROKEN FALLTHROUGH.** `PropertiesContent()` (`L552-718`) has no `case 'layout'`, so clicking `Layout` renders the `Furniture in Room` toggle checklist (`default:`). Users cannot edit room shape, room dimensions (`W=6.0, D=5.0, H=2.8` hardcoded at `L19`), or floor-plan layout.
- **`Walls` (`L26, 554-567`):** **PARTIAL.** Flat paint color picker only (6 swatches + reset); cannot move/add/delete walls, apply wallpaper/textures, or create the missing `+Z` front wall (`L214-217`).
- **`Floor` (`L27, 568-583`):** **PARTIAL.** Selecting `Light Oak`, `Dark Walnut`, `Marble`, `Light Tile`, or `Carpet` updates only a flat hex color (`FLOOR_COLOR_MAP`, `L84-86`) while `roughness: 0.62` (`L202`) stays identical for carpet and marble.
- **`Ceiling` (`L28, 584-598`):** **PARTIAL.** Flat color picker only (`3` off-white/cream swatches); cove height (`FC=2.52`) and spotlights cannot be edited.
- **`Doors & Windows` (`L29`):** **MOCK / BROKEN FALLTHROUGH.** No `case 'doors'` exists in `PropertiesContent()`, falling through to `Furniture in Room`. No door mesh exists anywhere in `RoomShell`; the single window + curtains (`L252-259`) are permanently hardcoded on the `-X` wall.

---

## 5. Furniture Manipulation Findings

- **Critical Navigation Bug on Default `Furniture` Tab (`Visualization360.jsx:511, 599-639, 701-716`):**
  - `leftSection` defaults to `'furniture'` (`L511`), whose `case 'furniture'` (`L599`) renders **Main Sofa / Overall Palette / Rug Color** material swatches — **not** the furniture-in-room selector (`default:`, `L701-716`). Thus, the only way users reach the furniture visibility checklist is by clicking one of the three broken tabs (`Layout`, `Doors & Windows`, `Materials`)!
- **Zero Spatial Manipulation (`NOT FOUND` / `BROKEN`):**
  - All 14 furniture components in `Scene` (`L477-490`) render at hardcoded world coordinates (`LSofa` `[-0.7,0,-1.55]`, `Bed` `[0,0,-1.1]`, `Wardrobe` `[-2.05,0,-2.0]`, etc.).
  - Clicking a furniture group calls `onSel(id)` -> `setSelId` -> renders translucent green `<SelBox>` (`L186-188, 798`), **with zero UI or handler to move, drag, rotate, scale, swap model variant, or delete the selected item**.
- **Cross-Room Catalog Dropouts (`DesignEditor.jsx` vs `Visualization360.jsx`):**
  - `DesignEditor.jsx` offers `dresser` (bedroom), `sideboard` & `display` (dining), `table` & `chair` (default), `kids-bed` (kids).
  - `Visualization360.jsx`'s `Scene` (`L477-490`) has **zero mesh components** for `dresser`, `sideboard`, `display`, `table`, `chair`, or `kids-bed`, and `CATALOGS` (`L91-112`) omits `kids`, `kitchen`, `pooja`, and `outdoor` (all fall back to `living` at `L500`), silently dropping user selections.

---

## 6. Material, Color and Lighting Findings

- **Flat Procedural PBR Colors Only:**
  - `Visualization360.jsx`: `wallColor`, `floorMat`, `ceilColor`, `sofaMatId`, `rugColorId`, and `palette` alter `color` hex props on `meshStandardMaterial`. Surface properties (`roughness`, `metalness`) are static per mesh, and zero texture maps are used.
  - `ManualWizard` (`CustomOrder.jsx:106-124`): `WOOD_COLORS` + `POLISH_CFG` (`roughness` 0.15–0.92, `metalness` 0.0–0.1) genuinely update `PreviewMesh` material color and shininess. However, `PreviewMesh` has no wood-grain textures, and `POLISH_TYPES` includes `'laminate'`/`'distress'`/`'color'` which only adjust flat color/roughness without any custom color picker for `'Solid Color Paint'`.
- **Lighting (`Visualization360.jsx:462-472, 640-670`):**
  - `lightTemp` and `lightBright` update `ambientLight` and `directionalLight`, but all 16 `pointLight`s (`RoomShell` cove/spots/window/LED + `Bookshelf` + `FloorLamp` + `Nightstand`) use hardcoded intensities and colors (`#FFD060`, `#FFE8C0`, etc.) unaffected by the `Lighting` panel!
- **Unwired `Materials` Tab (`Visualization360.jsx:33`):** `ROOM_EDITOR_SECTIONS` defines `Materials`, but `PropertiesContent()` has no `case 'materials'`, falling through to `Furniture in Room`.

---

## 7. Camera/View Control Connections

*(Building on Part 2's WebGL camera audit without repeating frustum math):*
- Top thumbnail bar (`VIEW_ANGLES`, `L733-748`) and left-sidebar `VIEW_MODES` (`L775-780`) mutate `activeAngle` / `viewMode` state and call `jumpTo(angle)` (`L536-539`), invoking `controlRef.current?.jumpTo(CAM_PRESETS[angle])`.
- Bottom bar (`L868-875`) buttons (`2D FLOOR PLAN`, `3D TOP VIEW`, `WALKTHROUGH`) bypass `viewMode` state entirely and call `jumpTo('front')` or `jumpTo('top')`, leaving `WALKTHROUGH` permanently green.
- **Data loss on editor transitions:** Saving via `SAVE PROJECT` or `Get Cost Estimate →` (`handleNext`, `L542-549`) preserves only `placedFurniture` IDs (with `x:0, y:0, w:1.5, h:1.0`), `palette`, and `selectedFurniture`, discarding all room-editor visual edits.

---

## 8. Product Catalog Architecture

CraftoFy currently maintains **four separate, incompatible product/catalog definitions**:

| Catalog System | File Path | Source | Categories / Count |
|---|---|---|---|
| **1. E-Commerce Storefront** | `artifacts/craftofy/src/api/productApi.js` + `src/data/categories.js` | External `https://dummyjson.com` (`furniture`, `home-decoration`) + 10 local UI categories | ~25–100 DummyJSON products (`GET /products/category/...`) |
| **2. Manual Custom Order** | `artifacts/craftofy/src/pages/customorder/CustomOrder.jsx:17-38` | Hardcoded `PRODUCTS` array | 20 custom items (`bed`, `wardrobe`, `sofa`, `kitchen-cab`, `temple`, etc.) |
| **3. AI Design Editor** | `artifacts/craftofy/src/pages/customorder/components/DesignEditor.jsx:13-51` | Hardcoded `FURNITURE_CATALOG` | 5 room lists + `default` |
| **4. 3D Room Scene** | `artifacts/craftofy/src/pages/customorder/components/Visualization360.jsx:91-112, 477-490` | Hardcoded `CATALOGS` + 14 JSX mesh components | 4 room lists (`living`, `bedroom`, `dining`, `study`) |

---

## 9. Product Data and API Findings

Inspecting `productApi.js`, `categories.js`, `ProductListPage.jsx`, `FeaturedProducts.jsx`, `ProductCard.jsx`, `ProductDetails.jsx`, `Cart.jsx`, `CartItem.jsx`, and `OrderSummary.jsx` revealed multiple verified integration bugs:

1. **Broken Category Routing (`ProductListPage.jsx:17, 22-28`):**
   - `ProductListPage` reads `categoryId` via `useParams()` and looks up `category = categories.find(c => c.id === categoryId)` (`L22`), **but never passes `category` or `category.query` into the fetch at `L26`!**
   - `const fetch = query ? searchProducts(query) : getFurnitureProducts(50);` (`L26`) ignores `categoryId` completely. Clicking `/category/living-room`, `/category/bedroom`, `/category/lighting`, `/category/outdoor`, etc., displays the exact same unsorted `getFurnitureProducts(50)` list.
2. **Unused Exports in `productApi.js` (`L25-30`):**
   - `getProductsByCategory(cat)`, `getProductData()`, and `getProductId(id)` are exported in `src/api/productApi.js` and **never imported anywhere in `src/`**.
3. **DummyJSON USD Prices Rendered with `₹` INR Symbol:**
   - `ProductCard.jsx:31-32`, `ProductDetails.jsx:218-219`, `CartItem.jsx:21-22`, and `OrderSummary.jsx:15-30` format raw `dummyjson.com` USD prices directly with `₹` (`₹{product.price}`) without conversion, and compute fake `originalPrice` from `discountPercentage` (`L8`, `L122`).
4. **Hardcoded Storefront Filter Assumptions (`productApi.js:6, 21`):**
   - `searchProducts` (`L21`) hard-filters results to `['furniture', 'home-decoration']`. Consequently, category links like `Lighting` (`?q=lamp`), `Wall Decor` (`?q=mirror`), `Rugs & Flooring` (`?q=rug`), `Curtains` (`?q=curtain`), and `Outdoor` (`?q=outdoor`) can return empty or unrelated results if DummyJSON lacks items under those two category slugs.
5. **Unimplemented Checkout & Repeated Cart Refetches (`Cart.jsx:12-16, 65`, `OrderSummary.jsx:32`):**
   - Updating cart item quantity mutates `cart` in `App.tsx`, triggering `Cart.jsx` `useEffect([cart])` to re-fetch `Promise.all(ids.map(id => getProductById(id)))` over HTTP on every `+`/`−` click!
   - Both mobile (`Cart.jsx:65`) and desktop (`OrderSummary.jsx:32`) `Proceed to Checkout` buttons call `alert('Checkout coming soon!')`.

---

## 10. Product-to-3D-Model Mapping

- **Storefront (`ProductDetails.jsx:25-99`):** Uses `ProductMesh3D({ category, title })` which runs naive `title.toLowerCase().includes(...)` checks for `'sofa'/'couch'`, `'bed'/'mattress'`, `'table'/'desk'`, `'chair'/'stool'`, `'wardrobe'/'cabinet'/'cupboard'`, `'shelf'/'bookcase'/'rack'`, `'lamp'/'light'/'lantern'`, plus a fallback box. Has zero link to product `id`, `images`, `dimensions`, `sku`, or `.glb` models.
- **Manual Customizer (`CustomOrder.jsx:115-193`):** Maps `state.product` ID to 7 hardcoded procedural `switch` cases (`sofa`, `bed`, `wardrobe`, `dining-table`, `study-table`, `tv-unit`, `bookshelf`); the remaining **13 of 20 products** (`shoe-rack`, `dressing`, `chest`, `coffee-table`, `crockery`, `temple`, `kids-bed`, `bunk-bed`, `side-table`, `console`, `bench`, `kitchen-cab`, `outdoor`) fall through to `default:` generic cube (`L186-191`)! Size & extras never affect the 3D geometry.
- **AI 3D Room (`Visualization360.jsx:477-490`):** Maps 14 string IDs (`sofa`, `coffee`, `armchair`, `tv-unit`/`tv`, `bookshelf`, `plant`, `lamp`, `fan`, `dining-table`, `bed`, `wardrobe`, `nightstand`, `side-table`, `study-table`) to inline procedural components.

---

## 11. 3D Asset and Texture Inventory

Targeted searches across all source files (`artifacts/`, `lib/`, `scripts/`), `public/`, and `attached_assets/` (including read-only `tar -tf` TOC inspection of `Craftofy-Order_1786946455102.zip`, 38,115 entries) confirmed:

1. **`.glb` / `.gltf` / `.obj` / `.fbx` / `.hdr` / `.exr` Assets:** **0 files found anywhere in the workspace or inside `Craftofy-Order_1786946455102.zip`.**
2. **Named Textures / Assets (`basic39`, `hd69`, `geogramatic`, `texture`):** **0 files or code references found in the inspected scope** (neither in source files nor inside `Craftofy-Order_1786946455102.zip`).
3. **Active Local Application Assets:**
   - `artifacts/craftofy/src/craftofy_logo.png` (`116,466` B) — **REAL (Used)** in `NavBar.jsx`, `Footer.jsx`, `Login.jsx`, `Signup.jsx`.
   - `artifacts/craftofy/public/favicon.svg` (`166` B) — **REAL (Used)** in `index.html`.
   - `artifacts/craftofy/public/opengraph.jpg` (`75,742` B) & `public/robots.txt` (`25` B) — `robots.txt` is static; `opengraph.jpg` is **not referenced** in `index.html` `<meta property="og:image">` tags.
4. **Unused / Oversized / Duplicate Files in `attached_assets/` (~207.2 MB total; `@assets` Vite alias unused in `src/`):**
   - `attached_assets/Craftofy-Order_1786946455102.zip` (`181,095,585` B): **UNUSED / LEGACY BACKUP ARCHIVE.** `tar -tf` TOC inspection (38,115 entries) confirmed it is a zipped backup of an earlier `Craftofy-Order/` Replit project (`.git/`, `.Trash-1000/`, `.agents/`, `.local/`, `artifacts/`, `attached_assets/`) containing duplicate copies of the exact same PNGs/JPG/MP4 below and zero 3D models/textures. *(Also note `[System.IO.Compression.ZipFile]::OpenRead` reported 0 entries due to `0x94E3 = 38,115` entries / zip header formatting, while `tar -tf` enumerated all 38,115 entries.)*
   - `attached_assets/eror__1781324889245.mp4` (`18,576,827` B): **UNUSED** error screen-recording video (not referenced in `src/`).
   - `attached_assets/empty_room1_1781372414328.jpg` (`2,293,168` B, `6000×3375`): **UNUSED** 16:9 empty room photo (high-res flat image, not a 2:1 equirectangular panorama; unreferenced in `src/`).
   - `attached_assets/ChatGPT_Image_Jun_13,_2026,_11_09_42_PM_1781372469714.png` (`1,884,433` B, `1672×941`): **UNUSED** AI-generated reference image.
   - `attached_assets/ChatGPT_Image_Jun_13,_2026,_11_41_46_PM_1781376169938.png` (`1,972,052` B, `1536×1024`): **UNUSED** AI-generated reference image.
   - `attached_assets/ChatGPT_Image_Jun_14,_2026,_12_15_26_AM_1781376780361.png` (`1,972,614` B, `1536×1024`): **UNUSED** AI-generated reference image.
   - `attached_assets/Pasted-Update-the-existing-CustomOrder-jsx-file-...txt` (`4,057` B) & `Pasted-You-are-an-expert-Full-Stack-Developer-...txt` (`3,253` B): **UNUSED** historical prompt text files.
5. **Duplicate UI Component Libraries (`UNUSED` / Divergent):**
   - `artifacts/craftofy/src/components/ui/` contains **55 `.tsx` shadcn/ui files** (plus active `Loading.jsx`, `NotFound.jsx`). Only `card.tsx` (imported by unused `pages/not-found.tsx`) and `toast.tsx` (imported by unused `hooks/use-toast.ts`) have non-`ui/` imports.
   - `artifacts/mockup-sandbox/src/components/ui/` contains **55 same-named `.tsx` files**, all differing in SHA256 (verified `button.tsx` differs structurally beyond CRLF/LF) and unused by active CraftoFy (`mockup-components.ts` exports `{}`).

---

## 12. Material and Texture Support

- **Texture Loading:** **UNUSED / NOT FOUND** — zero `THREE.TextureLoader`, `useTexture`, bump/normal/roughness/AO maps, or HDR environment maps exist.
- **Material System:** Flat `meshStandardMaterial` with single hex `color`, static `roughness`, and static `metalness`. Selecting `"Marble"`, `"Light Tile"`, or `"Carpet"` in `Visualization360` only swaps a hex tint (`#E8E5DE`, `#C8C0B0`, `#8A7070`) at fixed `roughness: 0.62`.

---

## 13. Editor / Product / Data Consistency

Tracing `Product Data -> Selected Product -> 3D Model -> Material Config -> Editor State -> Rendered Result`:
- **No Stable Shared Product ID:** Storefront uses DummyJSON integer IDs (`1..N`), `ManualWizard` uses 20 hyphenated strings (`'coffee-table'`, `'dining-table'`, `'dressing'`), `DesignEditor` uses abbreviated strings (`'coffee'`, `'dresser'`, `'sideboard'`), and `Visualization360` uses 14 strings (`'coffee'`, `'tv-unit'`, `'nightstand'`).
- **Dimensions Ignored Everywhere:** `ManualWizard` dimensions (`SIZES` / `customL/W/H`) do not scale `ProductPreview3D`; `RoomDetails` dimensions do not scale `Visualization360`; `DesignEditor` layout `x/y` coordinates are discarded by `Visualization360` and overwritten with `{x:0, y:0, w:1.5, h:1.0}` on save.
- **State Lost Across Transitions & Refresh:** Only `AiScanner` saves drafts (`localStorage['craftofy_ai_scanner_data']`), omitting all `Visualization360` wall/floor/ceiling/lighting/sofa/rug customizations. `ManualWizard` has zero draft persistence across page refresh.

---

## 14. REAL / PARTIAL / MOCK / UNUSED / BROKEN / UNKNOWN Matrix

| Feature / Asset Area | Status | Exact File Path & Symbol | Evidence & Actual Behavior | Missing Connection / Limitation |
|---|---|---|---|---|
| **Storefront Product Listing & Search** | **REAL** | `src/api/productApi.js` (`getFurnitureProducts`, `searchProducts`), `ProductListPage.jsx` | Fetches live JSON from `dummyjson.com`, sorts/renders cards | Hard-filters to 2 categories; displays USD values with `₹` |
| **Category Route Filtering (`/category/:id`)** | **BROKEN** | `src/pages/products/ProductListPage.jsx:22-27` | Reads `categoryId` & `category`, then ignores them and calls `getFurnitureProducts(50)` | Every category page shows the exact same 50 products |
| **Product 3D Tab (`ProductDetails`)** | **PARTIAL** | `src/pages/products/ProductDetails.jsx:25-99, 178-201` | Keyword-matches title to 7 procedural mesh types + generic box | No `.glb` model link, no user camera controls |
| **Cart State & Quantity Controls** | **PARTIAL** | `src/App.tsx:21-47`, `Cart.jsx`, `CartItem.jsx`, `OrderSummary.jsx` | Persists IDs/qty in `craftofy_cart`, calculates subtotal/5% discount/delivery | Refetches API on every qty change; Checkout is `alert('Checkout coming soon!')` |
| **Manual Customizer 3D Preview** | **PARTIAL** | `src/pages/customorder/CustomOrder.jsx:115-249` | Reflects `product` (7/20), `material`, and `polish` | 13/20 products render generic cube; ignores `size` & `extras` |
| **3D Room Material/Color/Light Toggles** | **PARTIAL** | `src/pages/customorder/components/Visualization360.jsx:554-700` | Updates wall/floor/ceil/sofa/rug flat hex colors, light temp/brightness, rug/art | Flat colors only (no textures); 16 pointLights unaffected; lost on save |
| **Furniture in Room Selector (`default:` tab)** | **BROKEN** | `Visualization360.jsx:511, 599-639, 701-716` | Default `furniture` tab opens Sofa/Palette/Rug colors instead of furniture checklist | Checklist only reachable via broken `layout`/`doors`/`materials` tabs |
| **Layout / Doors & Windows / Materials Tabs** | **MOCK** | `Visualization360.jsx:25, 29, 33, 553-718` | Listed in `ROOM_EDITOR_SECTIONS` but absent in `PropertiesContent()` switch | Fall through to furniture checklist |
| **Object Selection / Manipulation** | **BROKEN** | `Visualization360.jsx:186-188, 510, 798` | Clicking mesh shows green `SelBox` | Zero move/rotate/scale/delete actions; fixed positions |
| **Cross-Room Editor ID Mapping** | **BROKEN** | `DesignEditor.jsx:13-51` vs `Visualization360.jsx:91-112, 477-490` | `DesignEditor` emits `dresser`, `sideboard`, `display`, `table`, `chair`, `kids-bed` | `Visualization360` lacks meshes & `kids`/`kitchen`/`pooja`/`outdoor` catalogs |
| **`getProductsByCategory`, `getProductData`, `getProductId`** | **UNUSED** | `src/api/productApi.js:25-30` | Exported functions with 0 callers | Leftover unused API helpers |
| **`attached_assets/*` (incl. 181MB `.zip`)** | **UNUSED** | `attached_assets/*`, `vite.config.ts:52` (`@assets`) | 0 imports in `src/`; `.zip` is a legacy workspace backup | ~207 MB unused binary assets in repo |
| **55 `.tsx` UI Primitives in `craftofy` & `mockup-sandbox`** | **UNUSED** | `artifacts/craftofy/src/components/ui/*.tsx`, `artifacts/mockup-sandbox/src/components/ui/*.tsx` | Divergent copies; 0 active `.jsx` page imports | Duplicate unused UI template trees |
| **3D `.glb`/`.gltf` Models & Named Textures (`basic39`, `hd69`, `geogramatic`)** | **UNKNOWN** *(Absent in inspected scope)* | Inspected `artifacts/`, `lib/`, `scripts/`, `attached_assets/` | 0 files or references found anywhere in workspace or zip TOC | External/planned assets not present in repo |

---

## 15. Performance and Asset Risks

1. **Unnecessary Cart Network Waterfall (`Cart.jsx:12-16`):** Re-fetches `Promise.all(ids.map(id => getProductById(id)))` from DummyJSON on every quantity `+`/`−` click because `useEffect` depends on `[cart]`.
2. **Repeated Unmemoized Re-renders (`Visualization360.jsx:552`):** Inline `PropertiesContent` component definition remounts panel DOM on every parent render; dragging `lightBright` triggers full `<Scene>` reconciler diffs across 18 `pointLight`s.
3. **Multiple Unoptimized Binary Files in Repo:** `attached_assets/` holds ~207.2 MB (181 MB backup zip + 18.6 MB video + 4 multi-MB images `1.9–2.3 MB` each), while `ProductCard` / `CartItem` rely on external DummyJSON image URLs with no fallback `onError` handler.
4. **No Loading / Error States for Editor 3D Transitions:** Missing `ErrorBoundary`, `<Suspense fallback={null}>`, and no offline/rate-limit handling UI on DummyJSON failures (`FeaturedProducts`, `ProductListPage`, `Cart` silently stop loading and show empty lists).

---

## 16. Security and Data-Handling Risks

1. **Third-Party Catalog Dependency (`src/api/productApi.js:3`):** Relies directly on unauthenticated external `https://dummyjson.com` endpoints in client code with zero response schema validation and no image domain allowlist/fallback.
2. **Unsafe `localStorage` JSON Parsing (`App.tsx:21, 24`, `CustomOrder.jsx:304, 565`):** `App.tsx:21,24` calls `JSON.parse(localStorage.getItem(...))` **without `try/catch`** — corrupted `craftofy_cart` or `craftofy_user` crashes the entire React tree on boot (and `ErrorBoundary` is unmounted!).
3. **Unchecked `attached_assets/Craftofy-Order_1786946455102.zip`:** Contains a full historical `.git/` directory inside `attached_assets/` (not imported into Vite bundle, but tracked/present in workspace).
4. **No Exposed AI/Product Secrets Found:** Inspected files contain no hardcoded API keys or `.env` leaks for products/assets.

---

## 17. Confirmed Bugs and Missing Connections

1. **`/category/:categoryId` ignores category selection (`ProductListPage.jsx:22-27`)** — always returns `getFurnitureProducts(50)`.
2. **`Visualization360` default `furniture` tab renders Sofa/Palette/Rug colors instead of the furniture checklist (`L511, L599, L701`)**, hiding furniture toggles behind broken `layout`/`doors`/`materials` tabs.
3. **`layout`, `doors`, `materials` tabs have no panel implementation (`L553-718`).**
4. **6 furniture IDs (`dresser`, `sideboard`, `display`, `table`, `chair`, `kids-bed`) & 4 room types (`kids`, `kitchen`, `pooja`, `outdoor`) silently drop/fallback between `DesignEditor` and `Visualization360`.**
5. **13 of 20 `ManualWizard` products render a generic box in `ProductPreview3D` (`CustomOrder.jsx:186-191`)** and ignore size/extras.
6. **`Visualization360` object selection (`selId`) has no move/rotate/scale/delete actions.**
7. **All visual customizations in `Visualization360` (except `palette` & `active` IDs) are lost on `handleNext` (`L542-549`).**
8. **USD DummyJSON prices are prefixed with `₹` (`ProductCard`, `ProductDetails`, `CartItem`, `OrderSummary`).**
9. **Cart `Proceed to Checkout` shows `alert('Checkout coming soon!')` (`Cart.jsx:65`, `OrderSummary.jsx:32`).**
10. **`App.tsx:21,24` `JSON.parse` lacks `try/catch`, risking white-screen crash on malformed `localStorage`.**

---

## 18. Reusable Existing Components

- **Storefront UI Layout & Cards:** `NavBar.jsx`, `BottomNav.jsx`, `Footer.jsx`, `HeroBanner.jsx`, `CategorySection.jsx`, `OfferBanner.jsx`, `TrendingSection.jsx`, `ProductCard.jsx`, `CartItem.jsx`, `OrderSummary.jsx`, `Loading.jsx`, `NotFound.jsx` (clean responsive Tailwind UI, once wired to real CraftoFy backend catalog & currency).
- **`ManualWizard` Data Structure (`CustomOrder.jsx:16-104`):** Well-structured product/size/material/polish/extras domain options ready to migrate to backend/DB.
- **`Visualization360` Material & Lighting State Wiring (`L460-476, 554-700`):** Existing state->scene wiring for wall/floor/ceiling/sofa/rug colors and lighting temperature/brightness can be preserved and upgraded to textured PBR + persistent project state.

---

## 19. Components Requiring Improvement or Reconnection

- **`ProductListPage.jsx` & `productApi.js`:** Fix `/category/:categoryId` filtering and replace DummyJSON with `@workspace/api-server` catalog endpoints.
- **`DesignEditor.jsx` ↔ `Visualization360.jsx` Contract:** Unify furniture/room IDs, honor `x`/`y`/dimensions, implement `layout`/`doors`/`materials` panels, separate `Furniture` list from `Materials`, and save full scene edits into project state.
- **`Cart.jsx` & `OrderSummary.jsx`:** Cache product data across qty changes, guard `localStorage` parsing, and connect checkout to real order creation.
- **UI & Asset Cleanup Candidates (Final Decisions Reserved for Part 5):** Reconcile/prune unused `artifacts/craftofy/src/components/ui/*.tsx`, `artifacts/mockup-sandbox/src/components/ui/*.tsx`, `pages/not-found.tsx`, and the 181 MB backup archive `attached_assets/Craftofy-Order_1786946455102.zip`.

---

## 20. Missing Capabilities

1. Real CraftoFy product catalog database & API (replacing DummyJSON).
2. Canonical Product-to-3D-Model registry (`.glb`/`.gltf` URLs, real dimensions, texture/material variants, pricing).
3. Interactive 3D object placement/transform gizmos (move, rotate, scale, snap-to-floor/wall, delete).
4. Procedural/image texture library (wood grains, fabric weaves, marble/tile maps, roughness/normal maps).
5. Real shopping-cart checkout flow & server persistence.

---

## 21. Exact Handoff Findings for Part 5

Part 5 (**Backend, Database, Storage, Pricing, Orders, Auth/Admin, Final Security/Performance & Consolidation**) should inspect:

1. **Pricing & Estimation:**
   - `artifacts/craftofy/src/pages/customorder/CustomOrder.jsx` (`calcPrice`, `L94-103`, `ManualWizard` submit `L285-308`)
   - `artifacts/craftofy/src/pages/customorder/components/CostEstimator.jsx` (197 lines — check `grand` displayed identically across all 3 `PACKAGES` cards at `L120-122`, and disconnect from `Visualization360` material choices)
   - `artifacts/craftofy/src/pages/cart/OrderSummary.jsx` (cart subtotal/discount/delivery math & alert checkout)
2. **Order Submission & Tracking:**
   - `artifacts/craftofy/src/pages/customorder/components/FinalSummary.jsx` (`handleSubmit` writing to `localStorage['craftofy_custom_orders']`, `#${String(Date.now()).slice(-8)}` display ID mismatch at `L70` vs `L30`, missing `craftofy_ai_scanner_data` clear)
   - `artifacts/craftofy/src/pages/orders/MyOrders.jsx` (117 lines — custom order tracking UI)
3. **Auth, Profile & Admin:**
   - `artifacts/craftofy/src/pages/auth/{Login.jsx, Signup.jsx}` (`localStorage['craftofy_users']`, `craftofy_user`)
   - `artifacts/craftofy/src/pages/profile/Profile.jsx` (`craftofy_addresses`, `craftofy_user`, `craftofy_custom_orders`)
   - `artifacts/craftofy/src/pages/admin/AdminPanel.jsx` (369 lines — hardcoded admin credentials check, `craftofy_admin`, `craftofy_settings`, `craftofy_custom_orders` mutations)
   - `artifacts/craftofy/src/App.tsx` (unguarded `JSON.parse` on `craftofy_cart` and `craftofy_user`)
4. **Backend, DB, API Spec & Build/Scripts:**
   - `artifacts/api-server/src/{index.ts, app.ts, routes/index.ts, routes/health.ts, lib/logger.ts}`, `artifacts/api-server/build.mjs`, `package.json` (`export NODE_ENV=development` Windows script issue)
   - `lib/db/src/{index.ts, schema/index.ts}`, `lib/db/drizzle.config.ts`
   - `lib/api-spec/{openapi.yaml, orval.config.ts}`, `lib/api-client-react/src/*`, `lib/api-zod/src/*`
   - `scripts/{post-merge.sh, src/hello.ts}` (`pnpm --filter db push` mismatch)
5. **Final Duplicate / Legacy / Unused Consolidation Decisions:**
   - Decide final `KEEP` / `REMOVE` / `CONSOLIDATE` recommendations for `artifacts/mockup-sandbox/`, the 55 unused shadcn/ui `.tsx` files in `artifacts/craftofy/src/components/ui/`, `pages/not-found.tsx`, `components/error-boundary.tsx`, `hooks/*`, unused `productApi.js` exports, unused `package.json` dependencies (`wouter`, `@react-three/drei`, `@tanstack/react-query`, `@workspace/api-client-react`, `zod`, `react-hook-form`), and `attached_assets/Craftofy-Order_1786946455102.zip` (181 MB backup containing `.git/`).
