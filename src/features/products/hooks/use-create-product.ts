import { useMutation, useQueryClient } from '@tanstack/react-query';
import { productApi } from '../services/product-api';
import { PRODUCTS_QUERY_KEY } from './use-products';

export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: productApi.create,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: PRODUCTS_QUERY_KEY
      });
    }
  });
}
