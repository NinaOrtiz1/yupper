import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { PageLoader } from '@/components/ui/Feedback';
import { useAuth } from '@/context/AuthContext';
import { roleHome } from '@/lib/roles';
import type { Role } from '@/lib/types';

export function ProtectedRoute({ children }: { children?: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-mist dark:bg-ink-900">
        <PageLoader />
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/iniciar-sesion"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  return <>{children}</>;
}

export function RoleRoute({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/iniciar-sesion" replace />;
  if (!roles.includes(user.role)) return <Navigate to={roleHome(user)} replace />;
  if (user.role === 'DRIVER' && user.status !== 'ACTIVE') {
    return <Navigate to="/app/cuenta" replace />;
  }

  return <>{children}</>;
}
