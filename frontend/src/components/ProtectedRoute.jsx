import { Navigate } from 'react-router-dom';
import { homeFor, useAuth } from '../context/AuthContext';

// Guards private routes: unauthenticated -> '/', mismatched role -> homeFor(role).
export default function ProtectedRoute({ children, allowedRoles }) {
  const { token, role } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to={homeFor(role)} replace />;
  }

  return children;
}
