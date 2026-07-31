# Meduverse — 3D Anatomy Model Integration Plan (Phase 1: Model Library & Viewer)

> **Scope of this document:** Get all 20 legally-cleared 3D anatomy models (already downloaded, license-audited, and organized in `anatomy-models/`) working correctly inside the app: a selectable list/menu of models, and clicking a model's name loads that exact model into a 3D viewer with no errors, no missing textures, no broken camera framing, and no memory leaks when switching between models.
>
> **Explicitly OUT of scope for this document** (deferred, already agreed with the project owner):
> - Per-substructure click-to-label / naming individual meshes inside a model (e.g. clicking the aorta within the Angiology model) — a separate labeling tool and metadata layer will be built later.
> - Mesh optimization / decimation / Draco compression — these are raw, unoptimized downloads (some are 4M+ triangles). This document does **not** cover performance optimization of the meshes themselves, only correct, stable loading and display of them as-is.
> - Cross-sections, layer toggling, physiological animation — future phases.
>
> Do not attempt any of the out-of-scope items above as part of this task. Keep this implementation focused and minimal-but-correct.

---

## 1. Current asset inventory (ground truth — use these exact names)

All 18 models live in `anatomy-models/` at the project root (sibling to `frontend/` and `backend/`, NOT inside either). Each is a folder containing Sketchfab's multi-file glTF export:
```
anatomy-models/<folder-name>/
├── license.txt
├── scene.gltf
├── scene.bin
└── textures/
    └── *.png / *.jpg / *.jpeg   (varies per model)
```

**Full list, grouped by category (use this exact grouping for the UI menu):**

| Category | Folder name (exact, case-sensitive) | Display name |
|---|---|---|
| Whole-body systems | `angiology` | Angiology (Vascular System) |
| Whole-body systems | `arthrology` | Arthrology (Joints) |
| Whole-body systems | `muscular_insertions` | Muscular Insertions |
| Whole-body systems | `myology` | Myology (Muscular System) |
| Whole-body systems | `neurology` | Neurology (Nervous System) |
| Whole-body systems | `splanchnology` | Splanchnology (Internal Organs) |
| Heart | `human_heart` | Human Heart |
| Heart | `realistic_human_heart` | Realistic Human Heart |
| Brain | `model_of_a_human_brain` | Model of a Human Brain |
| Brain | `brain_areas` | Brain Areas |
| Kidney / Urinary | `human_kidney` | Human Kidney |
| Kidney / Urinary | `kidney` | Kidney |
| Kidney / Urinary | `nephron` | Nephron |
| Digestive | `liver` | Liver |
| Digestive | `liver_3` | Liver (Alternate) |
| Digestive | `inside_of_the_stomach` | Inside of the Stomach |
| Respiratory | `human_diaphragm` | Human Diaphragm |
| Respiratory | `bronchi_collection_of_thunthu` | Bronchi |

**Known technical facts about these files (confirmed by direct inspection — treat as ground truth, do not re-derive):**
- Mesh node names inside each `scene.gltf` are **generic and non-descriptive** (`Object_2`, `Object_3`, etc. — except Brain Areas, which has semi-descriptive `Brain_Part_01` style names). Do **not** attempt to build per-structure labels from these names — that's explicitly deferred.
- Angiology has **208 separate mesh nodes** and is one of the heaviest files (millions of triangles). Human Heart has 20 mesh nodes. Brain Areas has 6. Every model varies significantly in mesh count and triangle density — the implementation must not assume a fixed complexity budget.
- These are **raw, unmodified downloads** — do not decimate, re-export, or otherwise alter the geometry/texture files as part of this task.

---

## 2. Target folder structure

```
meduverse-main/
├── anatomy-models/                        # UNTOUCHED master/source copy (already exists, already audited)
│   ├── ATTRIBUTIONS.md
│   ├── angiology/
│   ├── human_heart/
│   └── ... (all 18)
│
├── frontend/
│   ├── public/
│   │   └── models/
│   │       └── anatomy/                   # NEW — served copy, created by this task
│   │           ├── angiology/
│   │           │   ├── scene.gltf
│   │           │   ├── scene.bin
│   │           │   └── textures/...
│   │           ├── human_heart/
│   │           │   └── ...
│   │           └── ... (all 18, same internal structure preserved exactly)
│   │
│   └── src/
│       ├── data/
│       │   ├── anatomyModelRegistry.js     # NEW — the list of models + metadata (Section 3)
│       │   └── attributions.js             # NEW — license/credit data for the in-app Credits display
│       │
│       └── components/
│           └── anatomy3d/                  # NEW — this feature's components (Section 5)
│               ├── AnatomyModelViewer.jsx
│               ├── ModelScene.jsx
│               ├── ModelSelectorList.jsx
│               ├── ModelErrorBoundary.jsx
│               └── AttributionBadge.jsx
```

### Step-by-step for this section
1. **Copy** (do not move) each of the 18 folders from `anatomy-models/` into `frontend/public/models/anatomy/`, preserving the exact internal folder structure (`scene.gltf`, `scene.bin`, `textures/` all stay together, in the same relative arrangement). This is critical — see Section 6, Pitfall #1, for why the relative structure must be preserved exactly.
2. Do **not** rename any files inside each folder (`scene.gltf`, `scene.bin` must keep those exact names — the `.gltf` file internally references `scene.bin` and the texture files by relative path, and renaming breaks that reference).
3. You *may* rename the top-level folder itself if needed for consistency, but the names in the table in Section 1 are already clean (lowercase, underscored, no spaces) — reuse them as-is inside `public/models/anatomy/` so folder names match the registry exactly.
4. **Do not commit these large binary asset folders directly into git** without first setting up Git LFS (Large File Storage) for `frontend/public/models/anatomy/**`, or explicitly excluding them from version control and documenting a separate "fetch assets" step in the project README. Committing tens/hundreds of MB of raw binary assets directly bloats the repository permanently, even if later replaced by optimized versions. Set up `.gitattributes` for Git LFS tracking (`*.bin filter=lfs diff=lfs merge=lfs -text`, `*.png filter=lfs ...`, etc.) as part of this task, or add `frontend/public/models/anatomy/` to `.gitignore` and document the manual copy step in the README — pick one approach and apply it consistently, don't leave it ambiguous.

---

## 3. Data registry — the single source of truth for "what models exist"

Create `frontend/src/data/anatomyModelRegistry.js`:

```js
// frontend/src/data/anatomyModelRegistry.js

// IMPORTANT: `folder` must exactly match the folder name under
// frontend/public/models/anatomy/<folder>/scene.gltf
// Do not hardcode absolute paths elsewhere in the app — always build
// the path from this registry so there is exactly one place to fix
// if the serving location ever changes.

export const ANATOMY_MODEL_CATEGORIES = [
  {
    id: "whole-body-systems",
    label: "Whole-Body Systems",
    models: [
      { id: "angiology", name: "Angiology (Vascular System)", folder: "angiology" },
      { id: "arthrology", name: "Arthrology (Joints)", folder: "arthrology" },
      { id: "muscular_insertions", name: "Muscular Insertions", folder: "muscular_insertions" },
      { id: "myology", name: "Myology (Muscular System)", folder: "myology" },
      { id: "neurology", name: "Neurology (Nervous System)", folder: "neurology" },
      { id: "splanchnology", name: "Splanchnology (Internal Organs)", folder: "splanchnology" },
    ],
  },
  {
    id: "heart",
    label: "Heart",
    models: [
      { id: "human_heart", name: "Human Heart", folder: "human_heart" },
      { id: "realistic_human_heart", name: "Realistic Human Heart", folder: "realistic_human_heart" },
    ],
  },
  {
    id: "brain",
    label: "Brain",
    models: [
      { id: "model_of_a_human_brain", name: "Model of a Human Brain", folder: "model_of_a_human_brain" },
      { id: "brain_areas", name: "Brain Areas", folder: "brain_areas" },
    ],
  },
  {
    id: "kidney-urinary",
    label: "Kidney / Urinary",
    models: [
      { id: "human_kidney", name: "Human Kidney", folder: "human_kidney" },
      { id: "kidney", name: "Kidney", folder: "kidney" },
      { id: "nephron", name: "Nephron", folder: "nephron" },
    ],
  },
  {
    id: "digestive",
    label: "Digestive",
    models: [
      { id: "liver", name: "Liver", folder: "liver" },
      { id: "liver_3", name: "Liver (Alternate)", folder: "liver_3" },
      { id: "inside_of_the_stomach", name: "Inside of the Stomach", folder: "inside_of_the_stomach" },
    ],
  },
  {
    id: "respiratory",
    label: "Respiratory",
    models: [
      { id: "human_diaphragm", name: "Human Diaphragm", folder: "human_diaphragm" },
      { id: "bronchi_collection_of_thunthu", name: "Bronchi", folder: "bronchi_collection_of_thunthu" },
    ],
  },
];

// Flat lookup helper — build once, reuse everywhere instead of nesting loops repeatedly
export const ANATOMY_MODELS_FLAT = ANATOMY_MODEL_CATEGORIES.flatMap((cat) =>
  cat.models.map((m) => ({ ...m, categoryId: cat.id, categoryLabel: cat.label }))
);

export function getModelPath(folder) {
  // import.meta.env.BASE_URL resolves correctly whether the app is served
  // from the domain root or a subpath in production — never hardcode "/models/..."
  return `${import.meta.env.BASE_URL}models/anatomy/${folder}/scene.gltf`;
}

export function getModelById(id) {
  return ANATOMY_MODELS_FLAT.find((m) => m.id === id) || null;
}
```

This registry is the **only** place model folder names are declared. Every component below reads from it — never hardcode a folder name or path string anywhere else.

---

## 4. Attribution data (satisfies the license requirement inside the app itself)

Create `frontend/src/data/attributions.js` using the content already prepared in `anatomy-models/ATTRIBUTIONS.md` (18 entries: title, folder, author, license, source URL). Structure it as an array of objects keyed by `folder` so `AttributionBadge.jsx` (Section 5) can look up the currently-displayed model's credit instantly:

```js
// frontend/src/data/attributions.js
export const MODEL_ATTRIBUTIONS = {
  angiology: {
    title: "Angiology",
    author: "Z-Anatomy",
    authorUrl: "https://sketchfab.com/Z-Anatomy",
    license: "CC-BY-SA-4.0",
    licenseUrl: "http://creativecommons.org/licenses/by-sa/4.0/",
    sourceUrl: "https://sketchfab.com/3d-models/angiology-0caae8f894cc40b69f3f78adf14b9665",
  },
  // ... repeat for all 18 folders, using the exact credit data from ATTRIBUTIONS.md
  // model_of_a_human_brain uses license "CC0-1.0" — still include it for consistency/good practice
};
```
Populate all 18 entries from the already-generated `ATTRIBUTIONS.md` — the data (title, author, license, URLs) is already finalized there; this step is just reformatting it as importable JS.

---

## 5. Component architecture

### 5.1 `AnatomyModelViewer.jsx` — top-level page/section component
**Responsibility:** owns which model is currently selected (React state), renders the category/model selector list alongside the 3D canvas, and passes the selected model down.

Key implementation points:
- State: `const [selectedModelId, setSelectedModelId] = useState(ANATOMY_MODELS_FLAT[0].id)` — default to the first model so the viewer never opens empty.
- Renders `<ModelSelectorList selectedModelId={selectedModelId} onSelect={setSelectedModelId} />` and `<ModelScene modelId={selectedModelId} />` side by side (sidebar + main viewport layout, consistent with the rest of the app's MUI-based layout).
- Renders `<AttributionBadge folder={getModelById(selectedModelId)?.folder} />` overlaid on or below the viewer, always visible for whichever model is currently loaded.

### 5.2 `ModelSelectorList.jsx` — the clickable menu
**Responsibility:** renders `ANATOMY_MODEL_CATEGORIES` as a grouped, clickable list (MUI `List`/`ListItemButton` grouped under `ListSubheader` per category, consistent with existing app styling).
- Each item's `onClick` calls `onSelect(model.id)` — nothing more complex than that. Highlight the currently-selected item (`selected={model.id === selectedModelId}` on `ListItemButton`).
- This is a plain, fast-rendering list — no 3D logic lives here at all.

### 5.3 `ModelScene.jsx` — the actual 3D rendering, one model at a time
**This is the component most likely to cause bugs if built carelessly — follow this exactly.**

```jsx
// frontend/src/components/anatomy3d/ModelScene.jsx
import { Suspense, useEffect, useRef } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, useGLTF, useProgress, Html, Center } from "@react-three/drei";
import * as THREE from "three";
import { getModelById, getModelPath } from "../../data/anatomyModelRegistry";
import ModelErrorBoundary from "./ModelErrorBoundary";

function Loader() {
  const { progress } = useProgress();
  return <Html center>{Math.round(progress)}% loaded</Html>;
}

function LoadedModel({ path }) {
  const { scene } = useGLTF(path);
  const { camera, controls } = useThree();

  useEffect(() => {
    // CRITICAL: auto-frame the camera to each model's actual bounding box.
    // These raw exports are NOT normalized in scale or origin — one model
    // might be centered at the world origin at "human scale", another might
    // be offset far from origin or absurdly large/small. Without this, most
    // models will appear as a tiny speck or fill the entire screen, or be
    // completely out of view. This block must run every time a new model loads.
    const box = new THREE.Box3().setFromObject(scene);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1;

    camera.position.set(center.x, center.y, center.z + maxDim * 2);
    camera.near = maxDim / 100;
    camera.far = maxDim * 100;
    camera.updateProjectionMatrix();

    if (controls) {
      controls.target.copy(center);
      controls.update();
    }
  }, [scene, camera, controls]);

  return <primitive object={scene} />;
}

export default function ModelScene({ modelId }) {
  const model = getModelById(modelId);
  const path = model ? getModelPath(model.folder) : null;

  return (
    <ModelErrorBoundary key={modelId}>
      {/* `key={modelId}` on the outer boundary forces a full remount when the
          selected model changes — this is what guarantees the previous
          model's geometry/textures are properly disposed of by Three.js
          instead of silently accumulating in memory across many switches. */}
      <Canvas camera={{ fov: 45 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 10, 5]} intensity={1} />
        <Suspense fallback={<Loader />}>
          {path && <LoadedModel path={path} />}
        </Suspense>
        <OrbitControls makeDefault />
      </Canvas>
    </ModelErrorBoundary>
  );
}
```

**Why the `key={modelId}` on the remounted boundary matters (do not remove it):** `useGLTF` caches loaded models internally. Simply changing the `path` prop on a long-lived `<Canvas>`/component tree does not guarantee the previous model's GPU buffers are released — over many model switches in one session, memory usage climbs and the tab can eventually crash or become sluggish. Forcing a full unmount/remount via the `key` prop is the simplest reliable fix. As a secondary safeguard, also call `useGLTF.clear(previousPath)` in a cleanup function if further memory testing (Section 7) shows it's still needed.

### 5.4 `ModelErrorBoundary.jsx` — don't let one broken model crash the page
```jsx
// frontend/src/components/anatomy3d/ModelErrorBoundary.jsx
import { Component } from "react";

export default class ModelErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error, info) {
    console.error("Anatomy model failed to load:", error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 24, textAlign: "center" }}>
          Sorry — this 3D model couldn't be loaded. Please try selecting a different model.
        </div>
      );
    }
    return this.props.children;
  }
}
```
Every model load attempt must be wrapped in this boundary. A malformed file, a 404'd texture, or a WebGL context issue on one model must never take down the rest of the page or force a full app reload.

### 5.5 `AttributionBadge.jsx`
Small, unobtrusive overlay (MUI `Chip` or similar) showing: `"<Model Title>" by <Author> — <License>`, linking out to the Sketchfab source URL. Pulls its data from `MODEL_ATTRIBUTIONS[folder]` (Section 4). Must update immediately when the selected model changes — no stale attribution shown for the wrong model.

---

## 6. Pitfalls to explicitly guard against (this section is the difference between "works on my machine" and "works, period")

### Pitfall 1 — Broken relative texture paths
Each `scene.gltf` references its textures using a **relative path** (e.g. `textures/diaphragm_mat_1_baseColor.png`), relative to where `scene.gltf` itself sits. If the folder structure is flattened, renamed, or partially copied during the move into `public/models/anatomy/`, textures will fail to load — models will render as flat grey/white or with visible "missing texture" placeholder patterns, with 404 errors in the browser console for each texture file. **Verify after copying:** open browser dev tools Network tab while loading each model in dev mode and confirm zero 404s.

### Pitfall 2 — Camera framing per model
Already addressed by the bounding-box auto-frame logic in Section 5.3 — **do not skip this**. Without it, several models will likely appear either invisible (camera positioned incorrectly relative to model scale) or absurdly zoomed in/out. Test every single one of the 18 models individually after implementation — do not assume "if 3 models work, they all work," since scale/origin varies file to file.

### Pitfall 3 — Vite base path in production builds
Never hardcode `/models/anatomy/...` as an absolute path string anywhere. Always build paths through `getModelPath()` (Section 3), which uses `import.meta.env.BASE_URL`. If the app is ever deployed under a subpath (e.g. `https://example.com/meduverse/`) rather than domain root, hardcoded absolute paths will silently 404 in production while working fine in local dev — a classic "works on my machine" bug. Verify this specifically by running `npm run build && npm run preview` (not just `npm run dev`) and confirming all 18 models still load correctly.

### Pitfall 4 — Filename case sensitivity
Local development on Windows/macOS is case-*insensitive* for file paths by default; production Linux hosting is case-*sensitive*. A folder named `Human_Heart` referenced in code as `human_heart` will work in local dev and 404 in production. **Follow the exact lowercase folder names given in Section 1's table, with no deviation, in both the actual folder names on disk and every reference to them in code.**

### Pitfall 5 — Memory growth from repeated model switching
Covered in Section 5.3 — verify with the memory-profiling check in Section 7, don't just assume the `key`-remount fix is sufficient without checking.

### Pitfall 6 — Large model load times with no feedback
Some of these files are large (Angiology's 208-mesh, multi-million-triangle file will take noticeably longer to parse/download than Brain Areas' 6-mesh file). The `<Loader />` progress component (Section 5.3, via `useProgress` from drei) must be visibly working for every model, not just the small ones — verify on a throttled network connection (Chrome DevTools → Network → Throttling → "Slow 3G") that the percentage loader actually displays and updates rather than showing a blank canvas during load.

### Pitfall 7 — Git repository bloat
Covered in Section 2, Step 4 — do not skip setting up Git LFS or an equivalent exclusion strategy before committing these assets.

---

## 7. Acceptance checklist (do not consider this task complete until every item passes)

- [ ] All 18 models are present under `frontend/public/models/anatomy/<folder>/`, matching the exact folder names in Section 1's table.
- [ ] `anatomyModelRegistry.js` and `attributions.js` are created and contain all 18 entries with zero typos in folder names (cross-check character-for-character against actual folder names on disk).
- [ ] Every one of the 18 models, selected individually from the menu, loads with **zero console errors and zero 404 network requests** (check dev tools for each one, don't spot-check a few and assume the rest are fine).
- [ ] Every model is framed reasonably in view immediately on load (not invisible, not absurdly zoomed) — verified individually, since scale/origin varies per file.
- [ ] Switching between models repeatedly (at least 10-15 switches in one session, including switching to/from Angiology, the heaviest file) does not cause continuously climbing memory usage in the browser's Performance/Memory dev tools — confirm memory is released, not just assumed.
- [ ] The loading indicator visibly appears and updates during load for at least one large model tested under throttled network conditions.
- [ ] The correct attribution (title/author/license) is shown for whichever model is currently displayed, and updates immediately on switching.
- [ ] A deliberately broken/missing model path (test by temporarily renaming a folder) shows the error-boundary fallback message instead of crashing the page or leaving a blank screen.
- [ ] `npm run build && npm run preview` — production build — is tested directly, not just `npm run dev`, and all 18 models still load correctly (this specifically catches the base-path pitfall).
- [ ] Large binary assets under `frontend/public/models/anatomy/` are handled via Git LFS or explicitly excluded from version control with the fetch step documented — not silently committed as regular large binary blobs.

---

## 8. Explicitly deferred (do not build these now — listed here only so scope stays contained)

- Per-mesh click-to-identify / labeling individual anatomical substructures within a model.
- Mesh decimation, Draco/Meshopt compression, or any geometry/texture optimization.
- Layer toggling, cross-section clipping planes, physiological animation.
- Tying model display into the existing `anatomy_systems` Firestore quiz content.

These will be scoped in separate follow-up documents once this foundational viewer is confirmed working end-to-end.

---

*This plan assumes the 18 models and their license audit (`ATTRIBUTIONS.md`) are already finalized, as they are. Build exactly to this scope — a correct, stable, no-error model browser/viewer — and no further, so the next phase (labeling tool + metadata layer) has a solid foundation to build on.*
