import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { gsap, useGSAP, prefersReducedMotion } from '../utils/gsapSetup';
import { useAuth } from '../context/AuthContext';
import { loginRequest, registerRequest } from '../api/client';
import StampBadge from '../components/StampBadge';
import RouteJourney from '../components/RouteJourney';

const DISPATCH_NOTES = [
  {
    ref: 'NOTE A-12',
    title: 'Flat-Rate Brass Scale Tariff',
    body: 'Every parcel starts at ₹50 plus ₹20/kg. Express priority multiplies by 1.5× and rounds to the rupee.',
    tilt: '-1.5deg',
  },
  {
    ref: 'NOTE B-04',
    title: 'Single-Direction Ledger',
    body: 'Parcels advance strictly from booked → in-transit → out-for-delivery → delivered. No skipped steps.',
    tilt: '1.2deg',
  },
  {
    ref: 'NOTE C-19',
    title: 'Hub-Verified Origins',
    body: 'Non-operational terminals are locked at the counter so shipments never stall at closed sorting desks.',
    tilt: '-0.8deg',
  },
];

// Landing & authentication page featuring the stamped ticket form and GSAP ScrollTrigger story.
export default function LoginPage() {
  const pageRef = useRef(null);
  const navigate = useNavigate();
  const { login } = useAuth();

  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [slamKey, setSlamKey] = useState(0);

  // Run headline mask reveal on load and stagger feature notes on scroll.
  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        return;
      }

      gsap.from('.hero-line-inner', {
        yPercent: 110,
        duration: 0.75,
        stagger: 0.12,
        ease: 'power3.out',
      });

      gsap.from('.ticket-card', {
        y: 28,
        opacity: 0,
        rotation: 4,
        duration: 0.7,
        delay: 0.2,
        ease: 'power2.out',
        clearProps: 'opacity,y',
      });

      gsap.from('.note-card', {
        y: 36,
        opacity: 0,
        rotation: (i) => (i % 2 === 0 ? -4 : 4),
        duration: 0.65,
        stagger: 0.14,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.notes-grid',
          start: 'top 82%',
          once: true,
        },
      });
    },
    { scope: pageRef }
  );

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isRegister) {
        await registerRequest({
          name: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password,
        });
      }

      // Authenticate and persist { token, customer, role } in AuthContext.
      const data = await loginRequest({
        email: form.email,
        password: form.password,
      });

      setSlamKey((prev) => prev + 1);
      login(data);
      navigate('/my-parcels');
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your details.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main ref={pageRef} className="page-shell">
      <section className="hero-grid" aria-label="Dispatch counter">
        {/* Oversized editorial headline with line masks */}
        <div>
          <span className="eyebrow">Est. 2026 • Registered Parcel Post</span>
          <h1 className="display-title hero-headline" style={{ marginTop: '0.6rem' }}>
            <span className="line-mask">
              <span className="line-inner hero-line-inner">Hand-stamped</span>
            </span>
            <span className="line-mask">
              <span className="line-inner hero-line-inner">
                <em>courier</em> dispatch
              </span>
            </span>
            <span className="line-mask">
              <span className="line-inner hero-line-inner">across hubs.</span>
            </span>
          </h1>

          <p style={{ maxWidth: '46ch', fontSize: '1.12rem', marginTop: '1.4rem' }}>
            Book standard or express parcels from verified city hubs, check live rupee tariffs
            before sealing the box, and follow every postmark until doorstep delivery.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.9rem', marginTop: '1.5rem' }}>
            <StampBadge text="EXPRESS 1.5×" color="var(--stamp)" rotate={-4} />
            <StampBadge text="INSURED POST" color="var(--forest)" rotate={2} />
          </div>
        </div>

        {/* Stamped ticket login/register card */}
        <section className="ticket-card" aria-label="Customer dispatch ticket">
          <span className="tape-strip" aria-hidden="true" />

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.75rem',
              marginBottom: '1rem',
            }}
          >
            <div>
              <div className="eyebrow" style={{ fontSize: '0.7rem' }}>
                Ticket No. SP-041
              </div>
              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.65rem',
                  margin: '0.15rem 0 0',
                }}
              >
                {isRegister ? 'Open Counter Account' : 'Sign Dispatch Slip'}
              </h2>
            </div>

            <StampBadge
              text={isRegister ? 'NEW SENDER' : 'COUNTER'}
              color="var(--stamp)"
              rotate={-6}
              slamKey={slamKey}
            />
          </div>

          {/* Toggle between Login and Register modes */}
          <div style={{ display: 'flex', gap: '0.6rem', marginBottom: '1.2rem' }}>
            <button
              type="button"
              className={`btn ${!isRegister ? 'btn--stamp' : 'btn--paper'}`}
              style={{ flex: 1, padding: '0.55rem', fontSize: '0.78rem' }}
              onClick={() => {
                setIsRegister(false);
                setError('');
              }}
            >
              Login
            </button>
            <button
              type="button"
              className={`btn ${isRegister ? 'btn--stamp' : 'btn--paper'}`}
              style={{ flex: 1, padding: '0.55rem', fontSize: '0.78rem' }}
              onClick={() => {
                setIsRegister(true);
                setError('');
              }}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {isRegister && (
              <>
                <div className="field-group">
                  <label className="field-label" htmlFor="auth-name">
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    name="name"
                    type="text"
                    className="field-input"
                    placeholder="Aarav Patel"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="field-group">
                  <label className="field-label" htmlFor="auth-phone">
                    Phone Number
                  </label>
                  <input
                    id="auth-phone"
                    name="phone"
                    type="tel"
                    className="field-input"
                    placeholder="9876543210"
                    value={form.phone}
                    onChange={handleChange}
                    required
                  />
                </div>
              </>
            )}

            <div className="field-group">
              <label className="field-label" htmlFor="auth-email">
                Email Address
              </label>
              <input
                id="auth-email"
                name="email"
                type="email"
                className="field-input"
                placeholder="sender@swiftparcel.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="auth-password">
                Password
              </label>
              <input
                id="auth-password"
                name="password"
                type="password"
                className="field-input"
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>

            <button
              type="submit"
              className="btn"
              style={{ width: '100%', marginTop: '0.4rem' }}
              disabled={loading}
            >
              {loading
                ? 'Stamping…'
                : isRegister
                  ? 'Stamp & Register'
                  : 'Stamp & Sign In'}
            </button>
          </form>

          {error && (
            <div className="error-stamp" role="alert">
              <strong>COUNTER REJECTION:</strong> {error}
            </div>
          )}
        </section>
      </section>

      {/* Scroll-driven SVG route & pinned 4-stage journey strip */}
      <RouteJourney />

      {/* Hand-annotated dispatch notes */}
      <section aria-label="Dispatch desk notes" style={{ marginTop: '4rem' }}>
        <span className="eyebrow">Counter Manual Excerpts</span>
        <div className="notes-grid">
          {DISPATCH_NOTES.map((note) => (
            <article
              key={note.ref}
              className="note-card"
              style={{ transform: `rotate(${note.tilt})` }}
            >
              <span className="tape-strip" aria-hidden="true" />
              <div className="mono" style={{ fontSize: '0.75rem', color: 'var(--stamp)' }}>
                {note.ref}
              </div>
              <h3
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.3rem',
                  margin: '0.35rem 0 0.5rem',
                }}
              >
                {note.title}
              </h3>
              <p style={{ margin: 0, fontSize: '0.95rem' }}>{note.body}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
