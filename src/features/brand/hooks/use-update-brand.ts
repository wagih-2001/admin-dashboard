import { useMutation, useQueryClient } from '@tanstack/react-query';
import { brandApi } from '../services/brand-api';
import { BRANDS_QUERY_KEY } from './use-brands';

export function useUpdateBrand() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data
    }: {
      id: string;
      data: Parameters<typeof brandApi.update>[1];
    }) => brandApi.update(id, data),

    onSuccess: async (_, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: BRANDS_QUERY_KEY
        }),

        queryClient.invalidateQueries({
          queryKey: [...BRANDS_QUERY_KEY, variables.id]
        })
      ]);
    }
  });
}
