import { useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { gsap, useGSAP, prefersReducedMotion } from '../utils/gsapSetup';
import { homeFor, useAuth } from '../context/AuthContext';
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
  const { token, role, login, logout } = useAuth();

  // UI helper tabs: 'customer' (login/register) or 'staff' (agent/admin login only).
  const [accountTab, setAccountTab] = useState('customer');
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
      if (token || prefersReducedMotion()) {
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
    { scope: pageRef, dependencies: [token] }
  );

  // Redirect already-authenticated users straight to their role's home desk.
  if (token) {
    return <Navigate to={homeFor(role)} replace />;
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function switchAccountTab(tab) {
    setAccountTab(tab);
    setError('');
    if (tab === 'staff') {
      setIsRegister(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (accountTab === 'customer' && isRegister) {
        await registerRequest({
          name: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password,
        });
      }

      const data = await loginRequest({
        email: form.email,
        password: form.password,
      });

      const serverRole = data.customer?.role;

      // Enforce tab/role consistency so staff and customer desks stay clear.
      if (accountTab === 'staff' && serverRole === 'customer') {
        logout();
        setError('This account is not a staff account');
        return;
      }
      if (accountTab === 'customer' && (serverRole === 'agent' || serverRole === 'admin')) {
        logout();
        setError('Please use the Staff tab');
        return;
      }

      setSlamKey((prev) => prev + 1);
      login(data);
      navigate(homeFor(serverRole));
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your details.');
    } finally {
      setLoading(false);
    }
  }

  const showRegisterFields = accountTab === 'customer' && isRegister;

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
        <section className="ticket-card" aria-label="Dispatch ticket authentication">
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
                {accountTab === 'staff'
                  ? 'Staff Counter Sign In'
                  : showRegisterFields
                    ? 'Open Counter Account'
                    : 'Sign Dispatch Slip'}
              </h2>
            </div>

            <StampBadge
              text={accountTab === 'staff' ? 'STAFF' : showRegisterFields ? 'NEW SENDER' : 'COUNTER'}
              color={accountTab === 'staff' ? 'var(--plum)' : 'var(--stamp)'}
              rotate={-6}
              slamKey={slamKey}
            />
          </div>

          {/* Segmented control: Sign in as CUSTOMER vs STAFF */}
          <div style={{ marginBottom: '0.95rem' }}>
            <div className="eyebrow" style={{ fontSize: '0.68rem', marginBottom: '0.4rem' }}>
              Sign in as
            </div>
            <div role="tablist" aria-label="Sign in as" style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                role="tab"
                aria-selected={accountTab === 'customer'}
                className={`btn ${accountTab === 'customer' ? 'btn--forest' : 'btn--paper'}`}
                style={{ flex: 1, padding: '0.5rem', fontSize: '0.75rem' }}
                onClick={() => switchAccountTab('customer')}
              >
                CUSTOMER
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={accountTab === 'staff'}
                className={`btn ${accountTab === 'staff' ? 'btn--forest' : 'btn--paper'}`}
                style={{ flex: 1, padding: '0.5rem', fontSize: '0.75rem' }}
                onClick={() => switchAccountTab('staff')}
              >
                STAFF
              </button>
            </div>
          </div>

          {/* Customer tab supports Login + Register; Staff tab is Login only */}
          {accountTab === 'customer' ? (
            <div style={{ display: 'flex', gap: '0.6rem', marginBottom: '1.1rem' }}>
              <button
                type="button"
                className={`btn ${!isRegister ? 'btn--stamp' : 'btn--paper'}`}
                style={{ flex: 1, padding: '0.5rem', fontSize: '0.76rem' }}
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
                style={{ flex: 1, padding: '0.5rem', fontSize: '0.76rem' }}
                onClick={() => {
                  setIsRegister(true);
                  setError('');
                }}
              >
                Register
              </button>
            </div>
          ) : (
            <p
              className="mono"
              style={{
                fontSize: '0.76rem',
                background: 'var(--paper)',
                border: '1px dashed var(--ink)',
                padding: '0.55rem 0.65rem',
                margin: '0 0 1rem',
              }}
            >
              Agent: agent@swiftparcel.com / Agent@123, Admin: admin@swiftparcel.com / Admin@123
            </p>
          )}

          <form onSubmit={handleSubmit}>
            {showRegisterFields && (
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
                placeholder={accountTab === 'staff' ? 'agent@swiftparcel.com' : 'sender@swiftparcel.com'}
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
                : showRegisterFields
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
