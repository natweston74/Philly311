import { useEffect, useRef } from 'react';
import * as Cesium from 'cesium';
import { latLngToCell, cellToBoundary } from 'h3-js';
import { intensityToCesiumColor } from '../utils/cesiumHelpers';

const H3_RESOLUTION = 9; // ~174m hex edge

export default function HexHeatmap({ viewer, rows }) {
  const primitiveRef = useRef(null);

  useEffect(() => {
    if (!viewer || viewer.isDestroyed()) return;

    // Remove previous primitives
    if (primitiveRef.current) {
      viewer.scene.primitives.remove(primitiveRef.current);
      primitiveRef.current = null;
    }

    if (!rows.length) return;

    // ── Bin rows into H3 cells ──────────────────────────────────────────────
    const cellMap = new Map();
    rows.forEach((row) => {
      const cell = latLngToCell(row.lat, row.lon, H3_RESOLUTION);
      cellMap.set(cell, (cellMap.get(cell) || 0) + 1);
    });

    const maxCount = Math.max(...cellMap.values());
    const geometryInstances = [];

    cellMap.forEach((count, cell) => {
      const boundary = cellToBoundary(cell, true); // [lng, lat] pairs
      const t = count / maxCount;
      const color = intensityToCesiumColor(t, 0.62);

      // Build polygon positions at slight elevation so it intersects buildings
      const positions = boundary.map(([lng, lat]) =>
        Cesium.Cartesian3.fromDegrees(lng, lat, 1)
      );

      const instance = new Cesium.GeometryInstance({
        geometry: new Cesium.PolygonGeometry({
          polygonHierarchy: new Cesium.PolygonHierarchy(positions),
          perPositionHeight: true,
          closeTop: false,
          closeBottom: false,
        }),
        attributes: {
          color: Cesium.ColorGeometryInstanceAttribute.fromColor(color),
        },
        id: { cell, count },
      });

      geometryInstances.push(instance);
    });

    if (!geometryInstances.length) return;

    const primitive = new Cesium.Primitive({
      geometryInstances,
      appearance: new Cesium.PerInstanceColorAppearance({
        flat: true,
        translucent: true,
      }),
      asynchronous: false,
    });

    primitiveRef.current = primitive;
    viewer.scene.primitives.add(primitive);
    viewer.scene.requestRender();

    return () => {
      if (!viewer.isDestroyed() && primitiveRef.current) {
        viewer.scene.primitives.remove(primitiveRef.current);
        primitiveRef.current = null;
      }
    };
  }, [viewer, rows]);

  return null;
}
