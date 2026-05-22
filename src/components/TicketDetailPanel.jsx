import useStore from '../store/useStore';
import { serviceNameToHex } from '../utils/cesiumHelpers';
import './TicketDetailPanel.css';

export default function TicketDetailPanel() {
  const { selectedTicket, setSelectedTicket } = useStore();

  if (!selectedTicket) return null;

  const {
    service_request_id,
    service_name,
    status,
    requested_datetime,
    agency_responsible,
    lat,
    lon,
    media_url,
  } = selectedTicket;

  const isOpen = status?.toLowerCase() === 'open';
  const color = serviceNameToHex(service_name);
  const formattedDate = requested_datetime
    ? new Date(requested_datetime).toLocaleString('en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : '—';

  // Clean up media_url if wrapped in markdown link syntax
  let cleanMediaUrl = media_url;
  if (cleanMediaUrl) {
    const match = cleanMediaUrl.match(/\((.+?)\)/);
    if (match) cleanMediaUrl = match[1];
  }

  return (
    <div className="ticket-panel glass animate-slide-right" id="ticket-detail-panel">
      {/* Header */}
      <div className="ticket-panel-header" style={{ borderLeftColor: color }}>
        <div className="ticket-panel-title-row">
          <span
            className="ticket-service-name"
            style={{ color }}
          >
            {service_name || 'Unknown Service'}
          </span>
          <button
            className="btn-icon"
            onClick={() => setSelectedTicket(null)}
            id="ticket-panel-close"
            title="Close"
          >
            ✕
          </button>
        </div>
        <div className="ticket-id mono text-xs text-muted">
          #{service_request_id}
        </div>
      </div>

      {/* Status badge */}
      <div style={{ padding: '8px 16px' }}>
        <span className={`badge ${isOpen ? 'badge-open' : 'badge-closed'}`}>
          <span style={{ fontSize: 8 }}>{isOpen ? '●' : '○'}</span>
          {status || 'Unknown'}
        </span>
      </div>

      <div className="divider" style={{ margin: '4px 16px' }} />

      {/* Details */}
      <div className="ticket-fields">
        <TicketField label="AGENCY" value={agency_responsible || '—'} />
        <TicketField label="REPORTED" value={formattedDate} />
        <TicketField
          label="COORDINATES"
          value={`${lat?.toFixed(5)}°, ${lon?.toFixed(5)}°`}
          mono
        />
      </div>

      {/* Media */}
      {cleanMediaUrl && (
        <>
          <div className="divider" style={{ margin: '4px 16px' }} />
          <div className="ticket-media">
            <label className="filter-label" style={{ padding: '0 16px', display: 'block', marginBottom: 8 }}>
              PHOTO EVIDENCE
            </label>
            <img
              src={cleanMediaUrl}
              alt="311 ticket media"
              className="ticket-photo"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
          </div>
        </>
      )}

      {/* Map link */}
      <div style={{ padding: '12px 16px 16px' }}>
        <a
          href={`https://www.google.com/maps?q=${lat},${lon}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-ghost"
          style={{ width: '100%', justifyContent: 'center', textDecoration: 'none' }}
          id="ticket-map-link"
        >
          ⊕ Open in Google Maps
        </a>
      </div>
    </div>
  );
}

function TicketField({ label, value, mono }) {
  return (
    <div className="ticket-field">
      <span className="filter-label">{label}</span>
      <span className={`ticket-field-value ${mono ? 'mono' : ''}`}>{value}</span>
    </div>
  );
}
