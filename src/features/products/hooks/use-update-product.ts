import { useMutation, useQueryClient } from '@tanstack/react-query';
import { productApi } from '../services/product-api';
import { PRODUCTS_QUERY_KEY } from './use-products';

export function useUpdateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data
    }: {
      id: string;
      data: Parameters<typeof productApi.update>[1];
    }) => productApi.update(id, data),

    onSuccess: async (_, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: PRODUCTS_QUERY_KEY
        }),
        queryClient.invalidateQueries({
          queryKey: ['products', variables.id]
        })
      ]);
    }
  });
}
