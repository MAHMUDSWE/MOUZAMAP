# MouzaMap - Interactive Mouza Geospatial Viewer

A web-based geospatial application for viewing Mouza maps as interactive polygons. Search land by Dag number, click plots to see area and metadata, and use GPS to detect your current plot.

## Features

- **Interactive Map**: Full-screen Leaflet map rendering 156 Dag polygons with hover and click interactions
- **Search by Dag Number**: Find and zoom to any Dag polygon by its number
- **Area Details Popup**: Click any plot to see area in Decimal, Sq. Ft., Bigha, and Acre
- **GPS Detection**: Sample your position for several seconds, pick the most accurate reading, show an uncertainty ring on the map, then detect which Dag you are inside (or nearest to)
- **Smooth Animations**: Fly-to zoom on search, auto-fit bounds on load, hover tooltips

## Tech Stack

- **React 18** + **TypeScript** (via Vite)
- **Leaflet** + **react-leaflet** for map rendering
- **Zustand** for state management
- **Turf.js** for geospatial calculations (point-in-polygon, centroid, distance)

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open the URL shown in the terminal (usually http://localhost:5173).

### Production Build

```bash
npm run build
npm run preview
```

## Project Structure

```
src/
  components/
    MapView.tsx       Full-screen Leaflet map with polygon rendering
    SearchBar.tsx     Top search bar for Dag number input
    DagPopup.tsx      Popup showing area metadata and conversions
    GpsButton.tsx     Floating GPS detection button
  store/
    useMapStore.ts    Zustand store for app state
  utils/
    areaConversion.ts Decimal/Sqft/Bigha/Acre conversion functions
    geoUtils.ts       Point-in-polygon, nearest dag, bounds helpers
  data/
    mouza-parbatipur.geojson   Sample GeoJSON with 156 Dag polygons
  App.tsx             Root component
  main.tsx            Entry point
  index.css           Global styles
```

## Sample Data

The included GeoJSON contains 156 synthetic Dag polygons for Mouza Parbatipur (centered around lat 25.67, lng 88.95). Each polygon has:

- `dag_no` - Dag number (1-156)
- `mouza` - Mouza name ("Parbatipur")
- `area_decimal` - Area in decimals
- `area_sqft` - Area in square feet

## Area Conversion Reference

| Unit | Conversion |
|------|-----------|
| 1 Decimal | 435.6 sq. ft. |
| 1 Acre | 43,560 sq. ft. |
| 1 Bigha (BD) | 33 Decimals |

## Notes

- Coordinates use WGS84 (EPSG:4326)
- Boundaries are approximate (not for legal use)
- No authentication or ownership data is included

## Location (GPS) behavior

The app uses the browser **Geolocation API** (`navigator.geolocation`). There is no web-standard way to force “GPS only”; the operating system fuses satellite, Wi‑Fi, and cell data as it sees fit.

**What MouzaMap does**

- After you tap the location button, it runs **`watchPosition`** for about **12 seconds** and keeps the fix with the **smallest reported `accuracy`** (in meters), instead of using only the first callback (which is often coarse).
- Options used: `enableHighAccuracy: true`, `maximumAge: 0`, and a per-update timeout so the device can retry.
- The **semi-transparent blue circle** around the dot is the horizontal **accuracy radius** reported by the API (larger means less confidence).
- If final uncertainty is above **~250 m**, a **warning** explains that the position may still be coarse and suggests moving outdoors and enabling precise location in system settings if available.

**Why the dot can still look “wrong”**

- Many **desktop** browsers only get Wi‑Fi or IP-based estimates, which can be wrong by kilometers.
- **Indoors** or poor sky view often yields large `accuracy` values until you move outside.
- For stronger or more explicit GNSS control, a **native** shell (for example Capacitor) is a separate future step; this repository is a web app only.
