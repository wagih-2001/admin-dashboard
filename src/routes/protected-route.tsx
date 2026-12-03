import { Navigate, Outlet } from 'react-router';
import { Loader2 } from 'lucide-react';

import { useAuthStore } from '@/store/auth-store';

export default function ProtectedRoute() {
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const isInitializing = useAuthStore(state => state.isInitializing);
  const user = useAuthStore(state => state.user);

  if (isInitializing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F9FB]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="size-8 animate-spin text-[#C49A5A]" />
          <p className="text-sm text-slate-500">Verifying your session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user || user.role !== 'ADMIN') {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
