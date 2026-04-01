# EarthX Full Refactor Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Complete refactoring of EarthX from monolithic structure to plugin-based layered architecture with real API integration, theme switching, and bilingual support.

**Architecture:** 5-layer architecture (Foundation → Core → Theme → Features → UI). Foundation provides infrastructure. Core handles 3D globe rendering. Theme enables hot-swappable visual styles. Features are pluggable species modules (Bird first). UI is pure presentation.

**Tech Stack:** React 19, TypeScript 5, Three.js + R3F, Zustand 5, TanStack Query 5, Axios, Howler.js, Vite 8, CSS Modules + CSS Variables

**Spec:** `docs/superpowers/specs/2026-03-30-earthx-full-refactor-design.md`

---

## Execution Phases

```
Phase 1: Foundation Layer  (no dependencies)
Phase 2: Core + Theme      (parallel, both depend only on Foundation)
Phase 3: Data Layer        (depends on Foundation)
Phase 4: Bird Plugin       (depends on Data + Core)
Phase 5: UI Layer          (depends on Theme + Core + Features)
Phase 6: Integration       (depends on all)
```

---

## Chunk 1: Foundation Layer

*Types, event bus, stores, API client, i18n*

### Task 1: Create shared type definitions

**Files:**
- Create: `src/foundation/types/index.ts`
- Create: `src/foundation/types/geo.ts`
- Create: `src/foundation/types/species.ts`
- Create: `src/foundation/types/api.ts`
- Create: `src/foundation/types/theme.ts`

- [ ] **Step 1: Create geo types** (`src/foundation/types/geo.ts`)
  - `LatLng`: `{ lat: number; lng: number }`
  - `GeoBounds`: `{ north: number; south: number; east: number; west: number }`
  - `GeoPosition`: extends LatLng with optional `altitude`
  - `ZoomLevel`: union type `"continent" | "country" | "region" | "city"`
  - Zoom level distance ranges (continent: 5-10, country: 3-5, region: 2-3, city: 1.5-2)

- [ ] **Step 2: Create species types** (`src/foundation/types/species.ts`)
  - `Species`: `{ id, name: {zh, en}, scientificName, taxonomy, conservationStatus, image? }`
  - `SpeciesDetail`: extends Species with `description, distribution, media: MediaItem[], audio: AudioItem[]`
  - `Occurrence`: `{ id, speciesId, position: LatLng, date, source }`
  - `MediaItem`: `{ url, type: "image"|"video", title?, license? }`
  - `AudioItem`: `{ url, title?, recorder?, duration? }`
  - `ConservationStatus`: `"LC"|"NT"|"VU"|"EN"|"CR"|"EW"|"EX"|"DD"`
  - `SpeciesFilter`: `{ conservationStatus?, taxonomy?, query? }`
  - `MarkerStrategy`: `{ city: "individual", region: "clustered", country: "heatmap", continent: "density" }`

- [ ] **Step 3: Create API types** (`src/foundation/types/api.ts`)
  - `DataAdapter` interface: `id, priority, searchSpecies(), getSpeciesDetail(), getOccurrences(), getMedia(), healthCheck()`
  - `ApiResponse<T>`: `{ data: T, source: string, cached: boolean, timestamp: number }`
  - `ApiError` with categories: `NETWORK_ERROR, RATE_LIMITED, INVALID_DATA, NOT_FOUND`
  - `CircuitBreakerState`: `"closed" | "open" | "half-open"`

- [ ] **Step 4: Create theme types** (`src/foundation/types/theme.ts`)
  - `Theme` interface as defined in spec Section 5.2 (globe params, UI tokens, marker styles)
  - `ThemeDescriptor` for 3D rendering params
  - `DesignTokens` for UI (colors, fonts, radius, spacing)

- [ ] **Step 5: Create barrel export** (`src/foundation/types/index.ts`)
  - Re-export all types

- [ ] **Step 6: Commit**

```bash
git add src/foundation/
git commit -m "feat(foundation): add shared type definitions"
```

### Task 2: Event bus

**Files:**
- Create: `src/foundation/events/EventBus.ts`
- Create: `src/foundation/events/index.ts`

- [ ] **Step 1: Implement EventBus** (`src/foundation/events/EventBus.ts`)
  - Typed event bus with `on(event, handler)`, `off(event, handler)`, `emit(event, data)`
  - Generic type-safe signatures
  - Built-in event types: `marker:click`, `camera:flyComplete`, `theme:change`, `species:select`, `error`
  - `clear()` method to remove all listeners
  - Singleton export `eventBus`

- [ ] **Step 2: Commit**

```bash
git add src/foundation/events/
git commit -m "feat(foundation): add typed event bus"
```

### Task 3: Zustand stores

**Files:**
- Create: `src/foundation/store/globeStore.ts`
- Create: `src/foundation/store/themeStore.ts`
- Create: `src/foundation/store/speciesStore.ts`
- Create: `src/foundation/store/uiStore.ts`
- Create: `src/foundation/store/audioStore.ts`
- Create: `src/foundation/store/index.ts`

- [ ] **Step 1: globeStore**
  - State: `cameraPosition, targetPosition, zoomLevel, isAnimating, autoRotateEnabled`
  - Actions: `flyTo(lat, lng, distance, duration?)`, `resetToDefault()`, `setZoomLevel(level)`, `setAnimating(bool)`, `clearTargetPosition()`
  - Default: Beijing (39.9042, 116.4074), zoom continent, auto-rotate on

- [ ] **Step 2: themeStore**
  - State: `currentThemeId, isTransitioning`
  - Actions: `setTheme(id)`, `setTransitioning(bool)`
  - Default: "scientific"

- [ ] **Step 3: speciesStore**
  - State: `selectedSpeciesId, speciesList, selectedMarkerId, filterOptions, isLoading`
  - Actions: `selectSpecies(id?)`, `setSpeciesList(list)`, `selectMarker(id?)`, `setFilter(options)`, `setLoading(bool)`

- [ ] **Step 4: uiStore**
  - State: `isMobile, leftPanelOpen, rightPanelOpen, searchOpen, error: {message?, retryFn?}`
  - Actions: `detectMobile()`, `toggleLeftPanel()`, `toggleRightPanel()`, `toggleSearch()`, `setError(msg, retryFn?)`, `clearError()`
  - Listen to `window.resize` for mobile detection

- [ ] **Step 5: audioStore**
  - State: `currentAudio, isPlaying, volume, progress, duration`
  - Actions: `play(url, metadata?)`, `pause()`, `stop()`, `setVolume(v)`, `setProgress(p)`

- [ ] **Step 6: Barrel export + commit**

```bash
git add src/foundation/store/
git commit -m "feat(foundation): add Zustand stores"
```

### Task 4: API client with circuit breaker

**Files:**
- Create: `src/foundation/api/httpClient.ts`
- Create: `src/foundation/api/circuitBreaker.ts`
- Create: `src/foundation/api/index.ts`

- [ ] **Step 1: Implement CircuitBreaker** (`src/foundation/api/circuitBreaker.ts`)
  - States: closed (normal), open (failing), half-open (retrying)
  - Config: `failureThreshold: 3, resetTimeout: 30000, halfOpenMaxAttempts: 1`
  - Methods: `execute(fn)`, `getState()`, `reset()`, `recordSuccess()`, `recordFailure()`

- [ ] **Step 2: Implement httpClient** (`src/foundation/api/httpClient.ts`)
  - Axios instance with `timeout: 10000`
  - Request interceptor: add circuit breaker wrapping
  - Response interceptor: error categorization (NETWORK_ERROR, RATE_LIMITED, etc.)
  - Retry with exponential backoff (1s, 2s, 4s) for 5xx and network errors
  - No retry for 4xx

- [ ] **Step 3: Commit**

```bash
git add src/foundation/api/
git commit -m "feat(foundation): add HTTP client with circuit breaker"
```

### Task 5: i18n system

**Files:**
- Create: `src/foundation/i18n/locales/zh.json`
- Create: `src/foundation/i18n/locales/en.json`
- Create: `src/foundation/i18n/i18n.ts`
- Create: `src/foundation/i18n/index.ts`

- [ ] **Step 1: Create locale files** with keys for: nav, search, species, theme, audio, errors, common

- [ ] **Step 2: Implement i18n module**
  - `useTranslation()` hook returning `{ t, locale, setLocale }`
  - Auto-detect browser language
  - Nested key support: `t("species.detail.title")`
  - React context for reactivity

- [ ] **Step 3: Commit**

```bash
git add src/foundation/i18n/
git commit -m "feat(foundation): add i18n system with zh/en locales"
```

---

## Chunk 2: Core Layer (Globe Engine)

*Coordinate system, globe renderer, camera system, plugin host*

### Task 6: Coordinate system

**Files:**
- Create: `src/core/coordinates.ts`

- [ ] **Step 1: Implement coordinate conversions**
  - `latLngToVector3(lat, lng, radius=1, altitude=0)` → `THREE.Vector3`
  - `vector3ToLatLng(vector)` → `{ lat, lng, altitude }`
  - `projectToScreen(vector3, camera, renderer)` → `{ x, y }` screen coords
  - Use equirectangular projection as in existing code (phi/theta formula from spec)

- [ ] **Step 2: Commit**

```bash
git add src/core/coordinates.ts
git commit -m "feat(core): add coordinate conversion system"
```

### Task 7: Globe renderer

**Files:**
- Create: `src/core/GlobeSphere.tsx`
- Create: `src/core/Atmosphere.tsx`
- Create: `src/core/StarField.tsx`
- Create: `src/core/CloudLayer.tsx`
- Create: `src/core/GlobeScene.tsx`

- [ ] **Step 1: GlobeSphere** — Earth sphere with texture, accepts `theme.globe` params
- [ ] **Step 2: Atmosphere** — Fresnel-based glow shader, color/intensity from theme
- [ ] **Step 3: StarField** — Points geometry particle system, count/size from theme
- [ ] **Step 4: CloudLayer** — Semi-transparent sphere with rotation animation, opacity/speed from theme
- [ ] **Step 5: GlobeScene** — Composes all above + `<Canvas>` from R3F + `PluginHost` context
- [ ] **Step 6: Commit**

```bash
git add src/core/
git commit -m "feat(core): add globe renderer components"
```

### Task 8: Camera system

**Files:**
- Create: `src/core/CameraSystem.tsx`

- [ ] **Step 1: Implement camera system**
  - OrbitControls from drei with config from `globeStore.cameraConfig`
  - `flyTo` animation using `useFrame` + cubic easing over 1.5s
  - Zoom level calculation based on camera distance to globe center
  - Auto-rotation toggle (stops when `targetPosition` is set)
  - Mouse raycasting → emit lat/lng via event bus
  - Account for globe rotation via inverse quaternion

- [ ] **Step 2: Commit**

```bash
git add src/core/CameraSystem.tsx
git commit -m "feat(core): add camera system with flyTo and zoom levels"
```

### Task 9: Plugin host

**Files:**
- Create: `src/core/PluginHost.tsx`
- Create: `src/core/index.ts`

- [ ] **Step 1: Implement PluginHost context**
  - React Context exposing `getScene()`, `getCamera()`, `registerPlugin()`, `unregisterPlugin()`
  - Maintains list of registered plugins
  - Renders plugin marker components inside `<Canvas>`

- [ ] **Step 2: Barrel export**

- [ ] **Step 3: Commit**

```bash
git add src/core/PluginHost.tsx src/core/index.ts
git commit -m "feat(core): add plugin host context"
```

---

## Chunk 3: Theme Layer

*ThemeProvider, scientific theme, CSS variable injection*

### Task 10: Theme types and provider

**Files:**
- Create: `src/theme/ThemeProvider.tsx`
- Create: `src/theme/useTheme.ts`
- Create: `src/theme/index.ts`

- [ ] **Step 1: ThemeProvider**
  - React Context providing `theme, setTheme, isTransitioning`
  - Injects CSS variables for UI tokens on `:root`
  - Switches theme atomically (all tokens or none)
  - Listens to `themeStore.currentThemeId`

- [ ] **Step 2: useTheme hook**
  - Returns `{ theme, setTheme, isTransitioning, tokens }`
  - Convenience accessor for theme values

- [ ] **Step 3: Commit**

```bash
git add src/theme/
git commit -m "feat(theme): add ThemeProvider and useTheme hook"
```

### Task 11: Scientific theme

**Files:**
- Create: `src/theme/themes/scientific.ts`

- [ ] **Step 1: Implement scientific theme**
  - Globe: earth-day.jpg texture, blue atmosphere (#4fc3f7), 5000 stars, clouds opacity 0.4
  - Lighting: ambient (0.4, #404060), directional (1.0, [5,3,5], #ffffff)
  - Post-processing: bloom 0.3, ssao true
  - UI tokens: dark bg (#0a0a1a), surface (#1a1a2e), primary (#4fc3f7), accent (#ff6f00)
  - Marker: bird (#ff6f00, glow), plant (#4caf50, no glow), pulse (2s, 1.5x)
  - Font: Inter

- [ ] **Step 2: Commit**

```bash
git add src/theme/themes/
git commit -m "feat(theme): add scientific theme (default)"
```

---

## Chunk 4: Data Layer

*DataAdapter interface, GBIF adapter, fallback adapter, data manager*

### Task 12: DataAdapter interface + DataAdapterManager

**Files:**
- Create: `src/foundation/api/DataAdapter.ts`
- Create: `src/foundation/api/DataAdapterManager.ts`

- [ ] **Step 1: DataAdapterManager**
  - `registerAdapter(adapter)`, `getAdapter(id)`
  - Unified methods: `searchSpecies()`, `getSpeciesDetail()`, `getOccurrences()`, `getMedia()`
  - Automatic fallback: try by priority order, catch errors, fall through to next
  - Returns `ApiResponse<T>` with source/cached info
  - Circuit breaker per adapter
  - TanStack Query integration for caching

- [ ] **Step 2: Commit**

```bash
git add src/foundation/api/
git commit -m "feat(data): add DataAdapterManager with fallback chain"
```

### Task 13: GBIF adapter

**Files:**
- Create: `src/features/species/adapters/gbifAdapter.ts`

- [ ] **Step 1: Implement GBIF adapter**
  - Base URL: `https://api.gbif.org/v1/`
  - `searchSpecies()` → `GET /species/search?name={query}` with field mapping to our `Species` type
  - `getSpeciesDetail()` → `GET /species/{id}` + media from `/species/{id}/media`
  - `getOccurrences()` → `GET /occurrence/search?speciesKey={key}&decimalLatitude/Longitude bounds`
  - `getMedia()` → `GET /species/{id}/media`
  - `healthCheck()` → `GET /` with timeout check
  - Priority: 1 (primary)
  - Circuit breaker enabled

- [ ] **Step 2: Commit**

```bash
git add src/features/species/adapters/
git commit -m "feat(data): add GBIF adapter"
```

### Task 14: Fallback adapter (local data)

**Files:**
- Create: `src/features/species/adapters/fallbackAdapter.ts`
- Move: `public/data/birds.json` (already exists)

- [ ] **Step 1: Implement FallbackAdapter**
  - Loads `public/data/birds.json`
  - Returns local bird data mapped to `Species[]` / `SpeciesDetail` / `Occurrence[]`
  - Priority: 100 (last resort)
  - Always healthy (local data never fails)

- [ ] **Step 2: Commit**

```bash
git add src/features/species/adapters/
git commit -m "feat(data): add fallback adapter with local bird data"
```

---

## Chunk 5: Bird Plugin + Audio

*Species plugin registry, bird plugin implementation, marker rendering, audio system*

### Task 15: Species plugin registry

**Files:**
- Create: `src/features/species/PluginRegistry.ts`
- Create: `src/features/species/types.ts`

- [ ] **Step 1: Plugin registry**
  - `register(plugin)`, `getPlugin(id)`, `getAllPlugins()`, `unregister(id)`
  - Type-safe: plugins must implement `SpeciesPlugin` interface
  - Lifecycle management: `onRegister`, `onActivate`, `onDeactivate`, `onUnregister`

- [ ] **Step 2: Commit**

```bash
git add src/features/species/
git commit -m "feat(species): add species plugin registry"
```

### Task 16: Bird plugin

**Files:**
- Create: `src/features/species/bird/BirdPlugin.ts`
- Create: `src/features/species/bird/index.ts`
- Create: `src/features/species/bird/BirdMarker.tsx`
- Create: `src/features/species/bird/BirdDetailPanel.tsx`
- Create: `src/features/species/bird/BirdDetailPanel.module.css`
- Create: `src/features/species/bird/BirdListPanel.tsx`
- Create: `src/features/species/bird/BirdListPanel.module.css`

- [ ] **Step 1: BirdPlugin** — Implements `SpeciesPlugin` interface, uses DataAdapterManager for data
- [ ] **Step 2: BirdMarker** — 3D marker with pulse animation, hover card, conservation color coding. Uses theme marker styles.
- [ ] **Step 3: BirdDetailPanel** — Slide-in panel: image, name, scientific name, conservation badge, description, audio player slot, photo gallery
- [ ] **Step 4: BirdListPanel** — Left sidebar: filterable list of birds with search, conservation filter
- [ ] **Step 5: Commit**

```bash
git add src/features/species/bird/
git commit -m "feat(bird): add bird plugin with markers, detail and list panels"
```

### Task 17: Audio system

**Files:**
- Create: `src/features/audio/AudioService.ts`
- Create: `src/features/audio/AudioPlayer.tsx`
- Create: `src/features/audio/AudioPlayer.module.css`
- Create: `src/features/audio/index.ts`

- [ ] **Step 1: AudioService** — Howler.js wrapper with fade in/out, single playback, progress tracking
- [ ] **Step 2: AudioPlayer** — UI component: play/pause button, progress bar, volume slider, waveform placeholder
- [ ] **Step 3: Commit**

```bash
git add src/features/audio/
git commit -m "feat(audio): add audio service and player component"
```

---

## Chunk 6: UI Layer

*Layout, panels, controls, overlays, mobile, error boundaries*

### Task 18: App layout + TopBar

**Files:**
- Create: `src/ui/layout/AppLayout.tsx`
- Create: `src/ui/layout/AppLayout.module.css`
- Create: `src/ui/layout/TopBar.tsx`
- Create: `src/ui/layout/TopBar.module.css`
- Create: `src/ui/layout/BottomBar.tsx`
- Create: `src/ui/layout/BottomBar.module.css`

- [ ] **Step 1: AppLayout** — Responsive container: desktop = left panel + globe + right panel, mobile = full-screen globe + bottom sheet
- [ ] **Step 2: TopBar** — Semi-transparent: logo "EarthX", language toggle, theme switcher, about button
- [ ] **Step 3: BottomBar** — Coordinate display, zoom level indicator
- [ ] **Step 4: Commit**

```bash
git add src/ui/layout/
git commit -m "feat(ui): add app layout, top bar and bottom bar"
```

### Task 19: Search panel + controls

**Files:**
- Create: `src/ui/panels/SearchPanel.tsx`
- Create: `src/ui/panels/SearchPanel.module.css`
- Create: `src/ui/controls/ThemeSwitcher.tsx`
- Create: `src/ui/controls/LanguageToggle.tsx`
- Create: `src/ui/controls/ZoomControls.tsx`

- [ ] **Step 1: SearchPanel** — Search input + dropdown results (cities + species), keyboard navigation
- [ ] **Step 2: ThemeSwitcher** — Dropdown/popover with available themes, preview on hover
- [ ] **Step 3: LanguageToggle** — Toggle button zh/en, updates i18n context
- [ ] **Step 4: ZoomControls** — +/- buttons, click to zoom in/out one level
- [ ] **Step 5: Commit**

```bash
git add src/ui/panels/SearchPanel.tsx src/ui/panels/SearchPanel.module.css src/ui/controls/
git commit -m "feat(ui): add search panel and control components"
```

### Task 20: Overlays + error boundaries

**Files:**
- Create: `src/ui/overlays/MarkerTooltip.tsx`
- Create: `src/ui/overlays/CoordDisplay.tsx`
- Create: `src/ui/overlays/LoadingOverlay.tsx`
- Create: `src/ui/error/GlobeErrorBoundary.tsx`
- Create: `src/ui/error/DataErrorBoundary.tsx`
- Create: `src/ui/error/UIErrorBoundary.tsx`

- [ ] **Step 1: MarkerTooltip** — Floating card on marker hover (species name, image, conservation badge)
- [ ] **Step 2: CoordDisplay** — Formatted lat/lng display (度°分'秒")
- [ ] **Step 3: LoadingOverlay** — Full-screen skeleton on initial load, per-panel inline skeletons
- [ ] **Step 4: Error boundaries** — Globe (WebGL), Data (API), UI (component), each with appropriate fallback UI
- [ ] **Step 5: Commit**

```bash
git add src/ui/overlays/ src/ui/error/
git commit -m "feat(ui): add overlays and error boundaries"
```

### Task 21: Mobile components

**Files:**
- Create: `src/ui/mobile/BottomSheet.tsx`
- Create: `src/ui/mobile/BottomSheet.module.css`
- Create: `src/ui/mobile/FloatingToolbar.tsx`

- [ ] **Step 1: BottomSheet** — Swipe-up drawer with velocity tracking, drag handle
- [ ] **Step 2: FloatingToolbar** — Fixed bottom toolbar: search, species list, map controls icons
- [ ] **Step 3: Commit**

```bash
git add src/ui/mobile/
git commit -m "feat(ui): add mobile bottom sheet and floating toolbar"
```

---

## Chunk 7: Integration

*App assembly, code splitting, global CSS, final wiring*

### Task 22: Global CSS + index.html

**Files:**
- Modify: `src/index.css` — Reset, CSS variable defaults, utility classes
- Modify: `index.html` — Update title to "EarthX", add meta tags, preload fonts

- [ ] **Step 1: Write global CSS** with CSS variable fallbacks, dark theme base, typography scale
- [ ] **Step 2: Update index.html**
- [ ] **Step 3: Commit**

```bash
git add src/index.css index.html
git commit -m "feat: add global CSS and update index.html"
```

### Task 23: App.tsx assembly

**Files:**
- Rewrite: `src/App.tsx`
- Modify: `src/main.tsx`

- [ ] **Step 1: App.tsx**
  - Wrap with `ThemeProvider`, `QueryClientProvider`, error boundaries
  - Layout: `AppLayout` containing `GlobeScene`, `TopBar`, `BottomBar`
  - Register BirdPlugin on mount
  - Lazy-load species panels and audio
  - Wire up event bus listeners (marker click → detail panel, camera fly complete → update UI)

- [ ] **Step 2: main.tsx** — Mount App, import global CSS

- [ ] **Step 3: Commit**

```bash
git add src/App.tsx src/main.tsx
git commit -m "feat: assemble App with all layers"
```

### Task 24: Code splitting + Vite config

**Files:**
- Modify: `vite.config.ts` — Add code splitting config, chunk size limits
- Modify: `package.json` — Add vitest, @testing-library/react if needed

- [ ] **Step 1: Configure Vite** for code splitting (manual chunks for core/foundation/theme)
- [ ] **Step 2: Verify build** — `npm run build`, check chunks < 300KB initial
- [ ] **Step 3: Commit**

```bash
git add vite.config.ts package.json
git commit -m "feat: configure code splitting and build optimization"
```

### Task 25: Clean up + final verification

- [ ] **Step 1: Remove old source files** that are no longer used (keep `_backup/` as reference)
- [ ] **Step 2: Run `npm run build`** — ensure zero errors
- [ ] **Step 3: Run `npm run lint`** — ensure zero warnings
- [ ] **Step 4: Manual test** — `npm run dev`, verify globe renders, markers appear, panels work, theme switches
- [ ] **Step 5: Final commit**

```bash
git add -A
git commit -m "chore: clean up old files and finalize v2 refactor"
```

---

## File Map Summary

```
src/
├── foundation/
│   ├── types/           # Task 1
│   ├── events/          # Task 2
│   ├── store/           # Task 3
│   ├── api/             # Task 4, 12, 13, 14
│   └── i18n/            # Task 5
├── core/
│   ├── coordinates.ts   # Task 6
│   ├── GlobeSphere.tsx  # Task 7
│   ├── Atmosphere.tsx   # Task 7
│   ├── StarField.tsx    # Task 7
│   ├── CloudLayer.tsx   # Task 7
│   ├── GlobeScene.tsx   # Task 7
│   ├── CameraSystem.tsx # Task 8
│   ├── PluginHost.tsx   # Task 9
│   └── index.ts         # Task 9
├── theme/
│   ├── ThemeProvider.tsx # Task 10
│   ├── useTheme.ts      # Task 10
│   ├── themes/
│   │   └── scientific.ts # Task 11
│   └── index.ts         # Task 10
├── features/
│   ├── species/
│   │   ├── PluginRegistry.ts  # Task 15
│   │   ├── types.ts           # Task 15
│   │   ├── adapters/
│   │   │   ├── gbifAdapter.ts     # Task 13
│   │   │   └── fallbackAdapter.ts # Task 14
│   │   └── bird/
│   │       ├── BirdPlugin.ts      # Task 16
│   │       ├── BirdMarker.tsx     # Task 16
│   │       ├── BirdDetailPanel.tsx # Task 16
│   │       ├── BirdListPanel.tsx  # Task 16
│   │       └── index.ts           # Task 16
│   └── audio/
│       ├── AudioService.ts   # Task 17
│       ├── AudioPlayer.tsx   # Task 17
│       └── index.ts          # Task 17
├── ui/
│   ├── layout/           # Task 18
│   ├── panels/           # Task 19
│   ├── controls/         # Task 19
│   ├── overlays/         # Task 20
│   ├── error/            # Task 20
│   └── mobile/           # Task 21
├── App.tsx               # Task 23
├── main.tsx              # Task 23
└── index.css             # Task 22
```
