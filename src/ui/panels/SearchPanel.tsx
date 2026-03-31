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

    setCityResults(searchCities(query));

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
