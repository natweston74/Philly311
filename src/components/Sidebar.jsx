import useStore from '../store/useStore';
import { ALL_CATEGORIES, serviceNameToHex } from '../utils/cesiumHelpers';
import './Sidebar.css';

export default function Sidebar() {
  const {
    sidebarOpen, setSidebarOpen,
    vizMode, setVizMode,
    filters, setFilters,
    viewportBbox,
  } = useStore();

  return (
    <>
      {/* Toggle tab */}
      <button
        className="sidebar-tab"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        title={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
        id="sidebar-toggle-btn"
      >
        <span className="sidebar-tab-icon">{sidebarOpen ? '◀' : '▶'}</span>
      </button>

      <aside className={`sidebar glass animate-slide-left ${sidebarOpen ? 'open' : 'closed'}`}>
        {/* ── Header ── */}
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <span className="sidebar-logo-dot pulse" />
            <span className="text-cyan" style={{ fontWeight: 700, fontSize: 15 }}>PHILLY 311</span>
            <span style={{ color: 'var(--text-muted)', fontSize: 11, marginLeft: 4 }}>COMMAND</span>
          </div>
          <div className="sidebar-subtitle text-secondary text-xs mono">
            NEON PULSE · LIVE DATA
          </div>
        </div>

        <div className="divider" />

        {/* ── Viz Mode Toggle ── */}
        <div className="sidebar-section">
          <label className="section-label">VISUALIZATION</label>
          <div className="viz-toggle">
            <button
              className={vizMode === 'points' ? 'active' : ''}
              onClick={() => setVizMode('points')}
              id="viz-mode-points"
            >
              ◉ POINTS
            </button>
            <button
              className={vizMode === 'hex' ? 'active' : ''}
              onClick={() => setVizMode('hex')}
              id="viz-mode-hex"
            >
              📊 3D BARS
            </button>
          </div>
        </div>

        <div className="divider" />

        {/* ── Live Stats ── */}
        <div className="sidebar-section">
          <label className="section-label">VIEWPORT BOUNDS</label>
          {viewportBbox ? (
            <div className="bbox-grid mono text-xs text-secondary">
              <span>N {viewportBbox.north.toFixed(4)}°</span>
              <span>S {viewportBbox.south.toFixed(4)}°</span>
              <span>E {viewportBbox.east.toFixed(4)}°</span>
              <span>W {viewportBbox.west.toFixed(4)}°</span>
            </div>
          ) : (
            <span className="text-muted text-xs">Awaiting camera…</span>
          )}
        </div>

        <div className="divider" />

        {/* ── Category Legend ── */}
        <div className="sidebar-section" style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <label className="section-label">CATEGORY LEGEND</label>
          <div className="legend-list">
            {ALL_CATEGORIES.map((cat) => (
              <div key={cat} className="legend-item">
                <span
                  className="legend-dot"
                  style={{
                    background: serviceNameToHex(cat),
                    boxShadow: `0 0 6px ${serviceNameToHex(cat)}`,
                  }}
                />
                <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{cat}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Footer ── */}
        <div className="divider" />
        <div className="sidebar-footer text-xs text-muted mono">
          Data · Philadelphia 311 · Carto API
        </div>
      </aside>
    </>
  );
}
