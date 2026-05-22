import { useEffect, useRef } from 'react';
import * as Cesium from 'cesium';
import useStore from '../store/useStore';
import { serviceNameToCesiumColor } from '../utils/cesiumHelpers';

export default function PointLayer({ viewer, rows }) {
  const collectionRef = useRef(null);
  const { setSelectedTicket } = useStore();
  const handlerRef = useRef(null);

  useEffect(() => {
    if (!viewer || viewer.isDestroyed()) return;

    // Remove previous collection
    if (collectionRef.current) {
      viewer.scene.primitives.remove(collectionRef.current);
    }

    const collection = new Cesium.PointPrimitiveCollection();
    collectionRef.current = collection;

    rows.forEach((row) => {
      const color = serviceNameToCesiumColor(row.service_name, 0.92);
      collection.add({
        position: Cesium.Cartesian3.fromDegrees(row.lon, row.lat, 2),
        color,
        pixelSize: 9,
        outlineColor: color.withAlpha(0.3),
        outlineWidth: 4,
        scaleByDistance: new Cesium.NearFarScalar(100, 1.4, 3000, 0.5),
        id: row,
      });
    });

    viewer.scene.primitives.add(collection);
    viewer.scene.requestRender();

    return () => {
      if (!viewer.isDestroyed() && collectionRef.current) {
        viewer.scene.primitives.remove(collectionRef.current);
        collectionRef.current = null;
      }
    };
  }, [viewer, rows]);

  // ── Click handler ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!viewer || viewer.isDestroyed()) return;

    if (handlerRef.current) handlerRef.current.destroy();

    const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
    handlerRef.current = handler;

    handler.setInputAction((movement) => {
      const picked = viewer.scene.pick(movement.position);
      if (Cesium.defined(picked) && picked.primitive instanceof Cesium.PointPrimitive) {
        setSelectedTicket(picked.id);
      }
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

    return () => {
      if (handlerRef.current && !handlerRef.current.isDestroyed()) {
        handlerRef.current.destroy();
        handlerRef.current = null;
      }
    };
  }, [viewer, setSelectedTicket]);

  return null;
}
