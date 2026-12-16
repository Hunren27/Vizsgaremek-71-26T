import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useAuth } from '../../context/AuthContext';
import { PATHS } from '../../router/paths';

interface ProtectedRouteProps {
  children: ReactNode;
  requireAdmin?: boolean;
}

export function ProtectedRoute({ children, requireAdmin = false }: ProtectedRouteProps) {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <p role="status">Betöltés…</p>;

  if (!isAuthenticated) {
    return <Navigate to={PATHS.login} state={{ checkout: location.pathname === PATHS.checkout }} replace />;
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to={PATHS.home} replace />;
  }

  return <>{children}</>;
}
