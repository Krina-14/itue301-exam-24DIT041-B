import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { gsap, useGSAP, prefersReducedMotion } from '../utils/gsapSetup';
import { useAuth } from '../context/AuthContext';
import { cancelParcelRequest, fetchMyParcels } from '../api/client';
import ParcelCard from '../components/ParcelCard';

const FILTER_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

// Customer parcel archive connected to GET /parcels/my and PATCH /parcels/:id/cancel.
export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const gridRef = useRef(null);

  // Three core fetch states required by Task 2 + client-side status filter dropdown.
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    let active = true;

    async function loadParcels() {
      setLoading(true);
      setError('');

      try {
        const data = await fetchMyParcels(token);
        if (active) {
          setParcels(data.parcels || []);
        }
      } catch (err) {
        if (!active) return;
        if (err.status === 401) {
          logout();
          navigate('/');
          return;
        }
        setError('Unable to load your parcels. Please try again.');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadParcels();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  // Filter already-fetched parcels at render time without extra API requests.
  const visibleParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((item) => item.status === statusFilter);

  // Stagger luggage tags when parcels finish loading.
  useGSAP(
    () => {
      if (loading || visibleParcels.length === 0 || prefersReducedMotion()) {
        return;
      }

      gsap.from('.parcel-tag', {
        y: 26,
        opacity: 0,
        rotation: (i) => (i % 2 === 0 ? -4 : 4),
        duration: 0.45,
        stagger: 0.07,
        ease: 'power2.out',
        clearProps: 'opacity,y',
      });
    },
    { dependencies: [loading, statusFilter, visibleParcels.length], scope: gridRef }
  );

  // Cancels a booked parcel and replaces only that entry in state from the API response.
  async function handleCancel(trackingId) {
    const target = parcels.find((item) => item.trackingId === trackingId);
    if (!target) return;

    try {
      const data = await cancelParcelRequest(target._id, token);
      const updated = data.parcel;
      setParcels((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.message || 'Unable to cancel parcel.');
    }
  }

  return (
    <main className="page-shell">
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          gap: '1.25rem',
        }}
      >
        <div>
          <span className="eyebrow">Sender Archive • Luggage Tags</span>
          <h1
            className="display-title"
            style={{ fontSize: 'clamp(2.1rem, 4.5vw, 3.4rem)', marginTop: '0.35rem' }}
          >
            Your dispatched <em>parcels</em>
          </h1>
        </div>

        {/* Client-side status filter dropdown */}
        <div style={{ minWidth: '210px' }}>
          <label className="field-label" htmlFor="status-filter" style={{ display: 'block', marginBottom: '0.35rem' }}>
            Filter by Status
          </label>
          <select
            id="status-filter"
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
      </div>

      {/* Animated parcel-on-conveyor loader */}
      {loading && (
        <div className="conveyor-loader" role="status" aria-live="polite">
          <div className="eyebrow" style={{ marginBottom: '0.75rem' }}>
            Sorting Conveyor • Fetching Ledger
          </div>
          <svg
            viewBox="0 0 260 80"
            width="260"
            height="80"
            aria-label="Parcel moving along conveyor belt"
          >
            {/* Moving kraft parcel */}
            <g className="conveyor-box">
              <rect
                x="14"
                y="12"
                width="54"
                height="40"
                fill="#C89B6A"
                stroke="#2B1D14"
                strokeWidth="2.5"
              />
              <line x1="14" y1="28" x2="68" y2="28" stroke="#F2B632" strokeWidth="5" />
              <line x1="41" y1="12" x2="41" y2="52" stroke="#2B1D14" strokeWidth="1.5" />
            </g>
            {/* Conveyor belt & rollers */}
            <line x1="10" y1="56" x2="250" y2="56" stroke="#2B1D14" strokeWidth="3" />
            <circle cx="30" cy="66" r="6" fill="#EADBC3" stroke="#2B1D14" strokeWidth="2.5" />
            <circle cx="80" cy="66" r="6" fill="#EADBC3" stroke="#2B1D14" strokeWidth="2.5" />
            <circle cx="130" cy="66" r="6" fill="#EADBC3" stroke="#2B1D14" strokeWidth="2.5" />
            <circle cx="180" cy="66" r="6" fill="#EADBC3" stroke="#2B1D14" strokeWidth="2.5" />
            <circle cx="230" cy="66" r="6" fill="#EADBC3" stroke="#2B1D14" strokeWidth="2.5" />
          </svg>
          <p className="mono" style={{ fontSize: '0.82rem', margin: '0.6rem 0 0' }}>
            Checking dispatch bags…
          </p>
        </div>
      )}

      {!loading && error && (
        <div className="error-stamp" role="alert" style={{ maxWidth: '520px', marginTop: '1.75rem' }}>
          {error}
        </div>
      )}

      {/* SVG-illustrated empty state when user has no parcels */}
      {!loading && !error && parcels.length === 0 && (
        <section className="empty-ledger" aria-label="Empty parcel archive">
          <svg
            viewBox="0 0 180 120"
            width="180"
            height="120"
            style={{ margin: '0 auto 1rem' }}
            role="img"
            aria-label="Empty dispatch tray illustration"
          >
            <rect
              x="25"
              y="68"
              width="130"
              height="34"
              fill="#EADBC3"
              stroke="#2B1D14"
              strokeWidth="3"
            />
            <path
              d="M 42 68 L 58 30 L 122 30 L 138 68"
              fill="none"
              stroke="#2B1D14"
              strokeWidth="2.5"
              strokeDasharray="6 5"
            />
            <circle cx="90" cy="48" r="14" fill="none" stroke="#E4472B" strokeWidth="2.5" />
            <line x1="83" y1="48" x2="97" y2="48" stroke="#E4472B" strokeWidth="2.5" />
          </svg>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.65rem', margin: '0 0 0.4rem' }}>
            No parcels yet
          </h2>
          <p style={{ margin: '0 0 1.25rem' }}>
            Your dispatch ledger is clear. Weigh your first package at the booking counter.
          </p>
          <Link to="/book" className="btn btn--stamp">
            Book a Parcel
          </Link>
        </section>
      )}

      {/* Filtered-empty state when parcels exist but none match the chosen dropdown status */}
      {!loading && !error && parcels.length > 0 && visibleParcels.length === 0 && (
        <div className="dispatch-card" style={{ marginTop: '1.75rem', maxWidth: '460px' }}>
          <p className="mono" style={{ margin: 0 }}>
            No parcels currently in "{statusFilter}" status.
          </p>
        </div>
      )}

      {/* Rendered ParcelCards */}
      {!loading && visibleParcels.length > 0 && (
        <section ref={gridRef} className="parcels-grid" aria-label="My parcels list">
          {visibleParcels.map((parcel, idx) => (
            <div
              key={parcel._id || parcel.trackingId}
              style={{ '--tag-tilt': idx % 2 === 0 ? '-1.2deg' : '1.1deg' }}
            >
              <ParcelCard
                trackingId={parcel.trackingId}
                destinationCity={parcel.destinationCity}
                weightKg={parcel.weightKg}
                serviceType={parcel.serviceType}
                status={parcel.status}
                charge={parcel.charge}
                originHub={parcel.originHubId}
                onCancel={handleCancel}
              />
            </div>
          ))}
        </section>
      )}
    </main>
  );
}
