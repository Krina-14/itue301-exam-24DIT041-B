import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Top navigation bar using client-side <Link> transitions and role-aware links.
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
          <Link to="/book" className={linkClass('/book')}>
            Book
          </Link>
          <Link to="/my-parcels" className={linkClass('/my-parcels')}>
            My Parcels
          </Link>

          {/* Agent workspace link appears only for authenticated dispatch agents */}
          {role === 'agent' && (
            <Link to="/agent" className={linkClass('/agent')}>
              Agent
            </Link>
          )}

          {token ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span className="eyebrow" style={{ fontSize: '0.72rem' }}>
                {customer?.name || role}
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
          ) : (
            <Link to="/" className={linkClass('/')}>
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
