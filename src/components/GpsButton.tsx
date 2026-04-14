import { useCallback, useEffect, useRef, useState } from 'react';
import type { Feature, FeatureCollection, Polygon } from 'geojson';
import { useMapStore, type GpsResult } from '../store/useMapStore';
import { findDagAtPoint, findNearestDag } from '../utils/geoUtils';

/** Collect fixes for this long, then keep the reading with smallest `accuracy` */
const SAMPLE_WINDOW_MS = 12_000;
/** Per-update timeout passed to Geolocation API */
const WATCH_TIMEOUT_MS = 20_000;
/** Above this (meters), show a low-confidence warning */
const LOW_ACCURACY_WARN_M = 250;

function applyDagForLocation(
  loc: [number, number],
  geojsonData: FeatureCollection<Polygon>,
  setSelectedDag: (dag: Feature<Polygon> | null) => void,
  setGpsResult: (r: GpsResult | null) => void
) {
  const features = geojsonData.features;
  const insideDag = findDagAtPoint(loc, features);

  if (insideDag) {
    setSelectedDag(insideDag);
    setGpsResult({
      dagNo: insideDag.properties?.dag_no ?? '?',
      relation: 'inside',
    });
  } else {
    const nearest = findNearestDag(loc, features);
    if (nearest) {
      setSelectedDag(nearest);
      setGpsResult({
        dagNo: nearest.properties?.dag_no ?? '?',
        relation: 'near',
      });
    } else {
      setGpsResult(null);
    }
  }
}

export function GpsButton() {
  const geojsonData = useMapStore((s) => s.geojsonData);
  const gpsStatus = useMapStore((s) => s.gpsStatus);
  const gpsResult = useMapStore((s) => s.gpsResult);
  const setUserLocation = useMapStore((s) => s.setUserLocation);
  const setSelectedDag = useMapStore((s) => s.setSelectedDag);
  const setGpsStatus = useMapStore((s) => s.setGpsStatus);
  const setGpsResult = useMapStore((s) => s.setGpsResult);

  const watchRef = useRef<number | null>(null);
  const sampleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [locationWarning, setLocationWarning] = useState<string | null>(null);
  const warningTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearWatchAndTimer = useCallback(() => {
    if (watchRef.current !== null) {
      navigator.geolocation.clearWatch(watchRef.current);
      watchRef.current = null;
    }
    if (sampleTimerRef.current !== null) {
      clearTimeout(sampleTimerRef.current);
      sampleTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearWatchAndTimer();
      if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
    };
  }, [clearWatchAndTimer]);

  const showWarningThenDismiss = useCallback((message: string) => {
    setLocationWarning(message);
    if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
    warningTimerRef.current = setTimeout(() => {
      setLocationWarning(null);
      warningTimerRef.current = null;
    }, 8000);
  }, []);

  const handleGps = useCallback(() => {
    if (!navigator.geolocation) {
      setGpsStatus('denied');
      setGpsResult(null);
      return;
    }

    clearWatchAndTimer();
    setGpsStatus('loading');
    setGpsResult(null);
    setLocationWarning(null);

    let best: GeolocationPosition | null = null;

    const finishSampling = () => {
      clearWatchAndTimer();

      if (!best) {
        setGpsStatus('idle');
        showWarningThenDismiss(
          'No position received during sampling. Try again outdoors with a clear view of the sky.'
        );
        return;
      }

      const loc: [number, number] = [
        best.coords.latitude,
        best.coords.longitude,
      ];
      const accuracyMeters = best.coords.accuracy;

      setUserLocation(
        loc,
        Number.isFinite(accuracyMeters) ? accuracyMeters : null
      );
      setGpsStatus('active');

      if (geojsonData) {
        applyDagForLocation(loc, geojsonData, setSelectedDag, setGpsResult);
      }

      if (
        Number.isFinite(accuracyMeters) &&
        accuracyMeters > LOW_ACCURACY_WARN_M
      ) {
        showWarningThenDismiss(
          `Location uncertainty is about ${Math.round(accuracyMeters)} m. For a tighter fix, move outdoors and enable precise location in your system settings if available.`
        );
      }
    };

    watchRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const acc = position.coords.accuracy;
        if (!Number.isFinite(acc) || acc < 0) return;
        if (!best || acc < best.coords.accuracy) {
          best = position;
        }
      },
      () => {
        clearWatchAndTimer();
        setGpsStatus('denied');
        setGpsResult(null);
        setUserLocation(null);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: WATCH_TIMEOUT_MS,
      }
    );

    sampleTimerRef.current = setTimeout(finishSampling, SAMPLE_WINDOW_MS);
  }, [
    clearWatchAndTimer,
    geojsonData,
    setUserLocation,
    setSelectedDag,
    setGpsStatus,
    setGpsResult,
    showWarningThenDismiss,
  ]);

  return (
    <div className="gps-container">
      {gpsStatus === 'loading' && (
        <div className="gps-toast gps-toast-loading" role="status">
          Improving location… (sampling for a few seconds)
        </div>
      )}

      <button
        className={`gps-button ${gpsStatus === 'loading' ? 'gps-loading' : ''}`}
        onClick={handleGps}
        aria-label="Detect my location"
        disabled={gpsStatus === 'loading'}
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="4" />
          <line x1="12" y1="2" x2="12" y2="6" />
          <line x1="12" y1="18" x2="12" y2="22" />
          <line x1="2" y1="12" x2="6" y2="12" />
          <line x1="18" y1="12" x2="22" y2="12" />
        </svg>
      </button>

      {gpsStatus === 'denied' && (
        <div className="gps-toast gps-toast-error">
          GPS access denied or unavailable. Please enable location services.
        </div>
      )}

      {locationWarning && (
        <div className="gps-toast gps-toast-warn">{locationWarning}</div>
      )}

      {gpsResult && (
        <div className="gps-toast gps-toast-info">
          {gpsResult.relation === 'inside'
            ? `You are inside Dag ${gpsResult.dagNo}`
            : `You are near Dag ${gpsResult.dagNo}`}
        </div>
      )}
    </div>
  );
}
