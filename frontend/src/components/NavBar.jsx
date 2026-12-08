import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Top navigation bar tailored by role: logged-out, customer, agent, or admin.
export default function NavBar() {
  const { token, role, customer, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  function linkClass(path) {
    return location.pathname === path ? 'nav-link nav-link--active' : 'nav-link';
  }

  return (
    <header className="navbar">
      <div className="navbar__inner">
        <Link to="/" className="brand-mark" aria-label="SwiftParcel home">
          <span className="brand-postmark" aria-hidden="true">
            SP
          </span>
          <span>SwiftParcel</span>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          {!token && (
            <Link to="/" className={linkClass('/')}>
              Login
            </Link>
          )}

          {/* Customer-only links */}
          {token && role === 'customer' && (
            <>
              <Link to="/book" className={linkClass('/book')}>
                Book
              </Link>
              <Link to="/my-parcels" className={linkClass('/my-parcels')}>
                My Parcels
              </Link>
            </>
          )}

          {/* Staff links (agent and admin) */}
          {token && (role === 'agent' || role === 'admin') && (
            <Link to="/agent" className={linkClass('/agent')}>
              Agent Desk
            </Link>
          )}

          {/* Admin-only directory link */}
          {token && role === 'admin' && (
            <Link to="/customers" className={linkClass('/customers')}>
              Customers
            </Link>
          )}

          {token && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
              <span className="eyebrow" style={{ fontSize: '0.72rem' }}>
                {customer?.name || 'User'}
              </span>
              <span
                className="stamp-badge"
                style={{
                  fontSize: '0.64rem',
                  padding: '0.18rem 0.45rem',
                  color: role === 'admin' ? 'var(--plum)' : role === 'agent' ? 'var(--forest)' : 'var(--ink)',
                }}
              >
                {String(role || 'customer').toUpperCase()}
              </span>
              <button
                type="button"
                className="btn btn--paper"
                style={{ padding: '0.45rem 0.85rem', fontSize: '0.76rem' }}
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
