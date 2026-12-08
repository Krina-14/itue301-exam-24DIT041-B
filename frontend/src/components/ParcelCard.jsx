// Status colour map matching The Dispatch Office design system palette.
const STATUS_COLORS = {
  booked: '#F2B632',
  'in-transit': '#E8833A',
  'out-for-delivery': '#6B3A5B',
  delivered: '#2F6B4F',
  cancelled: '#9A8F83',
};

// Ensures accessible text contrast on every status pill background.
const STATUS_TEXT_COLORS = {
  booked: '#2B1D14',
  'in-transit': '#2B1D14',
  'out-for-delivery': '#F4EBDD',
  delivered: '#F4EBDD',
  cancelled: '#2B1D14',
};

// Presentational luggage-tag parcel card; performs zero API calls.
export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
  originHub,
}) {
  const pillBg = STATUS_COLORS[status] || '#9A8F83';
  const pillText = STATUS_TEXT_COLORS[status] || '#2B1D14';

  return (
    <article className="parcel-tag" aria-label={`Parcel ${trackingId}`}>
      {/* Mustard tape strip & punched tag eyelet */}
      <span className="tape-strip" aria-hidden="true" />
      <span className="parcel-tag__hole" aria-hidden="true" />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', paddingRight: '1.25rem' }}>
        <span className="mono" style={{ fontSize: '0.88rem', fontWeight: 500 }}>
          {trackingId}
        </span>

        {/* Express stamp appears strictly for express serviceType */}
        {serviceType === 'express' && (
          <span className="express-tag">EXPRESS</span>
        )}
      </div>

      <div>
        <div className="eyebrow" style={{ fontSize: '0.68rem' }}>
          Destination
        </div>
        <h3
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.45rem',
            margin: '0.15rem 0 0',
            lineHeight: 1.15,
          }}
        >
          {destinationCity}
        </h3>
        {originHub?.name && (
          <div className="mono" style={{ fontSize: '0.76rem', opacity: 0.8, marginTop: '0.25rem' }}>
            From: {originHub.name}
          </div>
        )}
      </div>

      <div
        className="mono"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '0.84rem',
          gap: '0.5rem',
        }}
      >
        <span>Weight: {weightKg} kg</span>
        <span style={{ textTransform: 'capitalize' }}>Tier: {serviceType}</span>
      </div>

      <div className="parcel-tag__perforation">
        <div>
          <span
            className="status-pill"
            style={{ backgroundColor: pillBg, color: pillText }}
          >
            {status}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <strong className="mono" style={{ fontSize: '1.05rem' }}>
            ₹{charge}
          </strong>

          {/* Cancel button is rendered exclusively while parcel status is 'booked' */}
          {status === 'booked' && (
            <button
              type="button"
              className="btn btn--stamp"
              style={{ padding: '0.38rem 0.7rem', fontSize: '0.72rem' }}
              onClick={() => onCancel && onCancel(trackingId)}
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
