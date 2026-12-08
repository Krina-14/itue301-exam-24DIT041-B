import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchCustomers } from '../api/client';

// Admin-only lazy-loaded page displaying registered customers and staff accounts.
export default function CustomersPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadCustomers() {
      setLoading(true);
      setError('');

      try {
        const data = await fetchCustomers(token);
        if (active) {
          setCustomers(data.customers || []);
        }
      } catch (err) {
        if (!active) return;
        if (err.status === 401) {
          logout();
          navigate('/');
          return;
        }
        setError(err.message || 'Unable to load customer ledger.');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadCustomers();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  return (
    <main className="page-shell">
      <div>
        <span className="eyebrow">Admin Directory • Accounts</span>
        <h1
          className="display-title"
          style={{ fontSize: 'clamp(2.1rem, 4.5vw, 3.4rem)', marginTop: '0.35rem' }}
        >
          Registered <em>customers</em>
        </h1>
      </div>

      {loading && (
        <div className="conveyor-loader" role="status">
          <p className="mono" style={{ margin: 0 }}>
            Loading customer directory…
          </p>
        </div>
      )}

      {!loading && error && (
        <div className="error-stamp" role="alert" style={{ maxWidth: '520px' }}>
          {error}
        </div>
      )}

      {!loading && !error && (
        <div className="table-wrap">
          <table className="ledger-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c._id}>
                  <td>
                    <strong>{c.name}</strong>
                  </td>
                  <td className="mono">{c.email}</td>
                  <td className="mono">{c.phone || '—'}</td>
                  <td>
                    <span
                      className="status-pill"
                      style={{
                        backgroundColor:
                          c.role === 'admin'
                            ? 'var(--plum)'
                            : c.role === 'agent'
                              ? 'var(--forest)'
                              : 'var(--mustard)',
                        color:
                          c.role === 'customer' ? 'var(--ink)' : 'var(--paper)',
                      }}
                    >
                      {c.role}
                    </span>
                  </td>
                  <td className="mono">
                    {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
