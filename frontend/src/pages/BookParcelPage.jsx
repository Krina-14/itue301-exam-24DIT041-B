import { useState } from 'react';
import StampBadge from '../components/StampBadge';

// Sample operational hubs for Task 1 UI preview (replaced by GET /hubs in Task 2).
const SAMPLE_HUBS = [
  { _id: 'hub-amd', name: 'Ahmedabad Central Dispatch', city: 'Ahmedabad', pincode: '380001' },
  { _id: 'hub-bdq', name: 'Vadodara Express Hub', city: 'Vadodara', pincode: '390001' },
  { _id: 'hub-st', name: 'Surat Diamond City Hub', city: 'Surat', pincode: '395001' },
];

// Parcel booking desk with live derived tariff calculation during render.
export default function BookParcelPage() {
  const [originHubId, setOriginHubId] = useState(SAMPLE_HUBS[0]._id);
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [slamKey, setSlamKey] = useState(0);
  const [bookedMsg, setBookedMsg] = useState('');

  // Derive estimated charge directly during render (no extra state or useEffect).
  const parsedWeight = parseFloat(weightKg);
  const hasValidWeight = Number.isFinite(parsedWeight) && parsedWeight > 0;
  const estimate = hasValidWeight
    ? Math.round((50 + 20 * parsedWeight) * (serviceType === 'express' ? 1.5 : 1))
    : null;

  function handleSubmit(e) {
    e.preventDefault();
    const payload = {
      originHubId,
      destinationCity,
      weightKg: parsedWeight,
      serviceType,
      estimatedCharge: estimate,
    };
    // API wiring happens in Task 2; stub logs payload and triggers stamp slam feedback.
    console.log('[Task 1 stub] book parcel:', payload);
    setSlamKey((prev) => prev + 1);
    setBookedMsg(`Dispatch slip logged for ${destinationCity || 'destination'} (₹${estimate ?? 0}).`);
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
              required
            >
              {SAMPLE_HUBS.map((hub) => (
                <option key={hub._id} value={hub._id}>
                  {hub.name} — {hub.city} ({hub.pincode})
                </option>
              ))}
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

            <button type="submit" className="btn btn--stamp">
              Issue Waybill
            </button>
          </div>
        </form>

        {/* Side receipt slip preview */}
        <aside className="dispatch-card dispatch-card--paper" style={{ transform: 'rotate(1deg)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="eyebrow">Tariff Formula</span>
            <StampBadge
              text={slamKey > 0 ? 'BOOKED' : 'READY'}
              color={slamKey > 0 ? 'var(--forest)' : 'var(--ink)'}
              rotate={-4}
              slamKey={slamKey}
            />
          </div>
          <p style={{ marginTop: '1rem', fontSize: '0.96rem' }}>
            Base charge is <strong>₹50 + ₹20 × weight (kg)</strong>. Choosing{' '}
            <strong>Express</strong> applies a <strong>1.5×</strong> multiplier rounded to the
            nearest rupee (e.g., 2 kg express = <span className="mono">₹135</span>).
          </p>
          {bookedMsg && (
            <p className="mono" style={{ fontSize: '0.82rem', color: 'var(--forest)', marginTop: '1rem' }}>
              {bookedMsg}
            </p>
          )}
        </aside>
      </div>
    </main>
  );
}
