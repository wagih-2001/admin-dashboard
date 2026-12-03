import { useMutation, useQueryClient } from '@tanstack/react-query';

import axiosInstance from '@/services/axios';
import { BRANDS_QUERY_KEY } from './use-brands';

async function deleteBrand(id: string): Promise<void> {
  await axiosInstance.delete(`/brand/delete-brand/${id}`);
}

export function useDeleteBrand() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteBrand,

    onSuccess: async (_, deletedBrandId) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: BRANDS_QUERY_KEY
        }),

        queryClient.removeQueries({
          queryKey: [...BRANDS_QUERY_KEY, deletedBrandId]
        })
      ]);
    }
  });
}
