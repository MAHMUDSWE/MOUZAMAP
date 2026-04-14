import type { Feature, FeatureCollection, Point, Polygon } from 'geojson';
import booleanPointInPolygon from '@turf/boolean-point-in-polygon';
import centroid from '@turf/centroid';
import distance from '@turf/distance';
import { point as turfPoint } from '@turf/helpers';

export function getPolygonCentroid(feature: Feature<Polygon>): [number, number] {
  const c = centroid(feature);
  const [lng, lat] = c.geometry.coordinates;
  return [lat, lng];
}

export function findDagAtPoint(
  latlng: [number, number],
  features: Feature<Polygon>[]
): Feature<Polygon> | null {
  const [lat, lng] = latlng;
  const pt: Feature<Point> = turfPoint([lng, lat]);

  for (const feature of features) {
    if (booleanPointInPolygon(pt, feature)) {
      return feature;
    }
  }
  return null;
}

export function findNearestDag(
  latlng: [number, number],
  features: Feature<Polygon>[]
): Feature<Polygon> | null {
  if (features.length === 0) return null;

  const [lat, lng] = latlng;
  const pt = turfPoint([lng, lat]);

  let nearest: Feature<Polygon> | null = null;
  let minDist = Infinity;

  for (const feature of features) {
    const c = centroid(feature);
    const d = distance(pt, c, { units: 'meters' });
    if (d < minDist) {
      minDist = d;
      nearest = feature;
    }
  }

  return nearest;
}

export function getFeatureBounds(
  data: FeatureCollection<Polygon>
): [[number, number], [number, number]] | null {
  if (data.features.length === 0) return null;

  let minLat = Infinity;
  let maxLat = -Infinity;
  let minLng = Infinity;
  let maxLng = -Infinity;

  for (const feature of data.features) {
    for (const ring of feature.geometry.coordinates) {
      for (const coord of ring) {
        const [lng, lat] = coord;
        if (lat < minLat) minLat = lat;
        if (lat > maxLat) maxLat = lat;
        if (lng < minLng) minLng = lng;
        if (lng > maxLng) maxLng = lng;
      }
    }
  }

  return [
    [minLat, minLng],
    [maxLat, maxLng],
  ];
}
