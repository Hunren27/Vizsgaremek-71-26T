import type { ReactNode } from 'react';
import { Navigate } from 'react-router';
import { useAuth } from '../../context/AuthContext';
import { PATHS } from '../../router/paths';

interface ProtectedRouteProps {
  children: ReactNode;
  requireAdmin?: boolean;
}

export function ProtectedRoute({ children, requireAdmin = false }: ProtectedRouteProps) {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();

  if (isLoading) return <p role="status">Betöltés…</p>;

  if (!isAuthenticated) {
    return <Navigate to={PATHS.login} replace />;
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to={PATHS.home} replace />;
  }

  return <>{children}</>;
}
