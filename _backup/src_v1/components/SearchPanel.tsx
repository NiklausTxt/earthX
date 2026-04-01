import { useState, useMemo, useEffect, useRef } from 'react';
import { useGlobeStore } from '../stores';
import { searchCities, type City } from '../config/cities';
import './SearchPanel.css';

export function SearchPanel() {
  const [query, setQuery] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [searchType, setSearchType] = useState<'city' | 'coordinates'>('city');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const { flyTo, resetToDefault } = useGlobeStore();
  const panelRef = useRef<HTMLDivElement>(null);

  const cityResults = useMemo(() => {
    if (searchType === 'city') {
      return searchCities(query);
    }
    return [];
  }, [query, searchType]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCityClick = (city: City) => {
    flyTo(city.lat, city.lng, 2.5);
    setShowResults(false);
    setQuery('');
  };

  const handleCoordinateSearch = () => {
    const latNum = parseFloat(lat);
    const lngNum = parseFloat(lng);
    
    if (!isNaN(latNum) && !isNaN(lngNum) && latNum >= -90 && latNum <= 90 && lngNum >= -180 && lngNum <= 180) {
      flyTo(latNum, lngNum, 2.5);
      setLat('');
      setLng('');
      setShowResults(false);
    } else {
      alert('请输入有效的经纬度\n纬度: -90 到 90\n经度: -180 到 180');
    }
  };

  const handleReset = () => {
    resetToDefault();
    setShowResults(false);
  };

  const handleSearchTypeChange = (type: 'city' | 'coordinates') => {
    setSearchType(type);
    setQuery('');
    setLat('');
    setLng('');
  };

  return (
    <div ref={panelRef} className="search-panel">
      <div className="search-panel__tabs">
        <button
          className={`search-panel__tab ${searchType === 'city' ? 'active' : ''}`}
          onClick={() => handleSearchTypeChange('city')}
        >
          城市搜索
        </button>
        <button
          className={`search-panel__tab ${searchType === 'coordinates' ? 'active' : ''}`}
          onClick={() => handleSearchTypeChange('coordinates')}
        >
          经纬度搜索
        </button>
      </div>

      <div className="search-panel__content">
        {searchType === 'city' ? (
          <div className="search-panel__city-search">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setShowResults(true)}
              placeholder="搜索城市名称..."
              className="search-panel__input"
            />
            {showResults && cityResults.length > 0 && (
              <div className="search-panel__results">
                {cityResults.map((city: City) => (
                  <div
                    key={`${city.nameEn}-${city.country}`}
                    className="search-panel__result-item"
                    onClick={() => handleCityClick(city)}
                  >
                    <div className="search-panel__result-name">{city.name}</div>
                    <div className="search-panel__result-info">
                      <span>{city.country}</span>
                      <span>{city.timezone}</span>
                    </div>
                    <div className="search-panel__result-coords">
                      {city.lat.toFixed(4)}°N, {city.lng.toFixed(4)}°E
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="search-panel__coords-search">
            <div className="search-panel__coord-input-group">
              <label>纬度</label>
              <input
                type="number"
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                placeholder="例如: 39.9042"
                step="0.0001"
                min="-90"
                max="90"
                className="search-panel__input search-panel__input-number"
              />
            </div>
            <div className="search-panel__coord-input-group">
              <label>经度</label>
              <input
                type="number"
                value={lng}
                onChange={(e) => setLng(e.target.value)}
                placeholder="例如: 116.4074"
                step="0.0001"
                min="-180"
                max="180"
                className="search-panel__input search-panel__input-number"
              />
            </div>
            <button onClick={handleCoordinateSearch} className="search-panel__button">
              定位
            </button>
          </div>
        )}
      </div>

      <div className="search-panel__footer">
        <button onClick={handleReset} className="search-panel__reset-button">
          ↺ 复位到北京
        </button>
      </div>
    </div>
  );
}
