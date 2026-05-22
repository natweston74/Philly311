import { use311Data } from '../hooks/use311Data';
import useStore from '../store/useStore';
import './StatusBar.css';

export default function StatusBar({ viewerRef }) {
  const { viewportBbox, filters, vizMode } = useStore();
  const { data, isLoading, isError, isFetching } = use311Data(viewportBbox, filters, vizMode);
  const rows = data?.rows || [];
  const count = rows.length;
  const totalCount = rows.length > 0 ? parseInt(rows[0].total_count, 10) : 0;

  const limit = vizMode === 'hex' ? 50000 : 2000;
  const isCapped = totalCount > limit;

  return (
    <>
      <div className="status-bar glass animate-fade-in" id="status-bar">
        {/* Live indicator */}
        <div className="status-indicator">
          {isFetching ? (
            <span className="status-dot fetching pulse" />
          ) : isError ? (
            <span className="status-dot error" />
          ) : (
            <span className="status-dot ok" />
          )}
          <span className="mono text-xs" style={{ color: 'var(--text-secondary)' }}>
            {isFetching ? 'FETCHING…' : isError ? 'API ERROR' : 'LIVE'}
          </span>
        </div>

        <div className="status-divider" />

        {/* Ticket count */}
        <div className="status-stat">
          <span className="status-value text-cyan mono">{count}</span>
          <span className="text-muted text-xs">VISUALIZED</span>
          {totalCount > count && (
            <>
              <span className="text-muted text-xs" style={{ margin: '0 4px' }}>/</span>
              <span className="status-value text-magenta mono">{totalCount}</span>
              <span className="text-muted text-xs">TOTAL IN VIEW</span>
            </>
          )}
        </div>

        <div className="status-divider" />

        {/* Viz mode */}
        <div className="status-stat">
          <span className="text-xs text-secondary mono">
            {vizMode === 'points' ? '◉ POINT MODE' : '📊 3D BARS'}
          </span>
        </div>
      </div>

      {isCapped && (
        <div className="limit-warning animate-fade-in">
          <span style={{ fontSize: '18px', marginTop: '-2px' }}>⚠️</span>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ color: 'var(--neon-amber)', fontWeight: 700, fontSize: '11px', letterSpacing: '0.06em' }}>
              DATA LIMIT REACHED
            </span>
            <span style={{ color: 'var(--text-primary)', fontSize: '12px', maxWidth: '320px', lineHeight: 1.4, marginTop: '4px' }}>
              Showing {limit.toLocaleString()} of {totalCount.toLocaleString()} total tickets in view. 
              Please reduce geographic area, timeframe{vizMode === 'points' ? ', or categories' : ''} to see all data.
            </span>
          </div>
        </div>
      )}
    </>
  );
}
