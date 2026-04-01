# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- `npm run dev` - Start development server (runs on port 5174)
- `npm run build` - Build for production (TypeScript compilation + Vite build)
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build

## Project Architecture

EarthX is a 3D global biodiversity platform built with React 19, TypeScript, Three.js, and React Three Fiber. The core is an interactive 3D globe with zoom/rotate/pan capabilities.

### Technology Stack
- **3D Rendering**: Three.js + React Three Fiber + @react-three/drei (OrbitControls)
- **State Management**: Zustand (4 stores: globe, skin, marker, audio)
- **Audio**: Howler.js for bird/plant sounds
- **Data Fetching**: Axios + TanStack Query (React Query)
- **Build**: Vite

### Directory Structure
```
src/
├── core/          # Core globe and skin system
│   ├── globe/      # Globe 3D component (rendering, controls, coordinate conversion)
│   └── skins/      # SkinManager for texture loading and skin switching
├── features/       # Feature-specific components (markers, audio panels)
├── components/     # UI components (SearchPanel)
├── stores/         # Zustand state management
├── config/         # Configuration data (skins, cities)
├── types/          # TypeScript type definitions
└── hooks/          # Custom React hooks (useGeoPosition)
```

### State Management (Zustand Stores)

**globeStore** (`src/stores/globeStore.ts`):
- Camera zoom levels: `continent` (5-10), `country` (3-5), `region` (2-3), `city` (1.5-2)
- Camera configuration and interaction states (dragging, rotating, zooming)
- `flyTo(lat, lng, distance)` - Animated camera flight to location
- `resetToDefault()` - Resets to Beijing (39.9042°N, 116.4074°E)

**skinStore** (`src/stores/skinStore.ts`):
- Current skin management with 4 presets: `default`, `dark`, `satellite`, `vintage`
- Skin registration and switching

**markerStore** (`src/stores/markerStore.ts`):
- Bird/plant marker data with type filtering and zoom-level visibility
- `updateVisibleMarkers(zoomLevel)` - Filters markers based on zoom level and type

**audioStore** (`src/stores/audioStore.ts`):
- Audio playback state, volume control, progress management

### Coordinate System

The globe uses equirectangular projection with specific coordinate transformations:

**Lat/Lng to 3D Vector** (used for placing markers, camera positioning):
```typescript
phi = (90 - lat) * (PI / 180)
theta = (lng + 180) * (PI / 180)
x = -radius * sin(phi) * cos(theta)
y = radius * cos(phi)
z = radius * sin(phi) * sin(theta)
```

**3D Vector to Lat/Lng** (used for mouse position tracking):
```typescript
normalized = point.normalize()
lat = 90 - acos(clamp(normalized.y, -1, 1)) * (180 / PI)
lng = atan2(normalized.z, -normalized.x) * (180 / PI)
```

**Important**: When converting mouse raycast intersections to lat/lng, you must account for the globe's rotation by applying the inverse quaternion of the mesh.

### Globe Component (`src/core/globe/Globe.tsx`)

Key behaviors:
- Auto-rotation (`autoRotateSpeed: 0.001`) stops when `targetPosition` is set
- Camera fly animation uses cubic easing over 1.5 seconds
- Raycasting for mouse position tracking (emits lat/lng to parent)
- OrbitControls configured via `globeStore.cameraConfig`

### Marker System

Markers have:
- `minZoomLevel` and optional `maxZoomLevel` for visibility control
- Types: `bird` or `plant`
- `visible` flag for additional filtering
- Position in `GeoPosition` format (lat, lng)

### City Data (`src/config/cities.ts`)

30+ major cities with coordinates, timezone, and population. Used by SearchPanel for:
- City name search (supports Chinese, English, country names)
- Coordinate input (lat: -90 to 90, lng: -180 to 180)

## Known Issues

- Bundle size > 500KB - consider code splitting for production
- THREE.Clock deprecated warning - migrate to THREE.Timer when needed

## Project Progress

See `PROJECT_PROGRESS.md` for detailed development status. The project is in early development with core globe functionality complete. Bird/plant data API integration and marker visualization are pending.

## API Integrations (Planned)

- **eBird API** - Bird distribution data
- **Xeno-Canto API** - Bird call recordings
- **GBIF API** - Species biodiversity data
- **iNaturalist API** - Observation data
