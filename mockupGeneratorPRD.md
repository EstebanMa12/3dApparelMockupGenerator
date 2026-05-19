# PRD — 3D Apparel Mockup Generator

## 1. Overview

### Product Name

3D Apparel Mockup Generator

### Product Type

Web application (frontend-only)

### Goal

Allow users to upload a clothing mockup (initially t-shirts) and place their logos/designs interactively in a realistic 3D environment directly from the browser.

The application should provide a professional-quality visualization similar to platforms like:

* Printful
* Printify
* Placeit
* Canva Mockups

Without requiring backend rendering.

---

# 2. Problem Statement

Most lightweight mockup tools only overlay logos on top of flat images, producing unrealistic results.

Professional mockup tools require:

* expensive subscriptions
* backend rendering infrastructure
* complex editing software

This product aims to provide:

* realistic previews
* real-time rendering
* browser-based editing
* no backend dependency

---

# 3. Objectives

## Primary Objectives

* Upload apparel mockups
* Upload transparent logos/designs
* Place logos interactively
* Render realistic previews
* Export high-quality images

---

## Secondary Objectives

* Support multiple apparel types (Post-MVP)
* Mobile: responsive layout + preview/export; **full drag placement is desktop-first in v1** (see Section 17)
* Provide smooth UX on desktop-first interactions
* Enable future AI integrations (Post-MVP; not a roadmap commitment for MVP)

---

# 4. Target Users

## Primary Users

* Clothing brands
* Designers
* Print-on-demand businesses
* Small apparel businesses
* Freelancers

---

## Secondary Users

* Marketing agencies
* Content creators
* E-commerce sellers

---

# 5. Core Features (MVP — v1, frozen scope)

These requirements are intentionally aligned with **Section 16** and **Annex §17**. Anything listed as Post-MVP is **out of v1**.

## 5.1 Base Apparel (Shipped Asset, Curated UV)

### Description

v1 ships **exactly one** curated apparel mesh embedded or loaded from `/public` (prefer **GLB** with validated UV layout and printable region). Users **do not** upload garment models.

### Scope

* No user-upload PNG/JPG/GLB garment bases in v1.
* Predefined garment only; swaps are **§6 Post-MVP** or **Roadmap §18**.

### Requirements

* Printable area is defined in UV / mask terms (Annex §17.1).
* Asset size budget enforced (recommended **< 5 MB** for the GLB; see Annex §17.2).

---

## 5.2 Upload Logo (PNG Only)

### Description

Users upload **one** logo/decal as **PNG** (alpha supported). JPG/SVG/WebP are deferred.

### Supported Formats (v1)

* PNG (required); transparency supported

### Deferred (§6)

* SVG rasterization complexity
* JPG (no alpha; poor print edges)

### Requirements

* Validate MIME type (`image/png`) and dimensions (Annex §17.2).
* Recommend transparent background in UI copy; soft-fail non-alpha with visible edges.

---

## 5.3 Interactive Placement — 2D Print Plane + Live 3D Preview

### Description

**v1 avoids direct 3D raycast editing.** The definitive interaction model:

1. A **square 2D design canvas** (print / UV-aligned logical space).
2. User places the logo via **drag** (desktop), optional **numeric sliders**, **scale**, **rotation**.
3. The composed image becomes a **`CanvasTexture`** applied to the garment’s printable mesh (see §7.2).
4. **WebGL preview** orbit/zoom validates perspective in real time.

### Interactions (v1 desktop)

* Drag within printable bounds (clamp)
* Scale and rotate around logo center
* Maintain aspect ratio by default

### Constraints

* Movement constrained to printable region (pixels or normalized UV coords).
* **Full multi-touch gestures on preview mesh** → Post-MVP (mobile uses sliders/taps + simplified controls per §FR-06).

---

## 5.4 Real-Time Rendering (v1: Simple PBR-ish, No Dynamic Shadows)

### Description

Rendering updates continuously or on-demand when the canvas texture updates.

### v1 Rendering Features

* **Ambient + directional** (three-point-ish) illumination
* **`MeshStandardMaterial`** on garment with map on decal plane **or** dedicated UV-island channel (implementation detail)
* **No real-time shadow maps** in MVP (performance and scope; baked lighting / contact shadows deferred to §6 / v2).

### Deferred

* Screen-space ambient occlusion and heavy post-processing, AI lighting tweaks

---

## 5.5 Export Mockup (Single Fixed Resolution)

### Description

Export one **PNG**, **opaque background** unless otherwise specified during implementation (transparent export is v2 polish if needed).

### v1 Specification

* **2048 × 2048 px** PNG (frozen; see Annex §17.3).
* **Off-screen `WebGLRenderTarget`** pass (do not upscale viewport screenshots alone).

---


# 6. Advanced Features (Post-MVP)

## 6.0 User-Supplied Garment Assets _(high complexity — out of MVP)_

Potential capabilities when moving beyond the curated garment:

* user-upload garment **PNG/JPG** planes (pseudo-3D pipelines)
* user-upload **`glb` / `gltf`** meshes requiring automated UV QA

These features explode support overhead; defer until **Roadmap §18 — v3** unless product discovery proves otherwise.

---

## 6.1 Multiple Logo Layers

Allow:

* multiple images
* z-index management
* visibility toggles

---

## 6.2 Text Editing

Allow:

* custom text
* font selection
* text styling
* curved text

---

## 6.3 Apparel Variants

Support:

* hoodies
* caps
* mugs
* tote bags

---

## 6.4 Material Customization

Allow:

* shirt color changes
* fabric presets
* texture selection

---

## 6.5 Saved Projects

Allow:

* local persistence
* project reloading

---

## 6.6 AI Mockup Enhancement

Potential future feature:

* AI-based wrinkle adaptation
* realistic logo blending
* automatic lighting correction

---

# 7. Technical Architecture

**Repository alignment:** The codebase uses **TanStack Start**, **TanStack Router**, **Vite**, **React**, **TypeScript**, and **Tailwind CSS** (already scaffolded).

# 7.1 Frontend Stack

## Core Framework

* React
* TypeScript
* TanStack Router (via TanStack Start)
* Vite

## Styling

* Tailwind CSS

## 3D Rendering

* Three.js
* React Three Fiber

## Helpers

* Drei

## State Management

* Zustand

## 7.1.1 Pin versions in production builds

Freeze `three`, `@react-three/fiber`, and `@react-three/drei` to semver ranges tied to QA—avoid unpinned **`latest`** for framework-critical packages outside local experimentation.

---

# 7.2 Rendering Pipeline

```text
User uploads PNG logo
        ↓
2D design composition (square print canvas — drag / sliders)
        ↓
CanvasTexture (square, throttled texture.needsUpdate)
        ↓
Applied to garment printable mesh/plane UV space
        ↓
MeshStandardMaterial rendering (ambient + directional, no dyn. shadows)
        ↓
WebGL preview loop (invalidate on-demand or continuous)
        ↓
Export: Resize composition (2048²) → WebGL RenderTarget snapshot → PNG Blob
```

---

# 7.3 Model Format

Preferred format:

* GLB

Requirements:

* optimized geometry
* UV mapped correctly
* dedicated UV island OR aligned quad for **`CanvasTexture` decal** (implementation may use a planar sub-mesh fused to torso)
* low polygon count (target **≤ 100k** tris for entire garment LOD0 — tune with art)

---

## 7.4 TanStack Start, SSR & WebGL boundary

WebGL contexts are **browser-only**. TanStack Start may SSR route shells—**risk:** importing Three.js constructs at module top-level on the server.

**Chosen strategy (engineering decision):**

* Keep TanStack Router/Start layout.
* Declare the **landing/editor route tree match** hosting WebGL **`ssr: false`** (`createFileRoute` option) **or equivalent client-only subtree** documented in README so that interactive preview never executes during SSR passes.
* Enforce **`'use client'`** boundaries inside feature modules importing `@react-three/fiber`. Dynamic imports are optional tightening if stray Node warnings appear.

Alternative considered (not adopting for now): downgrade to SPA-only Vite template—drops Start conveniences prematurely.

---

# 8. Functional Requirements

## FR-01

The system shall provide **one curated** garment GLB shipped with the app (or fetched from CDN) with validated UV printable space. **Users do not upload base garments** in MVP.

---

## FR-02

The system shall allow users to upload a **PNG** logo for placement on the garment.

---

## FR-03

The system shall render the composed design **in real time** in the WebGL preview when the placement or logo changes.

---

## FR-04

The system shall support **desktop**: drag (within print bounds), scale, and rotate the logo inside the **2D print-plane editor**; sliders may mirror transforms. **Purely 3D surface picking for placement** is not required for v1 completion.

---

## FR-05

The system shall export the scene as **one PNG at 2048 × 2048 px** produced via **off-screen rendering** (`WebGLRenderTarget`), not reliance on viewport scale alone.

---

## FR-06

The shell shall be usable on tablet/mobile viewports (**responsive chrome**): layout must not clip critical actions. **Full gesture parity with desktop placement** is **not** MVP; mobile may expose **controls + preview + export**.

---

## FR-07

The system shall keep preview interactive on modern desktop GPUs and degrade gracefully (**lower DPR**, simpler lighting) rather than crashing on constrained devices.

---

# 9. Non-Functional Requirements

## Performance

* **Largest Contentful Paint (LCP) target**: under **2.5s** on a typical broadband connection assuming a sane GLB budget (instrument in production builds).
* **Preview**: prioritize **steady interactivity while editing** (target **60 FPS static camera**, ≥ **30 FPS** during texture updates on representative hardware); avoid micro-stutters via throttled CanvasTexture uploads.
* **Export**: predictable completion time (**< ~10 s** budget for 2048² on reference laptop); show progress/disable double-submit during GPU readback.

---

## Compatibility

Supported browsers:

* Chrome
* Edge
* Firefox
* Safari (**WebKit WebGL quirks** monitored)

---

## Responsiveness

Must support:

* desktop (primary authoring surface)
* tablet
* mobile (preview + constrained controls per FR-06)

---

## Accessibility (v1 vs stretch)

Non-negotiable for surrounding UI chrome:

* proper contrast on panels and readable focus states where applicable
* labeling for uploads and export buttons

Stretch / Post-MVP (full 3D gizmo WCAG completeness is expensive):

* full keyboard equivalents for dragging in the textured canvas (consider numeric controls + presets as interim)

---

# 10. UX Requirements

## Editing Experience

The interaction should feel:

* smooth
* immediate
* intuitive

---

## Camera Controls

Allow:

* rotate view
* zoom
* reset camera

---

## Visual Feedback

* Clear affordances on the **placement canvas**
* Hover / active indication on draggable logo
* **Optional** faint printable-area guide outline (prefer dev-flag or subtle styling)

Decorative-only 3D transform affordances (**floating gizmos in world space**) are **not MVP**.

---

# 11. Risks & Challenges

## 11.1 Performance Issues

Large textures and 3D models may:

* reduce FPS
* increase memory usage (`maxTextureSize` caps on integrated / mobile GPUs)

Mitigation:

* **Texture resolution policy** (preview **1024² default**, burst to **2048²** only during export compose)
* **DRACO** / mesh LOD for garments (when GLB tooling available)
* `frameloop="demand"` + explicit `invalidate()` when static

---

## 11.2 Mobile GPU Limitations

Older devices may struggle with:

* high-resolution dynamic textures refreshed every drag frame
* high-poly meshes (mitigated by single curated mesh)

Mitigation:

* adaptive DPR ceilings
* **No dynamic shadows** on mobile preview in v1
* degrade to slider-only authoring

---

## 11.3 Export Quality / Memory

High-resolution exports may:

* spike GPU + JS heap (`readRenderTargetPixels` buffers)

Mitigation:

* fixed **2048²** MVP export (no arbitrary 4K in v1)
* tear down ephemeral `WebGLRenderTarget`s immediately post-capture

---

# 12. Suggested Folder Structure

```text
src/
├── components/
├── features/
│   ├── editor/          # placement UI + shell layout
│   ├── upload/
│   ├── rendering/       # CanvasTexture + R3F scene assemblies
│   └── export/          # WebGL RenderTarget PNG capture
├── store/
├── hooks/
├── assets/
├── utils/
├── routes/
└── shaders/             # Post-MVP only (custom garment shading)
```

---

# 13. MVP Milestones

## Phase 1 — Foundation

* React setup
* Three.js integration
* Basic scene

---

## Phase 2 — Assets & uploads

* Curated garment GLB wired from `/public` (or CDN) with sanity checks / loading errors
* PNG logo ingest + previews

---

## Phase 3 — Texture mapping pipeline

* `CanvasTexture` hook-up + disposable lifecycle
* Throttled redraw + `invalidate()`

---

## Phase 4 — Editor controls

* 2D print canvas drag / clamp
* sliders for scale / rotation parity

---

## Phase 5 — Lighting polish (within v1 simplicity)

* tune HDRI **or** key/fill directional setup
* **No** realtime shadow-map milestone for v1 sign-off

---

## Phase 6 — Export pipeline

* `WebGLRenderTarget` capture → PNG Blob download
* verify **2048²** fidelity budget

---

## Phase 7 — Telemetry & QA hooks (Post-MVP if time-constrained)

* golden export snapshot tests in CI stub (optional)



---

## Deferred out of MVP milestone ordering

Previously listed “heavy materials + shadow tuning” milestones are **explicitly backlog** aligned with Sections 5–6.

---

# 14. Success Metrics

## Product Metrics

* PNG export completion rate
* Session duration
* Successfully generated compositions per weekly active user cohort

---

## Technical Metrics

* Preview frame pacing (median / jank spikes)
* Redraw latency from drag end → screen stable
* Export wall-clock time vs device tier

---

## Definition of Done (visual / UX)

Operational acceptance checkpoints are enumerated in **Annex §17.4**.

---

# 15. Future Scalability

Potential future expansions:

* backend rendering
* cloud project storage
* AI integrations
* ecommerce integrations
* print provider integrations
* multi-product catalogs
* collaborative editing

---

# 16. Recommended MVP Scope (v1)

**Explicit allow-list — anything not listed ships later:**

| Area | Allowed in v1 |
|------|----------------|
| Garment geometry | Exactly **one** curated GLB in-repo or CDN-hosted |
| Logos | **Exactly one** raster layer — **PNG** only |
| Authoring UX | Desktop-first **2D print canvas** (drag + clamp) with mirrors via sliders |
| Rendering | Preview via **ambient + directional** lights; **`MeshStandardMaterial`**; **no realtime shadow maps** |
| Persistence | Stateless session (**no saved projects**) |
| Export | **PNG 2048×2048**, **offline `WebGLRenderTarget`**, **opaque output** |

**Anything else**—including user garment uploads, SVG/JPEG logos, multiple layers, textual decoration, garment recolor tooling, realtime shadows, parity mobile gestures, bespoke shader authoring—references **Sections 6 & 18** backlog.

---


# 17. Technical Annex (frozen contracts for v1 implementation)

## 17.1 UV printable area & coordination space

Implementation treats the editable surface as a **unit square `[0,1] × [0,1]`** mapped 1:1 onto a **`w × w`** compositing bitmap before promotion to **`CanvasTexture`**.

* Placement state stores **`u`,`v`** (logo centroid, `0–1`).
* Clamp margins (**`≥ 0.02`** normalized) preventing logos from touching seams — tunable constant in code (`PRINT_MARGIN`).
* The WebGL decal mesh must share the **same UV orientation** OR an equivalent linear map documented in README for technical artists swapping GLBs.
* Rotation is about the centroid **`θ` radians**.

## 17.2 File & decoding limits

### Curated garment (GLB)

* Target uncompressed download **`≤ 5 MB`**; Draco-encoding optional tightening.
* Hard fail gracefully with actionable message if device **`maxTextureSize` < 4096** (unsupported tier).

### Logo (PNG)

| Constraint | MVP value |
|------------|-----------|
| MIME | **`image/png` strictly** |
| File size ceiling | **10 MB** (reject politely) |
| Decode pixel cap | Resize longest side **`≤ 4096`** on ingest |

## 17.3 Export bitmap contract

| Field | MVP |
|-------|-----|
| Pixel dimensions | **2048 × 2048** locked |
| Color sampling | **RGBA8** |
| Transparency | Alpha **opaque (1)** across frame unless product revises §5.5 later |
| Pipeline | **`WebGLRenderTarget`**, **`readRenderTargetPixels`**, flipped row copy into **`ImageData`**, **PNG Blob** |

## 17.4 Definition of Done — visual checkpoints

The following snapshots must pass human QA on **Chrome Desktop** baseline:

1. **Idle preview**: garment renders without missing materials (“magenta glitch”).
2. **Logo drag** at midpoint keeps centroid inside normalized printable margins when overlay guides are toggled internally.
3. **Min viable scale**: logo stays legible — acceptable mild filtering softness, no catastrophic moiré.
4. **Rotation stress** at **`±45°`**: decal plane exhibits no UV tears / unintended stretching beyond art tolerance.
5. **Export parity**: squared PNG framing matches intentional camera orientation (marketing shot baseline documented by design).

(Optional automated perceptual snapshot test harness — Phase 13.7 backlog.)

---


# 18. Product Roadmap (v2 / v3 sketch)

High-level phased intent (not contractual dates):

```mermaid
timeline
    title Phased_rollout
    section v1_Validator
        Curated_garment_PNG_designer_Export2048 : MVP
    section v2_ProSMB
        Multi_layers_Save_Local_Materials_SVGTint : next
    section v3_Platform
        User_meshes_Typography_Backend_pod_AI : mature
```

| Track | Highlights |
|-------|------------|
| **v2 (“Pro SMB”)** | Multiple logo layers + z-order, local persistence (IndexedDB), garment color tint presets, improved materials / optional baked or very light shadows, rasterized SVG import, curated second garment |
| **v3 (“Platform”)** | Customer-supplied GLBs + automated UV QA, typography tooling, authenticated cloud persistence, POD / ecommerce integrations, selective AI-assisted blending gated by KPI proofs |

