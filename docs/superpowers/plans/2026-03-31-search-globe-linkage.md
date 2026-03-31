# Search-Globe Linkage Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** SearchPanel searches both cities and species; selecting a species filters globe markers to show only that species' distribution.

**Architecture:** SearchPanel gains a `onSelectSpecies` prop and parallel species search. BirdMarkersContainer reads `selectedSpeciesId` from speciesStore to filter markers. App.tsx bridges the two.

**Tech Stack:** React, Zustand, TypeScript

**Spec:** `docs/superpowers/specs/2026-03-31-search-globe-linkage-design.md`

---

## Chunk 1: SearchPanel — Add Species Search

### Task 1: Add species search to SearchPanel

**Files:**
- Modify: `src/ui/panels/SearchPanel.tsx`

- [ ] **Step 1: Add species search logic and dual-group rendering**

Replace the full content of `src/ui/panels/SearchPanel.tsx` with:

```tsx
import { useState, useCallback, useEffect, useRef } from 'react';
import { useTranslation } from '../../foundation/i18n/index.ts';
import { useUiStore, useGlobeStore } from '../../foundation/store/index.ts';
import { searchCities } from '../../foundation/config/cities';
import { fallbackAdapter } from '../../features/species/adapters/fallbackAdapter.ts';
import type { City } from '../../foundation/config/cities';
import type { Species } from '../../foundation/types/species.ts';
import styles from './SearchPanel.module.css';

interface SearchPanelInnerProps {
  onSelectSpecies?: (speciesId: string) => void;
}

function SearchPanelInner({ onSelectSpecies }: SearchPanelInnerProps) {
  const { t, locale } = useTranslation();
  const toggleSearch = useUiStore((s) => s.toggleSearch);
  const flyTo = useGlobeStore((s) => s.flyTo);

  const [query, setQuery] = useState('');
  const [cityResults, setCityResults] = useState<City[]>([]);
  const [speciesResults, setSpeciesResults] = useState<Species[]>([]);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  const totalCount = cityResults.length + speciesResults.length;

  useEffect(() => {
    if (!query.trim()) {
      setCityResults([]);
      setSpeciesResults([]);
      return;
    }

    let cancelled = false;

    searchCities(query).then((cities) => {
      if (!cancelled) setCityResults(cities);
    });

    fallbackAdapter.searchSpecies(query).then((res) => {
      if (!cancelled) setSpeciesResults(res.data.slice(0, 10));
    });

    return () => { cancelled = true; };
  }, [query]);

  const handleSelectCity = useCallback(
    (city: City) => {
      flyTo(city.lat, city.lng, 3);
      setQuery('');
      setFocusedIndex(-1);
      toggleSearch();
    },
    [flyTo, toggleSearch],
  );

  const handleSelectSpecies = useCallback(
    (species: Species) => {
      onSelectSpecies?.(species.id);
      setQuery('');
      setFocusedIndex(-1);
      toggleSearch();
    },
    [onSelectSpecies, toggleSearch],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setQuery('');
        setFocusedIndex(-1);
        toggleSearch();
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setFocusedIndex((i) => Math.min(i + 1, totalCount - 1));
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setFocusedIndex((i) => Math.max(i - 1, 0));
        return;
      }
      if (e.key === 'Enter' && focusedIndex >= 0) {
        const cityIdx = focusedIndex;
        if (cityIdx < cityResults.length) {
          handleSelectCity(cityResults[cityIdx]);
        } else {
          const speciesIdx = focusedIndex - cityResults.length;
          const species = speciesResults[speciesIdx];
          if (species) handleSelectSpecies(species);
        }
      }
    },
    [cityResults, speciesResults, focusedIndex, totalCount, handleSelectCity, handleSelectSpecies, toggleSearch],
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setQuery(e.target.value);
      setFocusedIndex(-1);
    },
    [],
  );

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <div className={styles.searchBox}>
      <div className={styles.inputWrapper}>
        <span className={styles.searchIcon}>&#x1F50D;</span>
        <input
          ref={inputRef}
          className={styles.input}
          type="text"
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={t('search.placeholder')}
        />
      </div>

      <div className={styles.results}>
        {query.trim() && totalCount === 0 && (
          <div className={styles.noResults}>{t('search.noResults')}</div>
        )}

        {cityResults.length > 0 && (
          <>
            <div className={styles.groupLabel}>{t('search.cities')}</div>
            {cityResults.map((city, idx) => (
              <button
                key={`city-${city.lat}-${city.lng}`}
                className={`${styles.resultItem} ${
                  idx === focusedIndex ? styles.resultItemFocused : ''
                }`}
                onClick={() => handleSelectCity(city)}
              >
                <div>{locale === 'zh' ? city.name : city.nameEn}</div>
                <div className={styles.resultSub}>{city.country}</div>
              </button>
            ))}
          </>
        )}

        {speciesResults.length > 0 && (
          <>
            <div className={styles.groupLabel}>{t('search.species')}</div>
            {speciesResults.map((species, idx) => {
              const globalIdx = cityResults.length + idx;
              return (
                <button
                  key={`species-${species.id}`}
                  className={`${styles.resultItem} ${
                    globalIdx === focusedIndex ? styles.resultItemFocused : ''
                  }`}
                  onClick={() => handleSelectSpecies(species)}
                >
                  <div>{locale === 'zh' ? species.name.zh : species.name.en}</div>
                  <div className={styles.resultSub}>{species.scientificName}</div>
                </button>
              );
            })}
          </>
        )}
      </div>
    </div>
  );
}

export interface SearchPanelProps {
  onSelectSpecies?: (speciesId: string) => void;
}

export function SearchPanel({ onSelectSpecies }: SearchPanelProps) {
  const searchOpen = useUiStore((s) => s.searchOpen);

  return (
    <div className={`${styles.panel} ${!searchOpen ? styles.panelHidden : ''}`}>
      {searchOpen && <SearchPanelInner onSelectSpecies={onSelectSpecies} />}
    </div>
  );
}
```

- [ ] **Step 2: Verify build passes**

Run: `npm run build`
Expected: Build succeeds with no errors

- [ ] **Step 3: Commit**

```bash
git add src/ui/panels/SearchPanel.tsx
git commit -m "feat(search): add species search to SearchPanel with dual-group results"
```

---

## Chunk 2: BirdMarkersContainer — Filter by Selected Species

### Task 2: Filter markers by selectedSpeciesId

**Files:**
- Modify: `src/features/species/bird/BirdMarkersContainer.tsx`

- [ ] **Step 1: Add selectedSpeciesId filtering**

In `BirdMarkersContainer.tsx`, make two changes:

1. Read `selectedSpeciesId` from speciesStore (add to existing store destructure at line 3):
```tsx
const selectedSpeciesId = useSpeciesStore((s) => s.selectedSpeciesId);
```

2. Replace the `visibleMarkers` callback (lines 112-125) with:
```tsx
const visibleMarkers = useCallback(() => {
  // When a species is selected, show only its markers
  if (selectedSpeciesId) {
    return markers.filter((m) => m.speciesId === selectedSpeciesId);
  }

  if (!ZOOM_VISIBILITY[zoomLevel]) return [];
  if (zoomLevel === 'continent') {
    const seen = new Set<string>();
    return markers.filter((m) => {
      if (seen.has(m.speciesId)) return false;
      seen.add(m.speciesId);
      return true;
    });
  }
  return markers;
}, [markers, zoomLevel, selectedSpeciesId]);
```

- [ ] **Step 2: Verify build passes**

Run: `npm run build`
Expected: Build succeeds with no errors

- [ ] **Step 3: Commit**

```bash
git add src/features/species/bird/BirdMarkersContainer.tsx
git commit -m "feat(markers): filter globe markers to show only selected species"
```

---

## Chunk 3: App.tsx — Bridge SearchPanel to Globe

### Task 3: Wire onSelectSpecies in App.tsx

**Files:**
- Modify: `src/App.tsx`

- [ ] **Step 1: Pass onSelectSpecies to SearchPanel**

In `App.tsx`, make two changes:

1. Add `handleSearchSelectSpecies` callback after `handleSearch` (around line 205):
```tsx
const handleSearchSelectSpecies = useCallback(
  (id: string) => {
    selectSpecies(id);
    loadSpeciesDetail(id);

    fallbackAdapter
      .getOccurrences(id)
      .then((occRes) => {
        if (occRes.data.length > 0) {
          const pos = occRes.data[0].position;
          flyTo(pos.lat, pos.lng, 2.5);
        }
      })
      .catch(() => {});

    if (!rightPanelOpen) toggleRightPanel();
  },
  [selectSpecies, toggleRightPanel, flyTo, loadSpeciesDetail, rightPanelOpen],
);
```

2. Update the SearchPanel usage (line 230) from:
```tsx
{leftPanelOpen && <SearchPanel />}
```
to:
```tsx
{leftPanelOpen && <SearchPanel onSelectSpecies={handleSearchSelectSpecies} />}
```

- [ ] **Step 2: Verify build passes**

Run: `npm run build`
Expected: Build succeeds with no errors

- [ ] **Step 3: Manual smoke test**

Run: `npm run dev`
Test:
- Open search panel, type a city name → city results appear, select one → globe flies to city
- Type a bird name (e.g. "麻雀" or "sparrow") → species results appear, select one → globe flies to first occurrence, right panel opens, only that species' markers visible on globe
- Close detail panel → all markers reappear

- [ ] **Step 4: Commit**

```bash
git add src/App.tsx
git commit -m "feat(app): wire SearchPanel species selection to globe fly-to and marker filtering"
```

---

## Chunk 4: Verify and Final Commit

### Task 4: Full verification

- [ ] **Step 1: Run lint**

Run: `npm run lint`
Expected: No errors

- [ ] **Step 2: Run build**

Run: `npm run build`
Expected: Build succeeds

- [ ] **Step 3: Final commit if any fixes needed**

```bash
git add -A
git commit -m "fix: resolve lint and build issues for search-globe linkage"
```
