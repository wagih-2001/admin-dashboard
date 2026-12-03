import { useMutation, useQueryClient } from '@tanstack/react-query';
import { brandApi } from '../services/brand-api';
import { BRANDS_QUERY_KEY } from './use-brands';

export function useCreateBrand() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: brandApi.create,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: BRANDS_QUERY_KEY
      });
    }
  });
}
