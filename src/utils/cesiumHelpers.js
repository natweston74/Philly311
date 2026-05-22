import * as Cesium from 'cesium';

// ─── Viewport ──────────────────────────────────────────────────────────────

/**
 * Extracts a bounding box from the current Cesium camera view.
 * Returns null if the camera isn't over the globe.
 */
export function getBboxFromCamera(viewer) {
  try {
    const rect = viewer.camera.computeViewRectangle();
    if (!rect) return null;
    return {
      west: Cesium.Math.toDegrees(rect.west),
      south: Cesium.Math.toDegrees(rect.south),
      east: Cesium.Math.toDegrees(rect.east),
      north: Cesium.Math.toDegrees(rect.north),
    };
  } catch {
    return null;
  }
}

// ─── Query Builder ─────────────────────────────────────────────────────────

const BASE_URL = 'https://phl.carto.com/api/v2/sql';

/**
 * Builds the full Carto SQL API URL from a bbox + filter config.
 */
export function buildCartoUrl(bbox, filters, vizMode) {
  const { west, south, east, north } = bbox;
  const { dateFrom, dateTo, categories, status } = filters;

  let where = `ST_Within(the_geom, ST_MakeEnvelope(${west}, ${south}, ${east}, ${north}, 4326))`;
  where += ` AND requested_datetime >= '${dateFrom}'`;
  where += ` AND requested_datetime <= '${dateTo}'`;

  if (status === 'open') where += ` AND status = 'Open'`;
  if (status === 'closed') where += ` AND status = 'Closed'`;

  if (categories && categories.length > 0) {
    const cats = categories.map((c) => `'${c}'`).join(', ');
    where += ` AND service_name IN (${cats})`;
  }

  const limit = vizMode === 'hex' ? 50000 : 2000;
  const q = `SELECT service_request_id, service_name, status, requested_datetime, agency_responsible, lat, lon, media_url, COUNT(*) OVER() as total_count FROM public_cases_fc WHERE ${where} LIMIT ${limit}`;
  return `${BASE_URL}?q=${encodeURIComponent(q)}`;
}

// ─── Color Mapping ─────────────────────────────────────────────────────────

const SERVICE_COLORS = {
  'Pothole Repair': '#00f5ff',           // neon-cyan
  'Abandoned Vehicle': '#ff2d78',        // neon-magenta
  'Graffiti Removal': '#b388ff',         // neon-purple
  'Illegal Dumping': '#ff9800',          // neon-amber
  'Street Light Outage': '#ffd600',      // neon-yellow
  'Vacant Lot': '#69ff47',              // neon-green
  'Abandoned House': '#ff6b35',          // neon-orange
  'Water Main Break': '#00e5ff',         // neon-teal
  'Traffic Signal': '#f50057',           // neon-red
};

const DEFAULT_COLOR = '#a0aec0';

export function serviceNameToHex(name) {
  return SERVICE_COLORS[name] || DEFAULT_COLOR;
}

/**
 * Returns a Cesium.Color for a given service name.
 */
export function serviceNameToCesiumColor(name, alpha = 1.0) {
  const hex = serviceNameToHex(name);
  return Cesium.Color.fromCssColorString(hex).withAlpha(alpha);
}

/**
 * All known service categories (for filter UI).
 */
export const ALL_CATEGORIES = Object.keys(SERVICE_COLORS);

// ─── Hex Intensity → Color ─────────────────────────────────────────────────

/**
 * Maps a normalized intensity [0,1] to a neon cyan→magenta gradient
 * as a Cesium.Color.
 */
export function intensityToCesiumColor(t, alpha = 0.65) {
  // Lerp from cyan (0,245,255) to magenta (255,45,120)
  const r = Math.round(t * 255);
  const g = Math.round((1 - t) * 245);
  const b = Math.round(255 - t * 135);
  return new Cesium.Color(r / 255, g / 255, b / 255, alpha);
}
