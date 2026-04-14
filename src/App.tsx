import { useEffect } from 'react';
import { useMapStore } from './store/useMapStore';
import { MapView } from './components/MapView';
import { SearchBar } from './components/SearchBar';
import { GpsButton } from './components/GpsButton';
import geojsonData from './data/mouza-parbatipur.geojson';

export default function App() {
  const setGeojsonData = useMapStore((s) => s.setGeojsonData);

  useEffect(() => {
    setGeojsonData(geojsonData as never);
  }, [setGeojsonData]);

  return (
    <div className="app">
      <SearchBar />
      <MapView />
      <GpsButton />
    </div>
  );
}
