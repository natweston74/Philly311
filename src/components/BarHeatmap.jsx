import { useEffect, useRef } from 'react';
import * as Cesium from 'cesium';
import useStore from '../store/useStore';
import { serviceNameToCesiumColor } from '../utils/cesiumHelpers';

export default function BarHeatmap({ viewer, rows }) {
  const primitiveRef = useRef(null);
  const { filters, viewportBbox } = useStore();
  const selectedCategories = filters.categories;

  // Cleanup primitive
  useEffect(() => {
    return () => {
      if (viewer && !viewer.isDestroyed() && primitiveRef.current) {
        viewer.scene.primitives.remove(primitiveRef.current);
        primitiveRef.current = null;
      }
    };
  }, [viewer]);

  useEffect(() => {
    if (!viewer || viewer.isDestroyed() || !viewportBbox) return;

    if (primitiveRef.current) {
      viewer.scene.primitives.remove(primitiveRef.current);
      primitiveRef.current = null;
    }

    if (selectedCategories.length !== 1 || !rows.length) {
      viewer.scene.requestRender();
      return;
    }

    const { west, south, east, north } = viewportBbox;
    const widthDeg = east - west;
    const heightDeg = north - south;
    if (widthDeg <= 0 || heightDeg <= 0) return;

    // Calculate dynamic square grid targeting ~800 total bins within the viewport for finer scale
    const area = widthDeg * heightDeg;
    const cellArea = area / 800;
    const L = Math.sqrt(cellArea);

    const cols = Math.ceil(widthDeg / L);
    const gridRows = Math.ceil(heightDeg / L);

    const cellMap = new Map();

    rows.forEach((row) => {
      if (row.lat == null || row.lon == null) return;
      const c = Math.floor((row.lon - west) / L);
      const r = Math.floor((row.lat - south) / L);
      // Ensure the point falls into the calculated bounds
      if (c >= 0 && c < cols && r >= 0 && r < gridRows) {
        const key = `${c},${r}`;
        cellMap.set(key, (cellMap.get(key) || 0) + 1);
      }
    });

    if (cellMap.size === 0) return;

    const maxCount = Math.max(...cellMap.values());
    
    // Max bar height in meters dynamically scales with viewport.
    // Roughly 15% of the latitude span (1 degree lat ~= 111,000 meters).
    const maxHeightMeters = heightDeg * 111000 * 0.15;
    const baseColor = serviceNameToCesiumColor(selectedCategories[0], 1.0);

    const geometryInstances = [];

    cellMap.forEach((count, key) => {
      const [c, r] = key.split(',').map(Number);
      const cellWest = west + c * L;
      const cellSouth = south + r * L;
      const cellEast = cellWest + L;
      const cellNorth = cellSouth + L;

      // Inset the cell by 5% on all sides to create visual gaps between bars
      const insetX = L * 0.05;
      const insetY = L * 0.05;
      
      const positions = Cesium.Cartesian3.fromDegreesArray([
        cellWest + insetX, cellSouth + insetY,
        cellEast - insetX, cellSouth + insetY,
        cellEast - insetX, cellNorth - insetY,
        cellWest + insetX, cellNorth - insetY,
      ]);

      const t = count / maxCount;
      const height = t * maxHeightMeters;
      // Opacity fades with lower counts, but keeps a baseline visibility
      const alpha = 0.3 + (t * 0.5);
      const color = baseColor.withAlpha(alpha);

      const instance = new Cesium.GeometryInstance({
        geometry: new Cesium.PolygonGeometry({
          polygonHierarchy: new Cesium.PolygonHierarchy(positions),
          extrudedHeight: height,
          height: 0,
        }),
        attributes: {
          color: Cesium.ColorGeometryInstanceAttribute.fromColor(color),
        },
      });

      geometryInstances.push(instance);
    });

    if (!geometryInstances.length) return;

    const primitive = new Cesium.Primitive({
      geometryInstances,
      appearance: new Cesium.PerInstanceColorAppearance({
        flat: true, // Flat shading gives it an emissive neon block look
        translucent: true,
      }),
      asynchronous: false,
    });

    primitiveRef.current = primitive;
    viewer.scene.primitives.add(primitive);
    viewer.scene.requestRender();

  }, [viewer, rows, selectedCategories, viewportBbox]);

  // Render a glassmorphism prompt if exactly one category isn't selected
  if (selectedCategories.length !== 1) {
    return (
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        pointerEvents: 'none', zIndex: 50
      }}>
        <div className="glass-card" style={{
          padding: '24px 32px', 
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px',
          boxShadow: '0 0 24px rgba(0,0,0,0.5)',
          background: 'rgba(8, 14, 28, 0.9)',
        }}>
          <span style={{ fontSize: '28px', marginBottom: '4px' }}>⚠️</span>
          <span className="text-lg" style={{ color: 'var(--text-primary)', fontWeight: 700 }}>
            SELECT ONE CATEGORY
          </span>
          <span className="text-sm text-secondary" style={{ textAlign: 'center', maxWidth: '280px', lineHeight: 1.5 }}>
            The 3D Bar Heatmap requires exactly one service category. Please use the filter bar below.
          </span>
        </div>
      </div>
    );
  }

  return null;
}
