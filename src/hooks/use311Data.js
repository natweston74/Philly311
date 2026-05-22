import { useQuery } from '@tanstack/react-query';
import { buildCartoUrl } from '../utils/cesiumHelpers';

/**
 * Fetches Philadelphia 311 data from the Carto SQL API.
 * Automatically refetches whenever the viewport bbox or filters change.
 */
export function use311Data(viewportBbox, filters, vizMode) {
  return useQuery({
    queryKey: ['311data', viewportBbox, filters, vizMode],
    queryFn: async () => {
      if (!viewportBbox) return { rows: [] };
      const url = buildCartoUrl(viewportBbox, filters, vizMode);
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Carto API error: ${res.status}`);
      const json = await res.json();
      // Filter out rows missing coordinates
      return {
        ...json,
        rows: (json.rows || []).filter(
          (r) => r.lat != null && r.lon != null
        ),
      };
    },
    staleTime: 30_000,       // cache for 30s before considering stale
    refetchOnWindowFocus: false,
    retry: 2,
  });
}
