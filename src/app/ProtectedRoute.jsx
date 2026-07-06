import { Navigate } from 'react-router-dom';
import { useAuth } from './providers/AuthProvider';

export default function ProtectedRoute({ children }) {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-graphite text-muted text-sm">
        Verificando sesión…
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
