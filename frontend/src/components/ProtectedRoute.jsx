import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Blocks unauthenticated access to private routes and redirects back to the dispatch login page.
export default function ProtectedRoute({ children }) {
  const { token } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }

  return children;
}
