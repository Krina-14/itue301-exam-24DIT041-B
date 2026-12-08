import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  fetchAllParcels,
  fetchHubs,
  toggleHubRequest,
  updateParcelStatusRequest,
} from '../api/client';
import {
  FLOW,
  getNextStatus,
  STATUS_COLORS,
  STATUS_TEXT_COLORS,
} from '../utils/parcelFlow';
import StampBadge from '../components/StampBadge';

const FILTER_OPTIONS = ['All', ...FLOW, 'cancelled'];

// Staff Dispatch Desk for agents and admins: view all parcels, advance FLOW, toggle hubs.
export default function AgentPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [hubs, setHubs] = useState([]);
  const [hubsError, setHubsError] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionError, setActionError] = useState('');
  const [deliveredSlamKey, setDeliveredSlamKey] = useState(0);

  // Fetch all parcels and hubs on mount.
  useEffect(() => {
    let active = true;

    async function loadDeskData() {
      setLoading(true);
      setError('');

      try {
        const [parcelRes, hubRes] = await Promise.all([
          fetchAllParcels(token),
          fetchHubs(),
        ]);

        if (!active) return;
        setParcels(parcelRes.parcels || []);
        setHubs(hubRes.hubs || []);
      } catch (err) {
        if (!active) return;
        if (err.status === 401) {
          logout();
          navigate('/');
          return;
        }
        setError(err.message || 'Unable to load dispatch desk.');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadDeskData();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  // Derive summary counts directly during render from the fetched parcels array.
  const counts = {
    booked: parcels.filter((p) => p.status === 'booked').length,
    'in-transit': parcels.filter((p) => p.status === 'in-transit').length,
    'out-for-delivery': parcels.filter((p) => p.status === 'out-for-delivery').length,
    delivered: parcels.filter((p) => p.status === 'delivered').length,
    cancelled: parcels.filter((p) => p.status === 'cancelled').length,
  };

  // Client-side filter by status dropdown and search box (trackingId or destinationCity).
  const normalizedSearch = searchQuery.trim().toLowerCase();
  const visibleParcels = parcels.filter((p) => {
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    const matchesSearch =
      !normalizedSearch ||
      p.trackingId.toLowerCase().includes(normalizedSearch) ||
      p.destinationCity.toLowerCase().includes(normalizedSearch);
    return matchesStatus && matchesSearch;
  });

  // Advance parcel by one sequential step and replace it in state without re-fetching.
  async function handleAdvanceStatus(parcel) {
    const nextStatus = getNextStatus(parcel.status);
    if (!nextStatus) return;

    setActionError('');
    try {
      const data = await updateParcelStatusRequest(parcel._id, nextStatus, token);
      const updated = data.parcel;
      setParcels((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );

      if (updated.status === 'delivered') {
        setDeliveredSlamKey((prev) => prev + 1);
      }
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setActionError(err.message || 'Failed to update parcel status.');
    }
  }

  // Toggle hub operational status and update that single hub in state.
  async function handleToggleHub(hubId) {
    setHubsError('');
    try {
      const data = await toggleHubRequest(hubId, token);
      const updated = data.hub;
      setHubs((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setHubsError(err.message || 'Unable to update hub availability.');
    }
  }

  return (
    <main className="page-shell">
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
        }}
      >
        <div>
          <span className="eyebrow">Staff Operations • All Customer Shipments</span>
          <h1
            className="display-title"
            style={{ fontSize: 'clamp(2.1rem, 4.5vw, 3.4rem)', marginTop: '0.35rem' }}
          >
            Dispatch <em>Desk</em>
          </h1>
        </div>

        <StampBadge
          text={deliveredSlamKey > 0 ? 'DELIVERED!' : 'ACTIVE DESK'}
          color={deliveredSlamKey > 0 ? 'var(--forest)' : 'var(--ink)'}
          rotate={-3}
          slamKey={deliveredSlamKey}
        />
      </div>

      {/* Live status counts strip derived from fetched parcels */}
      <section className="counts-strip" aria-label="Parcel status counts">
        {[
          { key: 'booked', label: 'Booked' },
          { key: 'in-transit', label: 'In transit' },
          { key: 'out-for-delivery', label: 'Out for delivery' },
          { key: 'delivered', label: 'Delivered' },
          { key: 'cancelled', label: 'Cancelled' },
        ].map((item) => (
          <div key={item.key} className="count-chip">
            <div className="eyebrow" style={{ fontSize: '0.68rem' }}>
              {item.label}
            </div>
            <div
              className="mono"
              style={{ fontSize: '1.45rem', fontWeight: 500, marginTop: '0.2rem' }}
            >
              {counts[item.key]}
            </div>
          </div>
        ))}
      </section>

      {/* Client-side status filter & tracking/city search */}
      <section className="desk-toolbar" aria-label="Filter and search parcels">
        <div style={{ flex: '1 1 220px' }}>
          <label className="field-label" htmlFor="desk-search" style={{ display: 'block', marginBottom: '0.35rem' }}>
            Search Tracking ID or City
          </label>
          <input
            id="desk-search"
            type="search"
            className="field-input"
            placeholder="SP179... or Bengaluru"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div style={{ flex: '0 1 220px', minWidth: '180px' }}>
          <label className="field-label" htmlFor="desk-status-filter" style={{ display: 'block', marginBottom: '0.35rem' }}>
            Filter Status
          </label>
          <select
            id="desk-status-filter"
            className="field-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {FILTER_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </section>

      {actionError && (
        <div className="error-stamp" role="alert" style={{ maxWidth: '580px' }}>
          <strong>STATUS ERROR:</strong> {actionError}
        </div>
      )}

      {loading && (
        <div className="conveyor-loader" role="status">
          <p className="mono" style={{ margin: 0 }}>
            Loading dispatch manifest…
          </p>
        </div>
      )}

      {!loading && error && (
        <div className="error-stamp" role="alert" style={{ maxWidth: '580px' }}>
          {error}
        </div>
      )}

      {!loading && !error && visibleParcels.length === 0 && (
        <div className="dispatch-card" style={{ marginTop: '1.5rem' }}>
          <p className="mono" style={{ margin: 0 }}>
            No parcels match the current filter.
          </p>
        </div>
      )}

      {/* All-customers parcel cards with single forward-only action button */}
      {!loading && !error && visibleParcels.length > 0 && (
        <section className="parcels-grid" aria-label="All customer parcels">
          {visibleParcels.map((parcel, idx) => {
            const nextStatus = getNextStatus(parcel.status);
            const pillBg = STATUS_COLORS[parcel.status] || '#9A8F83';
            const pillText = STATUS_TEXT_COLORS[parcel.status] || '#2B1D14';

            return (
              <article
                key={parcel._id}
                className="parcel-tag"
                style={{ '--tag-tilt': idx % 2 === 0 ? '-0.8deg' : '0.8deg' }}
              >
                <span className="tape-strip" aria-hidden="true" />
                <span className="parcel-tag__hole" aria-hidden="true" />

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.5rem',
                    paddingRight: '1.25rem',
                  }}
                >
                  <span className="mono" style={{ fontSize: '0.84rem', fontWeight: 500 }}>
                    {parcel.trackingId}
                  </span>
                  {parcel.serviceType === 'express' && (
                    <span className="express-tag">EXPRESS</span>
                  )}
                </div>

                <div>
                  <h3
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '1.35rem',
                      margin: 0,
                    }}
                  >
                    {parcel.destinationCity}
                  </h3>
                  <div className="mono" style={{ fontSize: '0.76rem', marginTop: '0.25rem' }}>
                    Origin: {parcel.originHubId?.name || 'Hub'}
                  </div>
                  <div style={{ fontSize: '0.85rem', marginTop: '0.35rem' }}>
                    <strong>{parcel.customerId?.name || 'Customer'}</strong>
                    <div className="mono" style={{ fontSize: '0.74rem', opacity: 0.85 }}>
                      {parcel.customerId?.email || '—'}
                    </div>
                  </div>
                </div>

                <div
                  className="mono"
                  style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}
                >
                  <span>{parcel.weightKg} kg</span>
                  <span>{parcel.serviceType}</span>
                  <strong>₹{parcel.charge}</strong>
                </div>

                <div className="parcel-tag__perforation">
                  <span
                    className="status-pill"
                    style={{ backgroundColor: pillBg, color: pillText }}
                  >
                    {parcel.status}
                  </span>

                  {nextStatus && (
                    <button
                      type="button"
                      className="btn btn--forest"
                      style={{ padding: '0.42rem 0.72rem', fontSize: '0.72rem' }}
                      onClick={() => handleAdvanceStatus(parcel)}
                    >
                      Mark {nextStatus}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Hubs operational toggle section */}
      <section style={{ marginTop: '3.5rem', borderTop: '2px solid var(--ink)', paddingTop: '2rem' }}>
        <span className="eyebrow">Terminal Availability</span>
        <h2
          className="display-title"
          style={{ fontSize: 'clamp(1.65rem, 3.5vw, 2.3rem)', marginTop: '0.3rem' }}
        >
          Hubs
        </h2>

        {hubsError && (
          <div className="error-stamp" role="alert" style={{ maxWidth: '520px' }}>
            {hubsError}
          </div>
        )}

        <div className="hubs-grid">
          {hubs.map((hub) => (
            <article
              key={hub._id}
              className="dispatch-card dispatch-card--paper"
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.9rem',
                padding: '1.1rem 1.25rem',
              }}
            >
              <div>
                <h3 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: '1.2rem' }}>
                  {hub.name}
                </h3>
                <div className="mono" style={{ fontSize: '0.8rem', marginTop: '0.2rem' }}>
                  {hub.city} • {hub.pincode}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                <span
                  className="status-pill"
                  style={{
                    backgroundColor: hub.isOperational ? 'var(--forest)' : 'var(--stone)',
                    color: hub.isOperational ? 'var(--paper)' : 'var(--ink)',
                  }}
                >
                  {hub.isOperational ? 'Operational' : 'Closed'}
                </span>
                <button
                  type="button"
                  className="btn btn--paper"
                  style={{ padding: '0.42rem 0.75rem', fontSize: '0.74rem' }}
                  onClick={() => handleToggleHub(hub._id)}
                >
                  {hub.isOperational ? 'Set Closed' : 'Set Operational'}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
