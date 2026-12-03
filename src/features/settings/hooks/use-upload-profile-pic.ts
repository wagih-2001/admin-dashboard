import { useMutation, useQueryClient } from '@tanstack/react-query';

import { authApi } from '@/features/auth/services/auth-api';
import { useAuthStore } from '@/store/auth-store';

export function useUploadProfilePic() {
  const setUser = useAuthStore(state => state.setUser);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => authApi.uploadProfilePic(file),

    onSuccess: async updatedUser => {
      setUser(updatedUser);

      await queryClient.invalidateQueries({
        queryKey: ['profile']
      });
    }
  });
}
