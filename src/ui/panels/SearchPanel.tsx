import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useTranslation } from '../../foundation/i18n/index.ts';
import { useGlobeStore, useUiStore } from '../../foundation/store/index.ts';
import { searchCities } from '../../foundation/config/cities';
import { fallbackAdapter } from '../../features/species/adapters/fallbackAdapter.ts';
import { gbifAdapter } from '../../features/species/adapters/gbifAdapter.ts';
import type { City } from '../../foundation/config/cities';
import type { Species } from '../../foundation/types/species.ts';
import styles from './SearchPanel.module.css';

const DEBOUNCE_MS = 300;

export interface SearchPanelProps {
  onSelectSpecies?: (species: Species) => void;
}

export function SearchPanel({ onSelectSpecies }: SearchPanelProps) {
  const { t, locale } = useTranslation();
  const flyTo = useGlobeStore((s) => s.flyTo);
  const setCityPin = useUiStore((s) => s.setCityPin);

  const [query, setQuery] = useState('');
  const [speciesResults, setSpeciesResults] = useState<Species[]>([]);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  const cityResults = useMemo(() => searchCities(query), [query]);
  const displaySpecies = useMemo(() => query.trim() ? speciesResults : [], [query, speciesResults]);
  const totalCount = cityResults.length + displaySpecies.length;

  useEffect(() => {
    if (!query.trim()) {
      setSpeciesResults([]);
      return;
    }

    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      let cancelled = false;

      // Search local data first, then merge GBIF results
      fallbackAdapter.searchSpecies(query).then((localRes) => {
        if (cancelled) return;
        const localSpecies = localRes.data;

        gbifAdapter.searchSpecies(query)
          .then((gbifRes) => {
            if (cancelled) return;
            const seen = new Set(localSpecies.map((s) => s.scientificName));
            const merged = [...localSpecies];
            for (const sp of gbifRes.data) {
              if (!seen.has(sp.scientificName)) {
                seen.add(sp.scientificName);
                merged.push(sp);
              }
            }
            setSpeciesResults(merged.slice(0, 15));
          })
          .catch(() => {
            if (!cancelled) setSpeciesResults(localSpecies.slice(0, 15));
          });
      });

      return () => { cancelled = true; };
    }, DEBOUNCE_MS);

    return () => clearTimeout(debounceRef.current);
  }, [query]);

  const handleSelectCity = useCallback(
    (city: City) => {
      flyTo(city.lat, city.lng, 3);
      setCityPin({ name: locale === 'zh' ? city.name : city.nameEn, lat: city.lat, lng: city.lng });
      setQuery('');
      setFocusedIndex(-1);
    },
    [flyTo, setCityPin, locale],
  );

  const handleSelectSpecies = useCallback(
    (species: Species) => {
      onSelectSpecies?.(species);
      setQuery('');
      setFocusedIndex(-1);
    },
    [onSelectSpecies],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setQuery('');
        setFocusedIndex(-1);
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
          const species = displaySpecies[speciesIdx];
          if (species) handleSelectSpecies(species);
        }
      }
    },
    [cityResults, displaySpecies, focusedIndex, totalCount, handleSelectCity, handleSelectSpecies],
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

        {displaySpecies.length > 0 && (
          <>
            <div className={styles.groupLabel}>{t('search.species')}</div>
            {displaySpecies.map((species, idx) => {
              const globalIdx = cityResults.length + idx;
              return (
                <button
                  key={`species-${species.id}`}
                  className={`${styles.resultItem} ${
                    globalIdx === focusedIndex ? styles.resultItemFocused : ''
                  }`}
                  onClick={() => handleSelectSpecies(species)}
                >
                  <div className={styles.resultRow}>
                    {species.image ? (
                      <img src={species.image} alt="" className={styles.resultThumb} />
                    ) : (
                      <span className={styles.resultThumbPlaceholder}>
                        {(locale === 'zh' ? species.name.zh : species.name.en)[0] ?? '?'}
                      </span>
                    )}
                    <div className={styles.resultText}>
                      <div>{locale === 'zh' ? species.name.zh : species.name.en}</div>
                      <div className={styles.resultSub}>{species.scientificName}</div>
                    </div>
                  </div>
                </button>
              );
            })}
          </>
        )}
      </div>
    </div>
  );
}
