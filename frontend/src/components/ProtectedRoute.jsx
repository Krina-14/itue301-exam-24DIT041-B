import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Blocks unauthenticated access (redirect '/') and optional role mismatches (redirect '/my-parcels').
export default function ProtectedRoute({ children, requiredRole }) {
  const { token, role } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/my-parcels" replace />;
  }

  return children;
}
