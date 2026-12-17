# SOURCE 1 — REFERENCE VIDEO

# DETAILED TARGET EXPERIENCE & TECHNICAL SPECIFICATION

## Marzipano-Based Interior Virtual Tour and CraftoFy Integration

==================================================

## 1. PURPOSE AND SCOPE

==================================================

The reference video demonstrates an interior visualization and virtual-tour creation workflow using the Marzipano Tool.

This section defines the target viewing experience that CraftoFy should evaluate and work toward.

IMPORTANT:

- This is a reference-based product requirement.
- It is NOT a claim that these capabilities already exist in CraftoFy.
- Do not assume that CraftoFy currently uses Marzipano.
- Do not replace an existing working 3D engine simply because Marzipano is used in the reference video.
- Verify the existing repository before recommending any implementation or replacement.

The target is not simply a static 360-degree image viewer.

The intended experience includes:

- Immersive interior viewing.
- Multiple panorama scenes.
- Camera rotation and zoom.
- Different viewpoints.
- Scene-to-scene navigation.
- Information hotspots.
- Navigation/link hotspots.
- Configurable initial camera views.
- Realistic interior presentation.
- Integration possibilities with CraftoFy's editable 3D scene and product customization systems.

==================================================

## 2. REFERENCE VIDEO — WORKFLOW SUMMARY

==================================================

The reference video demonstrates the following overall workflow.

### STEP 1 — Opening an Existing Interior Tour

The video initially shows an existing interior virtual-tour experience.

The viewer provides:

- A complete 360-degree interior view.
- Horizontal camera rotation.
- Vertical camera rotation.
- Zoom in and zoom out.
- Viewing different directions of the same interior.
- Navigation between different interior scenes.
- Interactive markers placed inside the interior.

The customer can explore the environment rather than seeing only a fixed photograph.

### STEP 2 — Source Files and Panorama Preparation

The video shows interior-related source material and local files being accessed before opening the Marzipano Tool.

The intended workflow uses prepared panoramic images as scene inputs.

Marzipano supports:

- Equirectangular sphere panoramas.
- Cubeface panorama images.
- Panorama processing.
- Multiple panorama inputs within one tour project.

For equirectangular images, the standard aspect ratio is 2:1.

The Marzipano Tool documentation specifies JPEG or TIFF for its supported panorama image inputs.

IMPORTANT:

A normal photograph is NOT automatically a complete 360-degree panorama.

A suitable panorama source must be available or generated through an appropriate capture/rendering process.

### STEP 3 — Creating a Panorama Project

The Marzipano Tool provides an interface for importing multiple panoramas.

The workflow includes:

- Adding panoramas using file selection.
- Drag-and-drop panorama import.
- Processing the imported panorama images.
- Organizing multiple scenes.
- Giving panoramas meaningful names.
- Configuring the project title.
- Preparing the different views of the interior.

The reference project contains different interior scenes, including:

- INTERIOR (1)
- INTERIOR (2)

Each panorama represents a separate viewing scene or location.

### STEP 4 — Panorama Scene Management

The project contains a panorama list through which different scenes can be selected.

A single interior project can contain:

- Multiple rooms.
- Multiple viewpoints of the same room.
- Connected interior locations.
- Different panorama images representing different camera positions.

Example:

Interior Project
|
|-- Living Room
| |-- Living Room Panorama
| |-- Initial View
| |-- Information Hotspots
| |-- Navigation Hotspots
|
|-- Dining Area
| |-- Dining Panorama
| |-- Initial View
| |-- Information Hotspots
| |-- Navigation Hotspots
|
|-- Bedroom
|-- Bedroom Panorama
|-- Initial View
|-- Information Hotspots
|-- Navigation Hotspots

Every scene should have its own identity and configuration.

### STEP 5 — Hotspot Creation and Configuration

This is one of the most important parts of the reference video.

The video demonstrates placing interactive markers at specific positions within a panorama.

Two major hotspot categories are demonstrated.

#### A. Information Hotspots

Purpose:

Display information about a particular interior object or location.

Examples visible or represented in the reference workflow include:

- Tables.
- Wooden furniture.
- Wall elements.
- Interior decorations.
- Other furniture and design elements.

The reference shows contextual information such as TABLE and WOOD.

CraftoFy should extend this concept.

A future CraftoFy information hotspot may contain:

- Hotspot ID.
- Object ID.
- Product ID.
- Product name.
- Product image.
- Price.
- Material.
- Dimensions.
- Product description.
- Customization options.
- Product details link.
- Add-to-cart action.

Example customer interaction:

Customer opens a 360-degree interior.

Customer selects a sofa hotspot.

The system displays:

- Sofa name.
- Product image.
- Price.
- Material.
- Dimensions.
- Available colors.
- Available customization options.
- View Product.
- Customize Product.

IMPORTANT:

The reference video demonstrates hotspot creation and information display.

It does NOT demonstrate automatic furniture recognition or automatic product-database matching.

That functionality is a separate CraftoFy requirement.

#### B. Navigation / Link Hotspots

Purpose:

Allow users to move between connected panorama scenes.

Examples:

- Living Room to Dining Area.
- Living Room entrance to another viewpoint.
- One side of an interior to another predefined panorama.
- Connected interior locations.

Example:

Living Room
|
| Navigation Hotspot
|
v
Dining Area
|
| Navigation Hotspot
|
v
Bedroom

Each navigation hotspot should identify its target scene.

The scene transition should be smooth and understandable.

Navigation hotspots should be configurable data, rather than permanently hard-coded into individual viewer components.

### STEP 6 — Initial View Configuration

The reference workflow includes the ability to configure the initial viewing direction.

Every panorama scene should support:

- Initial horizontal camera orientation (yaw).
- Initial vertical camera orientation (pitch).
- Initial zoom or field of view (FOV).
- Camera movement limits.
- Optional view restrictions.
- Intended customer-facing entry view.

Example:

Living Room:

- Initial view: Sofa and television wall.
- Initial zoom: Appropriate room-wide view.

Dining Area:

- Initial view: Dining table.
- Initial zoom: Appropriate interior view.

Bedroom:

- Initial view: Bed and main interior wall.

When the customer opens a scene, it should start from its configured initial view.

### STEP 7 — Autorotation and Viewer Controls

The reference workflow shows viewer controls and configuration options including:

- Automatic rotation.
- Fullscreen.
- Camera movement.
- Zoom.
- View configuration.
- Scene navigation.

CraftoFy should evaluate equivalent functionality.

Autorotation should be configurable rather than forced.

Manual camera interaction should stop or take priority when the user begins interacting with the viewer.

### STEP 8 — Project Export

The video demonstrates exporting the completed Marzipano project.

The Marzipano Tool processes the panorama inputs and generates a web application that can be deployed or further customized.

The exported application contains the viewer-related web files and panorama resources.

The tool allows additional customization through its generated HTML, CSS and JavaScript files.

IMPORTANT:

The exported virtual-tour application is a presentation/viewing system.

It does not automatically create a fully editable furniture and room geometry system.

### STEP 9 — Exported Viewer Validation

The video subsequently opens the generated interior viewer.

The exported result demonstrates:

- Panorama viewing.
- Scene selection.
- Camera rotation.
- Different viewpoints.
- Interactive hotspots.
- Connected scene navigation.
- Interior exploration.
- Fullscreen/viewer controls.

The video also contains a temporary black/blank display during the viewing/export sequence.

Do not treat this as intended behavior.

If a similar issue exists in CraftoFy, it should be investigated separately through loading, rendering and asset-path verification.

### STEP 10 — Final Interior Experience

The final portion demonstrates the actual customer-facing virtual-tour experience.

The customer can:

- Look around the entire interior.
- Look toward the ceiling.
- Look toward the floor.
- Inspect furniture and room decorations.
- Explore different scene locations.
- Select information hotspots.
- Move between connected interior panoramas.
- View contextual information about selected interior elements.

The important idea is that the customer is exploring an interior rather than simply looking at a collection of independent photographs.

==================================================

## 3. CORE PANORAMA VIEWER REQUIREMENTS

==================================================

The target panorama-viewing system should support the following.

### 3.1 360-Degree Viewing

- Complete horizontal viewing.
- Vertical viewing.
- Mouse-based interaction.
- Touch-based interaction.
- Zoom in.
- Zoom out.
- Smooth camera movement.
- Proper rendering across supported screen sizes.

### 3.2 Camera Configuration

Each scene should support:

- Yaw.
- Pitch.
- FOV.
- Initial camera orientation.
- Camera limits where necessary.
- Initial view persistence.
- Configurable scene entry position.

### 3.3 View Controls

Support suitable controls for:

- Drag to look around.
- Zoom.
- Autorotate.
- Fullscreen.
- Reset or return to initial view.
- Scene switching.

### 3.4 Multiple Scenes

A single interior design project may contain multiple panorama scenes.

Each scene should have:

- Unique scene ID.
- Room ID.
- Panorama asset reference.
- Scene title.
- Initial view settings.
- Camera limits.
- Hotspot configuration.
- Navigation connections.

### 3.5 Scene Transitions

When navigating from one panorama to another:

- The transition should be smooth.
- The target scene should load correctly.
- Its initial view should be respected.
- Its hotspots should be displayed.
- The viewer should maintain correct scene identity.

==================================================

## 4. HOTSPOT SYSTEM REQUIREMENTS

==================================================

Hotspots should be managed through structured data.

Do not permanently hard-code individual hotspots into the viewer.

Recommended conceptual hotspot structure:

Hotspot:

- id
- sceneId
- type
- title
- description
- positionYaw
- positionPitch
- icon
- visibility
- targetSceneId (for navigation)
- productId (for product information)
- metadata

Supported types:

1. Information Hotspot.
2. Navigation/Link Hotspot.
3. CraftoFy Product Hotspot (future extension).

Information hotspots should allow contextual information.

Navigation hotspots should connect scenes.

Product hotspots should connect the virtual interior to CraftoFy products.

The system should support adding, editing, moving and removing hotspots through an appropriate management interface in future development.

==================================================

## 5. IMPORTANT TECHNICAL DISTINCTION

==================================================

Marzipano-style panorama viewing is NOT equivalent to a fully editable 3D scene.

A panorama is generally a pre-rendered visual representation of an environment.

It can provide an immersive view, but it does not inherently provide independent editable geometry for every object.

A panorama does NOT inherently allow:

- Independent furniture movement.
- Actual furniture resizing.
- Individual furniture rotation.
- Real-time furniture model replacement.
- Real-time material replacement on an independent object.
- Editable wall geometry.
- Actual door/window geometry editing.
- Accurate depth-based object interaction.
- Free movement through the actual 3D geometry.

Changing the viewing direction inside a panorama is not the same as changing the camera's physical position inside a fully reconstructed 3D room.

Similarly, switching between two panorama scenes is not the same as continuously walking through a 3D environment.

Do not confuse:

- 360-degree camera rotation.
- Panorama scene switching.
- True 3D camera translation.
- Editable 3D room reconstruction.

These are different capabilities.

==================================================

## 6. CRAFTOfy TARGET — HYBRID ARCHITECTURE

==================================================

CraftoFy should evaluate a hybrid architecture consisting of two complementary visualization systems.

### SYSTEM A — EDITABLE 3D SCENE ENGINE

Purpose:

Create and manage the actual editable room and furniture configuration.

Responsibilities:

- Room geometry.
- Walls.
- Floor.
- Ceiling.
- Doors.
- Windows.
- Individual furniture models.
- GLB/GLTF assets.
- Furniture position.
- Furniture rotation.
- Furniture scale and dimensions.
- Materials and textures.
- Base Color.
- Roughness.
- Metallic.
- Normal maps.
- AO maps.
- Lighting.
- Camera configuration.
- Object selection.
- Object movement.
- Object replacement.
- Scene state.
- Design persistence.

This system should support the customer's actual design customization.

### SYSTEM B — IMMERSIVE PANORAMA VIEWER

Purpose:

Present the interior in an immersive 360-degree viewing experience.

Marzipano or another suitable technology may be evaluated.

Responsibilities:

- 360-degree panorama viewing.
- Multiple panorama scenes.
- Initial camera view.
- Camera rotation.
- Zoom.
- Information hotspots.
- Navigation hotspots.
- Scene-to-scene transitions.
- Fullscreen.
- Autorotation.
- Mobile-friendly viewing.

The panorama system should be treated as an immersive presentation layer, not as a replacement for the editable 3D engine.

### IMPORTANT ARCHITECTURAL RULE

The editable 3D scene should remain the authoritative source of design information.

Panorama images should represent snapshots of the corresponding approved or updated 3D scene.

When the design is changed and a refreshed panorama is required, the relevant panorama output must be regenerated from the updated scene or an equivalent validated rendering process.

Do not assume that changing a 3D object automatically modifies an already generated panorama image.

==================================================

## 7. SHARED DATA AND SYNCHRONIZATION

==================================================

Both systems should use a consistent source of design information.

The following entities should have clearly defined relationships.

### Room

- Room ID.
- Design ID.
- Room type.
- Dimensions.
- Geometry.
- Room configuration.

### Scene

- Scene ID.
- Room ID.
- Design ID.
- Scene type.
- Scene configuration.
- Scene state.

### Furniture / Objects

- Object ID.
- Product ID.
- Scene ID.
- Position.
- Rotation.
- Dimensions.
- Scale.
- Material.
- Color.
- Model reference.

### Camera / Viewpoints

- Camera ID or viewpoint ID.
- Scene ID.
- Yaw.
- Pitch.
- FOV.
- Initial view.
- Camera restrictions.

### Panorama

- Panorama ID.
- Scene ID.
- Asset reference.
- Panorama type.
- Resolution.
- Generated version.
- Generation timestamp.
- Related design version.

### Hotspots

- Hotspot ID.
- Scene ID.
- Hotspot type.
- Panorama position.
- Product ID or target Scene ID.
- Metadata.

### Design

- Design ID.
- Customer ID.
- Room configuration.
- Selected products.
- Material selections.
- Dimensions.
- Object positions.
- Camera/view configuration.
- Panorama references.
- Design version.

Avoid creating separate, conflicting sources of design information.

The editable 3D scene and panorama viewer must remain related through shared identifiers and well-defined versioning.

==================================================

## 8. CRAFTOfy PRODUCT INTEGRATION

==================================================

The reference hotspot system should be extended for CraftoFy's furniture e-commerce functionality.

Example:

Customer opens a living room panorama.

Customer selects a sofa hotspot.

The viewer displays:

- Actual CraftoFy product name.
- Product image.
- Price.
- Product category.
- Material.
- Color options.
- Dimensions.
- Product details.
- Customize option.

The Product Hotspot must reference an actual product record.

Do not use permanently hard-coded product information when a real product database is available.

The actual product configuration should map to its corresponding editable GLB/GLTF asset where appropriate.

IMPORTANT:

The virtual-tour hotspot can identify and present a product, but actual object customization must be handled by the editable 3D system.

==================================================

## 9. USER INPUT AND PANORAMA GENERATION

==================================================

The reference video demonstrates the use of prepared panoramic source files.

It does NOT demonstrate automatic conversion of an ordinary photograph, room video or live scan into a complete 360-degree virtual tour.

CraftoFy must investigate this separately.

Possible input types:

### A. Normal Room Photograph

A normal photograph does not contain the complete 360-degree environment.

If the customer uploads a normal photograph, a suitable reconstruction or generation process is required before a full panorama can be produced.

### B. Existing 360-Degree Panorama

If a suitable equirectangular panorama or cubeface source is available, it can be used for panorama viewing after processing.

### C. Room Video

Room video may require:

- Frame extraction.
- Camera movement analysis.
- Scene understanding.
- Camera position estimation.
- Depth/geometry estimation.
- Multi-view reconstruction or another suitable method.

Do not assume that simply selecting a few video frames creates a reliable 360-degree panorama.

### D. Live Room Scan

Live scan processing should be evaluated according to supported device capabilities and available sensor data.

Potential information includes:

- Room dimensions.
- Surface geometry.
- Walls.
- Floor.
- Ceiling.
- Doors.
- Windows.
- Furniture.
- Camera position.
- Depth information.

Do not claim accurate measurements unless the input method and validation support them.

==================================================

## 10. MOBILE AND RESPONSIVE REQUIREMENTS

==================================================

The viewing experience should work on supported desktop and mobile browsers.

Desktop:

- Mouse drag.
- Camera controls.
- Zoom.
- Hotspots.
- Scene navigation.
- Fullscreen.

Mobile:

- Touch drag.
- Pinch zoom where supported.
- Tap hotspots.
- Mobile-friendly navigation.
- Responsive information panels.
- Suitable loading behavior.
- Device performance awareness.

The architecture should not depend exclusively on desktop interaction.

==================================================

## 11. PERFORMANCE AND ASSET REQUIREMENTS

==================================================

A panorama-based system can use large image assets.

The future implementation should evaluate:

- Panorama resolution.
- Multiresolution panorama support.
- Image tiling.
- Lazy loading of scenes.
- Preview assets.
- Loading indicators.
- Asset caching.
- Memory consumption.
- Mobile rendering performance.
- Failed asset recovery.
- Storage and CDN delivery.

Do not load every panorama and every furniture model unnecessarily when the customer is viewing only one scene.

The panorama viewer and editable 3D scene should have appropriate loading strategies.

==================================================

## 12. AUDIT REQUIREMENTS — REFERENCE VIDEO TO CURRENT CRAFTOfy

==================================================

Inspect the existing CraftoFy repository and verify:

1. Whether a panorama viewer currently exists.
2. Whether Marzipano is already integrated.
3. Whether another panorama technology is used.
4. Whether the current 360 viewer is a panorama viewer or an editable 3D renderer.
5. Whether equirectangular panoramas are supported.
6. Whether cubeface panoramas are supported.
7. Whether multiple panorama scenes exist.
8. Whether different viewpoints can be configured.
9. Whether initial camera settings are stored.
10. Whether camera restrictions are implemented.
11. Whether camera rotation works.
12. Whether zoom works.
13. Whether autorotate exists.
14. Whether fullscreen works.
15. Whether information hotspots exist.
16. Whether navigation/link hotspots exist.
17. Whether hotspots are data-driven.
18. Whether scenes can be switched.
19. Whether scene transitions work.
20. Whether panorama assets are local or remote.
21. Whether panorama outputs can be generated from a 3D scene.
22. Whether the current 3D system can export updated panoramas.
23. Whether product information can be connected to hotspots.
24. Whether panorama and editable 3D scene share a common design state.
25. Whether mobile viewing is supported.

For each finding, provide:

- Exact file path.
- Component.
- Function.
- State source.
- Data source.
- API dependency.
- Current behavior.
- Actual implementation status.
- Relevant limitations.

Do not infer actual implementation from the appearance of a UI.

==================================================

## 13. TECHNOLOGY EVALUATION

==================================================

Marzipano is a reference technology, not a mandatory technology choice.

Evaluate its suitability for CraftoFy based on actual requirements.

Its documented capabilities include:

- Panorama viewing.
- Multiple scenes.
- Initial camera view.
- View orientation through yaw, pitch and FOV.
- Scene transitions.
- Hotspots.
- Autorotation.
- Web-based viewing.

Official documentation:

https://www.marzipano.net/

https://www.marzipano.net/tool/

https://www.marzipano.net/docs.html

Evaluate:

- Integration complexity.
- Existing 3D engine compatibility.
- Performance.
- Mobile support.
- Scene/hotspot management.
- Asset storage.
- Custom UI integration.
- Export requirements.
- Long-term maintainability.

Do not install or integrate Marzipano during the audit.

Do not replace an existing working 3D system without a specific technical justification.

==================================================

## 14. REQUIRED REFERENCE VS CURRENT GAP ANALYSIS

==================================================

Compare the reference target with the actual CraftoFy implementation.

Evaluate these separately:

### Panorama Experience

- 360-degree viewing.
- Camera rotation.
- Zoom.
- Initial view.
- Autorotate.
- Multiple scenes.
- Different viewpoints.
- Scene switching.
- Scene transitions.
- Fullscreen.
- Information hotspots.
- Navigation hotspots.

### Editable 3D Experience

- Editable room geometry.
- Wall customization.
- Floor customization.
- Ceiling customization.
- Doors/windows.
- Furniture placement.
- Furniture movement.
- Furniture rotation.
- Furniture resizing.
- Material replacement.
- Color customization.
- Lighting.
- Product/model integration.

### Hybrid Integration

- Shared design ID.
- Shared room ID.
- Shared scene ID.
- Product-to-hotspot mapping.
- 3D-to-panorama generation.
- Panorama version management.
- Updated scene presentation.
- Design persistence.

For each feature classify as:

- KEEP
- IMPROVE
- RECONNECT
- REPLACE
- BUILD

Only recommend replacement when supported by clear technical evidence.

==================================================

## 15. IMPORTANT PRODUCT DECISIONS

==================================================

The following principles should guide future CraftoFy development.

1. The reference video is the target for the immersive panorama-viewing experience.

2. The panorama viewer must not replace the editable 3D scene system.

3. The editable 3D scene should remain the authoritative design source.

4. Panorama images should represent the appropriate saved/generated design version.

5. Multiple panorama scenes should be connected using configurable navigation data.

6. Information hotspots should support contextual information and future product integration.

7. Hotspots should be data-driven rather than permanently hard-coded.

8. The system should preserve consistent room, scene, product and design identifiers.

9. Normal photographs, 360 panoramas, room videos and live scans must be treated as different input types.

10. Do not assume that a normal room photo automatically produces an accurate 360-degree editable scene.

11. Do not claim that panorama rotation provides actual free movement through 3D geometry.

12. Preserve existing working components whenever technically appropriate.

13. Prefer a coherent hybrid architecture over unnecessary parallel implementations.

14. Treat reference-video functionality as product requirements, not proof of existing CraftoFy implementation.

==================================================

## 16. EXPECTED FUTURE CUSTOMER EXPERIENCE

==================================================

The intended future customer experience should combine the immersive presentation demonstrated in the reference with CraftoFy's additional customization capabilities.

Example:

Customer opens a saved interior design.

STEP 1:
The room opens in an appropriate initial view.

STEP 2:
Customer explores the interior using 360-degree viewing.

STEP 3:
Customer moves between connected panorama scenes using navigation hotspots.

STEP 4:
Customer selects furniture information hotspots.

STEP 5:
Customer opens actual product details.

STEP 6:
Customer switches to the editable 3D customization experience.

STEP 7:
Customer changes furniture:

- Product.
- Color.
- Material.
- Dimensions.
- Position.
- Rotation.

STEP 8:
The editable 3D scene updates according to the selected configuration.

STEP 9:
If a refreshed immersive panorama is required, it is generated from the updated design state.

STEP 10:
Customer reviews the updated interior experience.

STEP 11:
Customer saves the design.

STEP 12:
The design can be used for cost estimation and ordering.

IMPORTANT:

The customer-facing experience should make it clear whether they are viewing:

- An immersive panorama.
- An editable 3D scene.
- A saved/generated panorama snapshot.

Do not present a static panorama as though it were a fully editable live 3D scene.

==================================================

## FINAL REFERENCE SUMMARY

==================================================

The reference video demonstrates a Marzipano-style interior virtual-tour workflow.

Its central features are:

- Prepared 360-degree panorama images.
- Panorama importing and processing.
- Multiple interior scenes.
- Scene selection.
- Initial camera positioning.
- Horizontal and vertical viewing.
- Zoom.
- Automatic rotation.
- Information hotspots.
- Navigation/link hotspots.
- Scene-to-scene navigation.
- Exporting a web-based virtual-tour application.
- Customer-facing immersive interior exploration.

CraftoFy's intended system goes further.

It should combine the reference's immersive panorama experience with a real editable 3D room system, actual furniture/product models, material and color customization, room editing, and a consistent design-data architecture.

The panorama viewer and editable 3D scene should be complementary systems, connected through shared design and scene data.

The reference video does NOT prove that any of these extended CraftoFy features are already implemented.

The purpose of the technical audit is to verify the existing implementation and determine how much of this target can be achieved by preserving and extending the current system.

END OF REFERENCE VIDEO TARGET SPECIFICATION.
