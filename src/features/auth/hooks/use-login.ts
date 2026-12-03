import { useMutation } from '@tanstack/react-query';

import { authApi } from '../services/auth-api';
import { useAuthStore } from '@/store/auth-store';

export function useLogin() {
  const login = useAuthStore(state => state.login);

  return useMutation({
    mutationFn: async (credentials: { email: string; password: string }) => {
      // 1. Login request
      const tokens = await authApi.login(credentials);

      // 2. Fetch authenticated user
      const user = await authApi.getProfile(tokens.accessToken);

      // 3. Only admins can access this dashboard
      if (user.role !== 'ADMIN') {
        throw new Error("You don't have permission to access the dashboard");
      }

      return {
        user,
        ...tokens
      };
    },

    onSuccess: ({ user, accessToken, refreshToken }) => {
      login(user, accessToken, refreshToken);
    }
  });
}
