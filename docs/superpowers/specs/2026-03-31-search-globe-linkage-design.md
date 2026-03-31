# Search-Globe Linkage Design

## Problem

1. **SearchPanel** placeholder promises "search cities or species" but only searches cities
2. When a species is selected (from BirdListPanel), globe markers have no visual linkage — all markers remain visible with no distinction
3. No way to search species from the global search bar

## Solution: Unified Search + Marker Filtering

### 1. SearchPanel — Add Species Search

SearchPanel searches both cities and species in parallel, displaying results in two groups.

**New prop:** `onSelectSpecies?: (speciesId: string) => void`

**Behavior:**
- On input change, call `searchCities(query)` + `fallbackAdapter.searchSpecies(query)` in parallel
- Render results in two groups: "Cities" then "Species"
- Selecting a city → `flyTo(city.lat, city.lng, 3)`, close search
- Selecting a species → `onSelectSpecies(speciesId)`, close search
- Keyboard navigation: `focusedIndex` spans both groups uniformly

### 2. App.tsx — Bridge SearchPanel to Globe

**App.tsx** passes `onSelectSpecies` to SearchPanel:
- Call `selectSpecies(id)` + `loadSpeciesDetail(id)`
- Fetch occurrences via `fallbackAdapter.getOccurrences(id)`, then `flyTo` to first occurrence
- Open right panel if not open

**BirdMarkersContainer** receives `selectedSpeciesId` from speciesStore:
- When `selectedSpeciesId` has a value → render **only** that species' markers
- When `selectedSpeciesId` is empty → render all markers (current behavior)

### 3. BirdMarkersContainer — Filtering Logic

```
if (selectedSpeciesId) {
  markers = occurrences of selectedSpeciesId only
} else {
  markers = all species occurrences (with existing zoom-level filtering)
}
```

### 4. Deselect → Restore All Markers

When BirdDetailPanel closes (`handleCloseDetail`):
- `selectSpecies(undefined)` → `selectedSpeciesId` becomes empty
- BirdMarkersContainer automatically restores all markers

### 5. i18n

New key: `search.species` — "Species" / "物种"

## Data Flow

```
SearchPanel
  ├─ Select city → flyTo(city)
  └─ Select species → onSelectSpecies(id) → App
       ├─ selectSpecies(id) → speciesStore
       ├─ loadSpeciesDetail(id) → BirdDetailPanel
       ├─ flyTo(firstOccurrence) → CameraSystem
       └─ selectedSpeciesId → BirdMarkersContainer (show only this species' markers)

BirdDetailPanel close
  └─ selectSpecies(undefined) → BirdMarkersContainer (restore all markers)
```

## Files Changed

| File | Change |
|------|--------|
| `src/ui/panels/SearchPanel.tsx` | Add species search, two-group results, `onSelectSpecies` prop |
| `src/App.tsx` | Pass `onSelectSpecies` to SearchPanel; pass `selectedSpeciesId` to BirdMarkersContainer |
| `src/features/species/bird/BirdMarkersContainer.tsx` | Filter markers by `selectedSpeciesId` |
| `src/foundation/i18n/locales/en.ts` | Add `search.species` |
| `src/foundation/i18n/locales/zh.ts` | Add `search.species` |
