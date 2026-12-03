import { useMutation, useQueryClient } from '@tanstack/react-query';

import { productApi } from '@/features/products/services/product-api';
import { PRODUCTS_QUERY_KEY } from '@/features/products/hooks/use-products';

interface UpdateStockPayload {
  id: string;
  stock: number;
}

export function useUpdateStock() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, stock }: UpdateStockPayload) =>
      productApi.update(id, { stock: String(stock) }),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: PRODUCTS_QUERY_KEY
      });
    }
  });
}
