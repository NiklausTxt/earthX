import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useTranslation } from '../../foundation/i18n/index.ts';
import { useUiStore, useGlobeStore, useSpeciesStore } from '../../foundation/store/index.ts';
import { searchCities } from '../../foundation/config/cities';
import type { City } from '../../foundation/config/cities';
import styles from './SearchPanel.module.css';

type CityResult = { type: 'city'; city: City };
type SpeciesResult = { type: 'species'; id: string; name: string; sub: string };
type SearchResult = CityResult | SpeciesResult;

function SearchPanelInner() {
  const { t, locale } = useTranslation();
  const toggleSearch = useUiStore((s) => s.toggleSearch);
  const flyTo = useGlobeStore((s) => s.flyTo);
  const selectSpecies = useSpeciesStore((s) => s.selectSpecies);
  const speciesList = useSpeciesStore((s) => s.speciesList);

  const [query, setQuery] = useState('');
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  const cityResults = useMemo(() => searchCities(query), [query]);

  const speciesResults = useMemo(() => {
    if (!query.trim()) return [];
    const lower = query.toLowerCase();
    return speciesList
      .filter((sp) => {
        const name = sp.name[locale] ?? sp.name.en;
        return (
          name.toLowerCase().includes(lower) ||
          sp.scientificName.toLowerCase().includes(lower)
        );
      })
      .slice(0, 10);
  }, [query, speciesList, locale]);

  const flatResults = useMemo((): SearchResult[] => {
    const items: SearchResult[] = [];
    for (const city of cityResults) {
      items.push({ type: 'city', city });
    }
    for (const sp of speciesResults) {
      const name = sp.name[locale] ?? sp.name.en;
      items.push({ type: 'species', id: sp.id, name, sub: sp.scientificName });
    }
    return items;
  }, [cityResults, speciesResults, locale]);

  const handleSelect = useCallback(
    (item: SearchResult) => {
      if (item.type === 'city') {
        flyTo(item.city.lat, item.city.lng, 3);
      } else {
        selectSpecies(item.id);
      }
      setQuery('');
      setFocusedIndex(-1);
      toggleSearch();
    },
    [flyTo, selectSpecies, toggleSearch],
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
        setFocusedIndex((i) => Math.min(i + 1, flatResults.length - 1));
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setFocusedIndex((i) => Math.max(i - 1, 0));
        return;
      }
      if (e.key === 'Enter' && focusedIndex >= 0 && flatResults[focusedIndex]) {
        handleSelect(flatResults[focusedIndex]);
      }
    },
    [flatResults, focusedIndex, handleSelect, toggleSearch],
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setQuery(e.target.value);
      setFocusedIndex(-1);
    },
    [],
  );

  // Focus input on mount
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
        {query.trim() && cityResults.length === 0 && speciesResults.length === 0 && (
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
                onClick={() => handleSelect({ type: 'city', city })}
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
            {speciesResults.map((sp, idx) => {
              const globalIdx = cityResults.length + idx;
              const name = sp.name[locale] ?? sp.name.en;
              return (
                <button
                  key={sp.id}
                  className={`${styles.resultItem} ${
                    globalIdx === focusedIndex ? styles.resultItemFocused : ''
                  }`}
                  onClick={() =>
                    handleSelect({ type: 'species', id: sp.id, name, sub: sp.scientificName })
                  }
                >
                  <div>{name}</div>
                  <div className={styles.resultSub}>{sp.scientificName}</div>
                </button>
              );
            })}
          </>
        )}
      </div>
    </div>
  );
}

export function SearchPanel() {
  const searchOpen = useUiStore((s) => s.searchOpen);

  return (
    <div className={`${styles.panel} ${!searchOpen ? styles.panelHidden : ''}`}>
      {searchOpen && <SearchPanelInner />}
    </div>
  );
}
