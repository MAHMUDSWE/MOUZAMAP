import { useState, useCallback, useEffect, useRef } from 'react';
import type { Feature, Polygon } from 'geojson';
import { useMapStore } from '../store/useMapStore';

export function SearchBar() {
  const [input, setInput] = useState('');
  const geojsonData = useMapStore((s) => s.geojsonData);
  const setSelectedDag = useMapStore((s) => s.setSelectedDag);
  const searchError = useMapStore((s) => s.searchError);
  const setSearchError = useMapStore((s) => s.setSearchError);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSearch = useCallback(() => {
    const query = input.trim();
    if (!query) return;

    setSearchError(null);

    if (!geojsonData) {
      setSearchError('No map data loaded');
      return;
    }

    const found = geojsonData.features.find(
      (f: Feature<Polygon>) => f.properties?.dag_no === query
    );

    if (found) {
      setSelectedDag(found);
    } else {
      setSelectedDag(null);
      setSearchError(`No result found for Dag ${query}`);
    }
  }, [input, geojsonData, setSelectedDag, setSearchError]);

  useEffect(() => {
    if (!searchError) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setSearchError(null), 3000);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [searchError, setSearchError]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch();
  };

  return (
    <div className="search-bar">
      <div className="search-bar-inner">
        <svg
          className="search-icon"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="text"
          placeholder="Search by Dag number..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button onClick={handleSearch} aria-label="Search">
          Search
        </button>
      </div>
      {searchError && <div className="search-error">{searchError}</div>}
    </div>
  );
}
