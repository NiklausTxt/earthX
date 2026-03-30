# EarthX Full Refactor Design Specification

**Date**: 2026-03-30
**Status**: Reviewed
**Scope**: Complete refactoring of the EarthX 3D global biodiversity platform

## 1. Overview

EarthX is a 3D global biodiversity visualization platform. This spec covers a complete refactoring using a **plugin-based layered architecture** that enables:

- Realistic scientific visual style as default, with hot-swappable themes
- Real API integration (GBIF, eBird, Xeno-Canto) with China-accessible priorities
- Bird species as deep plugin, extensible to other species types
- Web full-platform support (desktop + mobile responsive + touch)
- Bilingual UI (Chinese + English)

## 2. Architecture

### 2.1 Layered Architecture

```
┌─────────────────────────────────────────────────┐
│                   UI Layer                       │
│  React components: GlobeView, SpeciesPanel, etc. │
│  Rendering and interaction only, no business logic│
├─────────────────────────────────────────────────┤
│                 Feature Layer                     │
│  Plugin-based: BirdPlugin, PlantPlugin, etc.     │
│  Each plugin: DataAdapter + Renderer + UI parts  │
│  Register to core via standard interfaces         │
├─────────────────────────────────────────────────┤
│                 Theme Layer                       │
│  Visual themes: ScientificTheme, MinimalTheme     │
│  Controls: materials, colors, particles, UI style │
│  Hot-swap with zero code changes                  │
├─────────────────────────────────────────────────┤
│                  Core Layer                       │
│  Globe engine: rendering, camera, coordinates,    │
│  lighting, interaction                            │
├─────────────────────────────────────────────────┤
│                Foundation Layer                   │
│  Infrastructure: state management, API client,    │
│  i18n, event bus                                  │
└─────────────────────────────────────────────────┘
```

### 2.2 Inter-layer Communication Rules

- Upper layers may depend on lower layers; lower layers never depend on upper layers
- Feature Layer connects to Core Layer via registration interfaces
- Theme Layer injects into Core + UI Layer
- Cross-layer communication through Foundation event bus

### 2.3 Directory Structure

```
src/
├── foundation/          # Infrastructure
│   ├── api/             # API client, cache, error handling
│   ├── store/           # Zustand stores
│   ├── i18n/            # Internationalization
│   └── events/          # Event bus
├── core/                # Globe engine
│   ├── engine/          # Globe engine, camera, coordinate system
│   ├── renderer/        # Render pipeline (lighting, post-processing)
│   └── interaction/     # Interaction system (raycasting, gestures)
├── theme/               # Theme system
│   ├── ThemeProvider.tsx
│   ├── themes/
│   │   ├── scientific.ts
│   │   └── minimal.ts
│   └── tokens/          # Design tokens (colors, spacing, fonts)
├── features/            # Feature plugins
│   ├── species/         # Species system
│   │   ├── bird/        # Bird plugin
│   │   ├── plant/       # Plant plugin (reserved)
│   │   └── types.ts     # Species plugin interface definitions
│   ├── search/          # Search & navigation
│   └── audio/           # Audio system
├── ui/                  # UI components
│   ├── panels/          # Panel components
│   ├── controls/        # Control components
│   ├── overlays/        # Overlay components
│   └── mobile/          # Mobile-specific components
└── App.tsx
```

## 3. Core Layer (Globe Engine)

### 3.1 Responsibilities

Pure 3D globe rendering and interaction. No awareness of business data or visual themes.

### 3.2 Components

**GlobeRenderer**
- Earth sphere (texture, normal, elevation maps)
- Atmospheric layer (Fresnel scattering effect)
- Star field background (particle system)
- Cloud layer (semi-transparent animated layer)
- Post-processing (Bloom, anti-aliasing)

**CameraSystem**
- OrbitControls (desktop)
- Gesture controls (mobile pinch/rotate)
- `flyTo(lat, lng, distance, duration)` with cubic easing
- Zoom level calculation (continent, country, region, city)
- Auto-rotation (pausable)

**CoordinateSystem**
- `latLngToVector3(lat, lng, altitude?)` - Geo to 3D position with optional altitude
- `vector3ToLatLng(vector)` - 3D position to geo (returns lat, lng, alt)
- `raycast(mouseEvent)` - Mouse/touch to lat/lng (accounts for globe rotation via inverse quaternion)
- `projectToScreen(vector3)` - 3D position to screen coordinates

**PluginHost**
- `registerRenderer(plugin)` - Register species rendering plugins
- `registerInteraction(handler)` - Register interaction handlers
- `getScene()` / `getCamera()` - Expose Three.js objects

### 3.3 Plugin Interfaces

```typescript
// Species plugin interface with full lifecycle
interface SpeciesPlugin {
  id: string;
  renderMarkers(scene: THREE.Scene, camera: THREE.Camera): JSX.Element;
  onZoomChange(level: ZoomLevel): void;
  onCameraMove(position: LatLng): void;

  // Lifecycle management
  onRegister(): Promise<void>;    // Initialize resources, prefetch data
  onActivate(): void;             // Plugin becomes active/visible
  onDeactivate(): void;           // Plugin becomes inactive (keep resources)
  onUnregister(): void;           // Release all resources, cleanup listeners
}

// Theme descriptor interface (complete 3D parameters)
interface ThemeDescriptor {
  globeMaterial: THREE.MaterialParams;
  atmosphereParams: { color: string; intensity: number };
  starFieldParams: { count: number; size: number };
  cloudParams: { opacity: number; speed: number };
  postProcessing: { bloom: number; ssao: boolean };
  lighting: {
    ambient: { intensity: number; color: string };
    directional: { intensity: number; position: [number, number, number]; color: string };
  };
  fog: { near: number; far: number; color: string };
}
```

### 3.4 Key Decisions

- HDR textures with multi-resolution on-demand loading
- Mobile auto-downgrade (reduced particles, disabled post-processing)
- PluginHost exposed via React Context, features access via hooks

## 4. Data Layer (API Integration)

### 4.1 Architecture

```
DataAdapterManager (unified dispatcher)
├─ getSpecies(query) → Species[]
├─ getSpeciesDetail(id) → SpeciesDetail
├─ getOccurrences(speciesId, bounds) → Point[]
└─ getAudio(speciesId) → AudioUrl

DataAdapters (pluggable data sources)
├─ GBIFAdapter       ← GBIF API (global species distribution)
├─ eBirdAdapter      ← eBird API (bird-specific)
├─ AmapAdapter       ← Amap API (geocoding, China-first)
└─ FallbackAdapter   ← Local JSON (offline fallback)

Cache Layer (TanStack Query)
├─ Request dedup, stale-while-revalidate
├─ Species distribution cache (TTL: 1 hour)
└─ Auto-downgrade to FallbackAdapter when offline
```

### 4.2 API Priority (China Accessibility First)

| Data Type | Primary API | Fallback | Notes |
|-----------|-------------|----------|-------|
| Species distribution | GBIF (api.gbif.org) | eBird | GBIF stable in China, most comprehensive |
| Bird-specific | eBird API | Local data | Requires API key, may need proxy |
| Bird sounds | Xeno-Canto | Local audio | Intermittent access in China |
| Geocoding | Amap (高德) API | Nominatim | Amap first for China |
| Species images | GBIF Media | Wikimedia | GBIF includes multimedia |

### 4.3 DataAdapter Interface

```typescript
interface DataAdapter {
  id: string;
  priority: number;           // Lower = higher priority

  searchSpecies(query: string, filters?: SpeciesFilter): Promise<Species[]>;
  getSpeciesDetail(id: string): Promise<SpeciesDetail>;
  getOccurrences(speciesId: string, bounds: GeoBounds): Promise<Occurrence[]>;
  getMedia(speciesId: string): Promise<MediaItem[]>;

  healthCheck(): Promise<boolean>;
}

// API response validation
interface ApiResponse<T> {
  data: T;
  source: string;             // Which adapter provided the data
  cached: boolean;            // Whether result came from cache
  timestamp: number;          // When data was fetched
}
```

### 4.4 Error Handling Strategy

**Circuit Breaker Pattern**: Each adapter tracks consecutive failures. After 3 failures within 60s, the adapter enters "open" state and is skipped for 30s before retry.

**Retry Policy**: Exponential backoff (1s, 2s, 4s) for transient errors (network timeout, 5xx). No retry for 4xx client errors.

**Error Categories**:
- `NETWORK_ERROR`: No connectivity → immediate fallback to local data
- `RATE_LIMITED` (429): Wait and retry with backoff
- `INVALID_DATA`: Log warning, return cached data if available
- `NOT_FOUND` (404): Return empty result, no fallback needed

**User-Facing Errors**: All errors surface through `uiStore.error` with localized messages. No raw API errors shown to users.

### 4.5 Fallback Chain

1. Try primary Adapter
2. On failure → try fallback Adapter
3. All failed → FallbackAdapter (local JSON data)

### 4.6 API Key Security

- All API keys stored in environment variables (`VITE_*` prefix for Vite)
- `.env.example` documents required keys without actual values
- `.env` file in `.gitignore` — never committed
- Build-time injection via Vite's `define` config
- No API keys in client-side code outside of environment variables

### 4.7 Mobile Optimization

- Viewport-based chunked loading for distribution data
- On-demand species detail loading (fetch on click)
- Lazy image loading + WebP format preference

## 5. Theme Layer (Style Switching System)

### 5.1 Design Principle

Theme = 3D rendering parameters + UI design tokens. One config file defines one complete style.

### 5.2 Theme Structure

```typescript
interface Theme {
  id: string;
  name: { zh: string; en: string };

  // 3D rendering → injected into Core Layer
  globe: {
    texture: string;
    atmosphere: { color: string; power: number };
    stars: { count: number; size: number };
    clouds: { opacity: number; speed: number };
    postProcessing: { bloom: number; ssao: boolean };
    lighting: {
      ambient: { intensity: number; color: string };
      directional: { intensity: number; position: [number, number, number]; color: string };
    };
    fog: { near: number; far: number; color: string };
  };

  // UI design tokens → injected into UI Layer via CSS Variables
  tokens: {
    colors: {
      background: string;
      surface: string;
      primary: string;
      text: string;
      accent: string;
    };
    fonts: { heading: string; body: string };
    radius: { card: number; button: number };
    spacing: { xs: number; sm: number; md: number; lg: number };
  };

  // Marker styles → injected into Feature Layer
  marker: {
    bird: { color: string; glow: boolean };
    plant: { color: string; glow: boolean };
    pulse: { duration: number; scale: number };
  };
}
```

### 5.3 Switching Mechanism

- UI tokens via CSS Variables (zero runtime cost)
- 3D params via React Context + useEffect reactive updates
- Material transitions use `THREE.Material.lerp` for smooth morphing over 500ms
- Theme transition budget: < 100ms for UI switch, < 1s for 3D material transition
- Textures pre-warmed (loaded in background) when theme is previewed/hovered
- Mobile can define simplified themes (fewer particles, no post-processing)
- Theme validation: switch is atomic — all tokens apply together or none do

### 5.4 Available Themes

| Theme | Status | Description |
|-------|--------|-------------|
| Scientific | **Implement** | Realistic Google Earth style, HDR textures, atmospheric glow, star field |
| Minimal | Reserved | Low-poly, clean colors, modern UI |
| Vintage | Reserved | Hand-drawn, warm tones, natural feel |

## 6. Species Plugin System

### 6.1 Plugin Interface

```typescript
interface SpeciesPlugin {
  id: string;
  label: { zh: string; en: string };
  icon: string;
  dataAdapter: DataAdapter;

  renderMarker(occurrence: Occurrence): MarkerProps;
  renderDetailPanel(species: SpeciesDetail): JSX.Element;
  renderListItem(species: Species): JSX.Element;

  getZoomVisibility(level: ZoomLevel): boolean;
  getFilterOptions(): FilterOption[];

  // Lifecycle management
  onRegister(): Promise<void>;
  onActivate(): void;
  onDeactivate(): void;
  onUnregister(): void;
}
```

### 6.2 Bird Plugin (Deep Implementation)

**Data Sources**: GBIF + eBird + Xeno-Canto

**Marker Rendering**:
- Pulse animation
- Population size mapping (marker scale)
- Conservation status color coding

**Detail Panel**:
- Basic info (scientific name, taxonomy, range)
- Conservation status (IUCN level + visualization)
- Sound player with waveform visualization
- Distribution mini-map (2D overlay)
- Photo gallery
- Migration routes (if data available, rendered as 3D arcs)

**Filters**: Conservation level, family, body size, resident/migratory

**Interaction Flow**:
1. Zoom to region level → `onZoomChange("region")` → show observations in viewport
2. Hover marker → mini card (species name, latest observation time)
3. Click marker → `flyTo(position, 1.5)` → load detail → slide-in panel → auto-play sound
4. Click "migration route" → draw 3D arc animation on globe
5. Close panel → camera returns to previous position

### 6.3 Marker Rendering Strategy

```typescript
interface MarkerStrategy {
  city: "individual";     // Individual observation points
  region: "clustered";    // Cluster markers in same area
  country: "heatmap";     // Province-level heatmap
  continent: "density";   // Density cloud
}
```

**Large Dataset Handling**:
- **Viewport culling**: Only render markers within the camera frustum
- **Level-of-detail (LOD)**: Simplified marker geometry at zoom-out levels
- **Instanced rendering**: Use `THREE.InstancedMesh` for markers of the same type (single draw call for 1000+ identical markers)
- **Spatial partitioning**: Quadtree index for efficient viewport queries
- **Performance targets**: < 50ms for clustering 10,000 points, maintain 60fps with 1000+ visible markers
- **Memory budget**: < 100MB for 10,000 markers

### 6.4 Plant Plugin (Reserved)

Same interface as BirdPlugin, different data source (GBIF Plants). Not implemented in first phase.

## 7. UI Layer

### 7.1 Desktop Layout

```
┌──────────────────────────────────────────────────┐
│ [Logo] EarthX          [语言切换] [主题] [关于]    │  ← Semi-transparent top bar
├────────┬─────────────────────────────────────────┤
│        │                                          │
│  搜索  │                                          │
│  面板  │                                          │
│  ────  │            3D Globe                      │
│  物种  │         (fullscreen background)           │
│  列表  │                                          │
│  ────  │                                          │
│  筛选  │              [坐标: 39.9°N, 116.4°E]     │  ← Bottom info bar
│  控制  │              [缩放: 区域级]               │
│        │                                          │
├────────┤                              ┌──────────┐│
│        │                              │ 物种详情  ││  ← Right slide-in panel
│        │                              │          ││
│        │                              └──────────┘│
└────────┴──────────────────────────────────────────┘
```

### 7.2 Mobile Layout

```
┌──────────────────────┐
│ [☰] EarthX    [切换] │  ← Compact top bar
├──────────────────────┤
│                      │
│     3D Globe         │  ← Full screen
│  (touch: pinch/rotate)│
│                      │
│  [🔍] [🐦] [🗺️]     │  ← Floating toolbar
├──────────────────────┤
│ Search/List (swipe)  │  ← Bottom sheet
└──────────────────────┘
```

### 7.3 Component Inventory

```
ui/
├── layout/
│   ├── AppLayout.tsx          # Responsive layout container
│   ├── TopBar.tsx             # Top bar
│   └── BottomBar.tsx          # Coordinate/zoom info
├── panels/
│   ├── SpeciesListPanel.tsx   # Left species list (collapsible)
│   ├── SpeciesDetailPanel.tsx # Right detail panel (slide-in)
│   ├── SearchPanel.tsx        # Search panel
│   └── FilterPanel.tsx        # Filter controls
├── controls/
│   ├── ThemeSwitcher.tsx      # Theme switch button
│   ├── LanguageToggle.tsx     # Language toggle
│   ├── AudioPlayer.tsx        # Bird call player (waveform)
│   └── ZoomControls.tsx       # Zoom +/-
├── overlays/
│   ├── MarkerTooltip.tsx      # Marker hover card
│   ├── CoordDisplay.tsx       # Coordinate display
│   └── LoadingOverlay.tsx     # Loading state
└── mobile/
    ├── BottomSheet.tsx        # Bottom drawer
    └── FloatingToolbar.tsx    # Floating toolbar
```

### 7.4 Interaction Specifications

| Action | Desktop | Mobile |
|--------|---------|--------|
| Rotate globe | Mouse drag | Single finger swipe |
| Zoom | Scroll wheel | Pinch (simultaneous rotate+zoom supported) |
| Marker hover | Mouse hover shows tooltip | Long press (300ms threshold) |
| Marker click | Left click → detail panel | Tap → bottom sheet |
| Search | Left panel input | Top popup search |
| Panel toggle | Click collapse/expand | Swipe gesture with velocity tracking |
| Quick zoom | Double-click | Double-tap with scaling animation |
| Context | Right-click menu | Long-hold (500ms) context menu |

**Touch Debouncing**: All touch interactions debounced at 16ms to prevent double-fire. Gesture recognizer resolves conflicts between pinch/rotate/pan before dispatching.

### 7.5 Animation Specifications

- Panel expand/collapse: 300ms ease-out
- Detail panel slide-in: 400ms spring animation
- Marker pulse: 2s infinite loop
- Camera flight: 1500ms cubic-bezier(0.25, 0.1, 0.25, 1)

**Animation Performance**:
- All UI animations use CSS transforms (GPU-accelerated, compositor thread)
- All 3D animations use requestAnimationFrame
- Animations cancel on component unmount (no stale callbacks)
- FPS monitor auto-disables animations if frame rate drops below 30fps

## 8. Foundation Layer

### 8.1 State Management (Zustand)

| Store | Scope |
|-------|-------|
| globeStore | Camera, zoom level, flight state |
| themeStore | Current theme ID, switching |
| speciesStore | Current species data, selection state |
| uiStore | Panel visibility, loading states, mobile detection |
| audioStore | Playback state, volume, current sound |

### 8.2 API Client

- **httpClient**: Axios instance (timeout: 10s, retry: exponential backoff, interceptors)
- **cacheManager**: TanStack Query configuration
  - Species search: staleTime 5min
  - Distribution data: staleTime 1h
  - Species detail: staleTime 30min
- **fallbackStrategy**: Automatic downgrade chain with circuit breaker

### 8.3 Audio System

```typescript
interface AudioConfig {
  volume: number;           // 0-1
  fadeInDuration: number;   // ms
  spatialAudio: boolean;    // 3D positioned audio
  autoPlay: boolean;        // Auto-play on species select
}

// Audio playback through Howler.js
// - Spatial audio: bird sounds positioned at marker coordinates
// - Fade in/out for smooth transitions
// - Single playback: new sound stops previous
// - Waveform visualization via Web Audio API analyser node
```

### 8.4 Error Boundaries

- **GlobeErrorBoundary**: Catches Three.js/WebGL errors, shows "restart globe" fallback
- **DataErrorBoundary**: Catches API/data errors, shows cached data or error message with retry
- **UIErrorBoundary**: Catches UI component errors, gracefully degrades affected panel
- **GlobalErrorHandler**: Window-level error/ rejection handler, logs to console, shows toast notification

### 8.5 Loading States

- **Global**: Full-screen skeleton on initial load
- **Per-panel**: Inline skeleton within each panel while data loads
- **Markers**: Fade-in animation when markers appear after data fetch
- **Progressive**: Show partial data immediately, fill in details as they arrive
- **Error states**: Inline error message with retry button within the affected component

### 8.6 i18n System

- Locale files: `zh.json`, `en.json`
- Hook: `useTranslation()` → `t("key")`
- Auto-detect browser language, manual switch available

### 8.7 Event Bus (Lightweight)

- `on("marker:click", handler)`
- `on("camera:flyComplete", handler)`
- Used for loose cross-layer communication

## 9. Multi-Agent Team Structure

### 9.1 Execution Phases

```
Phase 1 (Parallel): Agent D (Theme) + Agent B (Data) + Agent A (Engine)
                     No cross-dependencies

Phase 2 (Parallel): Agent C (UI) - depends on D's theme tokens

Phase 3:            Agent E (Integration) - all modules assembled, tested
```

### 9.2 Agent Responsibilities

| Agent | Module | Output Files | Dependencies |
|-------|--------|-------------|--------------|
| A - Engine | Core Layer | `src/core/**` | Foundation interface definitions |
| B - Data | Data Layer + Bird Plugin | `src/features/species/bird/**`, `src/foundation/api/**` | SpeciesPlugin interface |
| C - UI | UI Layer + Mobile | `src/ui/**` | Theme tokens |
| D - Theme | Theme System | `src/theme/**` | None (independent) |
| E - Integration | Assembly + Testing | `src/App.tsx`, tests | All agents complete |

## 10. Technology Stack

| Category | Technology | Version |
|----------|-----------|---------|
| Framework | React | 19 |
| Language | TypeScript | ~5.x |
| 3D Engine | Three.js + React Three Fiber | Latest |
| State | Zustand | ~5.x |
| Data Fetching | TanStack Query + Axios | ~5.x |
| Audio | Howler.js | ~1.x |
| i18n | Custom lightweight solution | - |
| Build | Vite | ~6.x |
| Styling | CSS Modules + CSS Variables | - |

## 11. Non-Functional Requirements

- **Performance**: 60fps on desktop, 30fps minimum on mobile
- **Bundle size**: < 300KB initial load (code splitting required)
- **Accessibility**: ARIA labels on all interactive elements, keyboard shortcuts, focus management on panel transitions, screen reader announcements for marker selections
- **Browser support**: Chrome 90+, Safari 15+, Firefox 90+
- **Mobile**: iOS Safari 15+, Chrome Android 90+

### 11.1 Code Splitting Strategy

| Chunk | Contents | Size Target | Loading |
|-------|----------|-------------|---------|
| Core | Globe engine, camera, coordinates | < 100KB | Initial |
| Foundation | Stores, API client, i18n, events | < 50KB | Initial |
| Theme-Scientific | Default theme textures + config | < 50KB | Initial |
| Species-Bird | Bird plugin + data adapter | < 80KB | Lazy (React.lazy) |
| UI-Panels | Detail panel, search, filters | < 60KB | Lazy |
| Audio | AudioPlayer + Howler.js | < 40KB | On-demand |
| Theme-Other | Additional themes | < 50KB each | Lazy on switch |

### 11.2 Testing Strategy

| Level | Scope | Tool | Coverage Target |
|-------|-------|------|----------------|
| Unit | Coordinate transforms, data adapters, stores | Vitest | 80% |
| Integration | Plugin lifecycle, data fallback chain, theme switching | Vitest + Testing Library | Key paths covered |
| Visual | Theme rendering, layout responsiveness | Playwright screenshots | Per-theme |
| E2E | User flows: search → fly → view detail → play audio | Playwright | Core flows |
| Performance | Marker rendering at scale, animation fps | Custom benchmarks | Pass budgets |

## 12. Migration Strategy

1. Create new branch `refactor/v2`
2. Preserve `public/textures/` and `public/data/` assets
3. Implement Foundation Layer first (stores, API client)
4. Then Core Layer (globe engine)
5. Then Theme Layer
6. Then Data Layer + Bird Plugin
7. Then UI Layer
8. Finally integration and testing
9. Merge to master when all tests pass
