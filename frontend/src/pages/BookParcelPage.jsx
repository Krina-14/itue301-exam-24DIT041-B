import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { gsap, useGSAP, prefersReducedMotion } from '../utils/gsapSetup';
import { useAuth } from '../context/AuthContext';
import { bookParcel, fetchHubs } from '../api/client';
import StampBadge from '../components/StampBadge';

// Parcel booking desk wired to GET /hubs and POST /parcels with live derived tariff calculation.
export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const confirmStampRef = useRef(null);

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedParcel, setBookedParcel] = useState(null);
  const [slamKey, setSlamKey] = useState(0);

  // Fetch dispatch hubs from backend on mount; pre-select the first operational hub.
  useEffect(() => {
    let active = true;

    async function loadHubs() {
      try {
        const data = await fetchHubs();
        if (!active) return;
        const list = data.hubs || [];
        setHubs(list);
        const firstOperational = list.find((h) => h.isOperational);
        if (firstOperational) {
          setOriginHubId(firstOperational._id);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load dispatch hubs.');
        }
      } finally {
        if (active) {
          setHubsLoading(false);
        }
      }
    }

    loadHubs();
    return () => {
      active = false;
    };
  }, []);

  // Stamp-slam GSAP animation on the big confirmation rubber stamp when a parcel is booked.
  useGSAP(
    () => {
      if (!bookedParcel || prefersReducedMotion() || !confirmStampRef.current) {
        return;
      }

      gsap
        .timeline()
        .fromTo(
          confirmStampRef.current,
          { scale: 2, opacity: 0, rotation: -10 },
          { scale: 1, opacity: 1, rotation: -1.5, duration: 0.35, ease: 'power3.in' }
        )
        .to(confirmStampRef.current, {
          x: 4,
          duration: 0.04,
          yoyo: true,
          repeat: 3,
          clearProps: 'x',
        });
    },
    { dependencies: [slamKey], scope: confirmStampRef }
  );

  // Derive estimated charge directly during render (no extra state or useEffect).
  const parsedWeight = parseFloat(weightKg);
  const hasValidWeight = Number.isFinite(parsedWeight) && parsedWeight > 0;
  const estimate = hasValidWeight
    ? Math.round((50 + 20 * parsedWeight) * (serviceType === 'express' ? 1.5 : 1))
    : null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      // Never send charge; server calculates charge and generates trackingId.
      const data = await bookParcel(
        {
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        },
        token
      );

      setBookedParcel(data.parcel);
      setSlamKey((prev) => prev + 1);
      setDestinationCity('');
      setWeightKg('');
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.message || 'Unable to book parcel.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page-shell">
      <div style={{ marginBottom: '2rem' }}>
        <span className="eyebrow">Counter Form 02 • New Waybill</span>
        <h1
          className="display-title"
          style={{ fontSize: 'clamp(2.1rem, 4.5vw, 3.4rem)', marginTop: '0.35rem' }}
        >
          Weigh &amp; <em>dispatch</em> a parcel
        </h1>
      </div>

      <div className="hero-grid" style={{ paddingTop: 0 }}>
        <form className="dispatch-card" onSubmit={handleSubmit}>
          <span className="tape-strip" aria-hidden="true" />

          <div className="field-group">
            <label className="field-label" htmlFor="origin-hub">
              Origin Dispatch Hub
            </label>
            <select
              id="origin-hub"
              className="field-select"
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              disabled={hubsLoading}
              required
            >
              {hubsLoading ? (
                <option value="">Loading dispatch hubs…</option>
              ) : (
                hubs.map((hub) => (
                  <option
                    key={hub._id}
                    value={hub._id}
                    disabled={!hub.isOperational}
                  >
                    {hub.name} — {hub.city} ({hub.pincode})
                    {!hub.isOperational ? ' [Non-operational]' : ''}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="destination-city">
              Destination City
            </label>
            <input
              id="destination-city"
              type="text"
              className="field-input"
              placeholder="e.g., Bengaluru"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="weight-kg">
              Parcel Weight (kg, 0.1 – 30)
            </label>
            <input
              id="weight-kg"
              type="number"
              step="0.1"
              min="0.1"
              max="30"
              className="field-input"
              placeholder="2.0"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              required
            />
          </div>

          <div className="field-group">
            <span className="field-label">Service Tier</span>
            <div className="service-options">
              <label
                className={`service-radio ${
                  serviceType === 'standard' ? 'service-radio--active' : ''
                }`}
              >
                <input
                  type="radio"
                  name="serviceType"
                  value="standard"
                  checked={serviceType === 'standard'}
                  onChange={(e) => setServiceType(e.target.value)}
                />
                <div className="mono" style={{ fontWeight: 500, fontSize: '0.88rem' }}>
                  STANDARD POST
                </div>
                <div style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>
                  ₹50 + ₹20/kg
                </div>
              </label>

              <label
                className={`service-radio ${
                  serviceType === 'express' ? 'service-radio--active' : ''
                }`}
              >
                <input
                  type="radio"
                  name="serviceType"
                  value="express"
                  checked={serviceType === 'express'}
                  onChange={(e) => setServiceType(e.target.value)}
                />
                <div className="mono" style={{ fontWeight: 500, fontSize: '0.88rem' }}>
                  EXPRESS AIRMAIL
                </div>
                <div style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>
                  1.5× priority tariff
                </div>
              </label>
            </div>
          </div>

          <hr className="perforated-divider" />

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
              <div className="eyebrow" style={{ fontSize: '0.7rem' }}>
                Live Tariff Counter
              </div>
              <div
                className="mono"
                style={{ fontSize: '1.45rem', fontWeight: 500, marginTop: '0.2rem' }}
              >
                Estimated charge: {estimate !== null ? `₹${estimate}` : '₹—'}
              </div>
            </div>

            <button
              type="submit"
              className="btn btn--stamp"
              disabled={submitting || hubsLoading || !originHubId}
            >
              {submitting ? 'Dispatching…' : 'Issue Waybill'}
            </button>
          </div>

          {error && (
            <div className="error-stamp" role="alert">
              <strong>DISPATCH ERROR:</strong> {error}
            </div>
          )}
        </form>

        {/* Side receipt & big rubber-stamp booking confirmation */}
        <aside className="dispatch-card dispatch-card--paper" style={{ transform: 'rotate(1deg)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="eyebrow">Tariff Formula</span>
            <StampBadge
              text={bookedParcel ? 'BOOKED' : 'READY'}
              color={bookedParcel ? 'var(--forest)' : 'var(--ink)'}
              rotate={-4}
              slamKey={slamKey}
            />
          </div>
          <p style={{ marginTop: '1rem', fontSize: '0.96rem' }}>
            Base charge is <strong>₹50 + ₹20 × weight (kg)</strong>. Choosing{' '}
            <strong>Express</strong> applies a <strong>1.5×</strong> multiplier rounded to the
            nearest rupee (e.g., 2 kg express = <span className="mono">₹135</span>).
          </p>

          {bookedParcel && (
            <div ref={confirmStampRef} className="booking-confirm-stamp" role="status">
              <div className="eyebrow" style={{ color: 'var(--forest)', fontSize: '0.7rem' }}>
                Official Tracking Receipt
              </div>
              <div
                className="mono"
                style={{
                  fontSize: '1.35rem',
                  fontWeight: 500,
                  marginTop: '0.3rem',
                  color: 'var(--ink)',
                  wordBreak: 'break-all',
                }}
              >
                {bookedParcel.trackingId}
              </div>
              <div className="mono" style={{ fontSize: '0.84rem', marginTop: '0.45rem' }}>
                Dest: {bookedParcel.destinationCity} • ₹{bookedParcel.charge} (
                {bookedParcel.serviceType})
              </div>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
