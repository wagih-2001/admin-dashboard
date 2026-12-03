import { useEffect, useRef, type ReactNode } from 'react';

import { authApi } from '../services/auth-api';
import { useAuthStore } from '@/store/auth-store';

interface AuthInitializerProps {
  children: ReactNode;
}

export default function AuthInitializer({ children }: AuthInitializerProps) {
  const initialized = useRef(false);

  const accessToken = useAuthStore(state => state.accessToken);
  const logout = useAuthStore(state => state.logout);
  const setUser = useAuthStore(state => state.setUser);
  const setInitializing = useAuthStore(state => state.setInitializing);

  useEffect(() => {
    if (initialized.current) return;

    initialized.current = true;

    const initialize = async () => {
      if (!accessToken) {
        logout();
        setInitializing(false);
        return;
      }

      try {
        const user = await authApi.getProfile(accessToken);

        if (user.role !== 'ADMIN') {
          logout();
          return;
        }

        setUser(user);
      } catch {
        logout();
      } finally {
        setInitializing(false);
      }
    };

    initialize();
  }, [accessToken, logout, setUser, setInitializing]);

  return <>{children}</>;
}
