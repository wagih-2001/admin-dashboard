import { useMutation, useQueryClient } from '@tanstack/react-query';

import axiosInstance from '@/services/axios';
import { PRODUCTS_QUERY_KEY } from './use-products';

async function deleteProduct(id: string): Promise<void> {
  await axiosInstance.delete(`/product/delete-product/${id}`);
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteProduct,

    onSuccess: async (_, deletedProductId) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: PRODUCTS_QUERY_KEY
        }),

        queryClient.removeQueries({
          queryKey: [...PRODUCTS_QUERY_KEY, deletedProductId]
        })
      ]);
    }
  });
}
