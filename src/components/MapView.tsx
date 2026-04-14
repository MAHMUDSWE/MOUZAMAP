import { useEffect, useRef, useCallback, useMemo } from 'react';
import {
  MapContainer,
  TileLayer,
  GeoJSON,
  useMap,
} from 'react-leaflet';
import type { Layer, PathOptions, LeafletMouseEvent } from 'leaflet';
import L from 'leaflet';
import type { Feature, Polygon } from 'geojson';
import { useMapStore } from '../store/useMapStore';
import { getPolygonCentroid, getFeatureBounds } from '../utils/geoUtils';
import { DagPopup } from './DagPopup';

const DEFAULT_STYLE: PathOptions = {
  color: '#3388ff',
  weight: 1.5,
  opacity: 0.8,
  fillColor: '#3388ff',
  fillOpacity: 0.25,
};

const HOVER_STYLE: PathOptions = {
  color: '#66bbff',
  weight: 2,
  fillColor: '#66bbff',
  fillOpacity: 0.45,
};

const SELECTED_STYLE: PathOptions = {
  color: '#ff7800',
  weight: 3,
  fillColor: '#ff7800',
  fillOpacity: 0.5,
};

function FitBounds() {
  const map = useMap();
  const geojsonData = useMapStore((s) => s.geojsonData);

  useEffect(() => {
    if (!geojsonData) return;
    const bounds = getFeatureBounds(geojsonData);
    if (bounds) {
      map.fitBounds(bounds, { padding: [30, 30], animate: true });
    }
  }, [map, geojsonData]);

  return null;
}

function FlyToSelected() {
  const map = useMap();
  const selectedDag = useMapStore((s) => s.selectedDag);

  useEffect(() => {
    if (!selectedDag) return;
    const [lat, lng] = getPolygonCentroid(selectedDag);
    map.flyTo([lat, lng], 17, { duration: 1 });
  }, [map, selectedDag]);

  return null;
}

function UserLocationMarker() {
  const map = useMap();
  const userLocation = useMapStore((s) => s.userLocation);
  const gpsAccuracyMeters = useMapStore((s) => s.gpsAccuracyMeters);
  const dotRef = useRef<L.CircleMarker | null>(null);
  const accuracyRef = useRef<L.Circle | null>(null);

  useEffect(() => {
    if (dotRef.current) {
      dotRef.current.remove();
      dotRef.current = null;
    }
    if (accuracyRef.current) {
      accuracyRef.current.remove();
      accuracyRef.current = null;
    }

    if (userLocation) {
      if (
        gpsAccuracyMeters != null &&
        Number.isFinite(gpsAccuracyMeters) &&
        gpsAccuracyMeters > 0
      ) {
        const radiusM = Math.max(gpsAccuracyMeters, 5);
        accuracyRef.current = L.circle(userLocation, {
          radius: radiusM,
          fillColor: '#4285f4',
          fillOpacity: 0.12,
          color: '#4285f4',
          weight: 1,
          opacity: 0.55,
        }).addTo(map);
      }

      dotRef.current = L.circleMarker(userLocation, {
        radius: 8,
        fillColor: '#4285f4',
        color: '#fff',
        weight: 2,
        fillOpacity: 1,
      }).addTo(map);
      map.flyTo(userLocation, 17, { duration: 1 });
    }

    return () => {
      if (dotRef.current) {
        dotRef.current.remove();
        dotRef.current = null;
      }
      if (accuracyRef.current) {
        accuracyRef.current.remove();
        accuracyRef.current = null;
      }
    };
  }, [map, userLocation, gpsAccuracyMeters]);

  return null;
}

export function MapView() {
  const geojsonData = useMapStore((s) => s.geojsonData);
  const selectedDag = useMapStore((s) => s.selectedDag);
  const hoveredDagNo = useMapStore((s) => s.hoveredDagNo);
  const setSelectedDag = useMapStore((s) => s.setSelectedDag);
  const setHoveredDagNo = useMapStore((s) => s.setHoveredDagNo);

  const geoJsonRef = useRef<L.GeoJSON | null>(null);

  const selectedDagNo = selectedDag?.properties?.dag_no ?? null;

  const styleFunction = useCallback(
    (feature?: Feature): PathOptions => {
      if (!feature) return DEFAULT_STYLE;
      const dagNo = feature.properties?.dag_no;
      if (dagNo === selectedDagNo) return SELECTED_STYLE;
      if (dagNo === hoveredDagNo) return HOVER_STYLE;
      return DEFAULT_STYLE;
    },
    [selectedDagNo, hoveredDagNo]
  );

  const onEachFeature = useCallback(
    (feature: Feature<Polygon>, layer: Layer) => {
      const dagNo = feature.properties?.dag_no;

      layer.bindTooltip(`Dag ${dagNo}`, {
        sticky: true,
        direction: 'top',
        className: 'dag-tooltip',
      });

      layer.on({
        mouseover: (_e: LeafletMouseEvent) => {
          setHoveredDagNo(dagNo);
        },
        mouseout: (_e: LeafletMouseEvent) => {
          setHoveredDagNo(null);
        },
        click: (_e: LeafletMouseEvent) => {
          setSelectedDag(feature);
        },
      });
    },
    [setHoveredDagNo, setSelectedDag]
  );

  useEffect(() => {
    if (!geoJsonRef.current) return;
    geoJsonRef.current.eachLayer((layer) => {
      const pathLayer = layer as L.Path & { feature?: Feature };
      if (pathLayer.feature) {
        pathLayer.setStyle(styleFunction(pathLayer.feature));
      }
    });
  }, [styleFunction]);

  const geojsonKey = useMemo(() => {
    return geojsonData ? 'geojson-loaded' : 'no-data';
  }, [geojsonData]);

  const popupPosition = useMemo(() => {
    if (!selectedDag) return null;
    return getPolygonCentroid(selectedDag);
  }, [selectedDag]);

  if (!geojsonData) return null;

  return (
    <MapContainer
      center={[25.672, 88.95]}
      zoom={15}
      className="map-container"
      zoomControl={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <GeoJSON
        key={geojsonKey}
        ref={geoJsonRef}
        data={geojsonData}
        style={styleFunction}
        onEachFeature={onEachFeature}
      />
      <FitBounds />
      <FlyToSelected />
      <UserLocationMarker />
      {selectedDag && popupPosition && (
        <DagPopup
          feature={selectedDag}
          position={popupPosition}
          onClose={() => setSelectedDag(null)}
        />
      )}
    </MapContainer>
  );
}
