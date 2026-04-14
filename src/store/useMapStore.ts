import { create } from 'zustand';
import type { Feature, FeatureCollection, Polygon } from 'geojson';

export type GpsStatus = 'idle' | 'loading' | 'active' | 'denied';

export interface GpsResult {
  dagNo: string;
  relation: 'inside' | 'near';
}

interface MapState {
  geojsonData: FeatureCollection<Polygon> | null;
  selectedDag: Feature<Polygon> | null;
  searchQuery: string;
  searchError: string | null;
  userLocation: [number, number] | null;
  /** Horizontal accuracy in meters from Geolocation API; null when no fix */
  gpsAccuracyMeters: number | null;
  hoveredDagNo: string | null;
  gpsStatus: GpsStatus;
  gpsResult: GpsResult | null;

  setGeojsonData: (data: FeatureCollection<Polygon>) => void;
  setSelectedDag: (dag: Feature<Polygon> | null) => void;
  setSearchQuery: (q: string) => void;
  setSearchError: (err: string | null) => void;
  setUserLocation: (
    loc: [number, number] | null,
    accuracyMeters?: number | null
  ) => void;
  setHoveredDagNo: (dagNo: string | null) => void;
  setGpsStatus: (s: GpsStatus) => void;
  setGpsResult: (r: GpsResult | null) => void;
}

export const useMapStore = create<MapState>((set) => ({
  geojsonData: null,
  selectedDag: null,
  searchQuery: '',
  searchError: null,
  userLocation: null,
  gpsAccuracyMeters: null,
  hoveredDagNo: null,
  gpsStatus: 'idle',
  gpsResult: null,

  setGeojsonData: (data) => set({ geojsonData: data }),
  setSelectedDag: (dag) => set({ selectedDag: dag }),
  setSearchQuery: (q) => set({ searchQuery: q }),
  setSearchError: (err) => set({ searchError: err }),
  setUserLocation: (loc, accuracyMeters) =>
    set({
      userLocation: loc,
      gpsAccuracyMeters:
        loc === null
          ? null
          : accuracyMeters !== undefined && accuracyMeters !== null
            ? accuracyMeters
            : null,
    }),
  setHoveredDagNo: (dagNo) => set({ hoveredDagNo: dagNo }),
  setGpsStatus: (s) => set({ gpsStatus: s }),
  setGpsResult: (r) => set({ gpsResult: r }),
}));
