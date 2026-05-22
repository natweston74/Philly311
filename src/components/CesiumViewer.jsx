import { useEffect, useRef, useCallback } from 'react';
import * as Cesium from 'cesium';
import useStore from '../store/useStore';
import { use311Data } from '../hooks/use311Data';
import { getBboxFromCamera } from '../utils/cesiumHelpers';
import PointLayer from './PointLayer';
import BarHeatmap from './BarHeatmap';

const CESIUM_TOKEN = import.meta.env.VITE_CESIUM_ION_TOKEN;

export default function CesiumViewer({ viewerRef }) {
  const containerRef = useRef(null);
  const { viewportBbox, setViewportBbox, vizMode, filters } = useStore();
  const { data } = use311Data(viewportBbox, filters, vizMode);
  const rows = data?.rows ?? [];

  // ── Initialize Viewer ────────────────────────────────────────────────────
  useEffect(() => {
    if (!containerRef.current || viewerRef.current) return;

    Cesium.Ion.defaultAccessToken = CESIUM_TOKEN;

    const viewer = new Cesium.Viewer(containerRef.current, {
      skyBox: false,
      skyAtmosphere: false,
      baseLayerPicker: false,
      navigationHelpButton: false,
      homeButton: false,
      sceneModePicker: false,
      geocoder: false,
      animation: false,
      timeline: false,
      fullscreenButton: false,
    });

    // Hide the globe visually so Google 3D Tiles render cleanly, but keep it active for camera zoom math
    viewer.scene.globe.show = false;
    viewer.scene.backgroundColor = Cesium.Color.fromCssColorString('#060912');
    
    // CRITICAL FIX: Google 3D Tiles often dip below the default WGS84 ellipsoid. 
    // This causes Cesium's collision detection to block zooming because it thinks the camera is underground.
    viewer.scene.screenSpaceCameraController.enableCollisionDetection = false;

    // Google Photorealistic 3D Tiles
    (async () => {
      try {
        const tileset = await Cesium.Cesium3DTileset.fromIonAssetId(2275207);
        // Guard: viewer may have been destroyed while the async load was in flight
        if (viewer.isDestroyed()) return;
        viewer.scene.primitives.add(tileset);

        // Fly to Philadelphia on load
        viewer.camera.flyTo({
          destination: Cesium.Cartesian3.fromDegrees(-75.1652, 39.9526, 800),
          orientation: {
            heading: Cesium.Math.toRadians(0),
            pitch: Cesium.Math.toRadians(-35),
            roll: 0,
          },
          duration: 2,
        });
      } catch (e) {
        if (!e?.message?.includes('isDestroyed')) {
          console.error('Failed to load Google 3D Tiles:', e);
        }
      }
    })();

    viewerRef.current = viewer;

    // Initial bbox
    setTimeout(() => {
      const bbox = getBboxFromCamera(viewer);
      if (bbox) setViewportBbox(bbox);
    }, 2500);

    return () => {
      if (viewerRef.current && !viewerRef.current.isDestroyed()) {
        viewerRef.current.destroy();
        viewerRef.current = null;
      }
    };
  }, []);

  // ── Camera move end → update bbox ────────────────────────────────────────
  const handleMoveEnd = useCallback(() => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed()) return;
    const bbox = getBboxFromCamera(viewer);
    if (bbox) setViewportBbox(bbox);
  }, [setViewportBbox]);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed()) return;
    viewer.camera.moveEnd.addEventListener(handleMoveEnd);
    return () => {
      if (!viewer.isDestroyed()) {
        viewer.camera.moveEnd.removeEventListener(handleMoveEnd);
      }
    };
  }, [handleMoveEnd]);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
      {viewerRef.current && vizMode === 'points' && (
        <PointLayer viewer={viewerRef.current} rows={rows} />
      )}
      {viewerRef.current && vizMode === 'hex' && (
        <BarHeatmap viewer={viewerRef.current} rows={rows} />
      )}
    </div>
  );
}
