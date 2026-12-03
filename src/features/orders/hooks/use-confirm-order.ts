import { useMutation, useQueryClient } from '@tanstack/react-query';

import { orderApi } from '../services/order-api';
import { ORDERS_QUERY_KEY } from './use-orders';

export function useConfirmOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: orderApi.confirm,

    onSuccess: async (_, id) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ORDERS_QUERY_KEY
        }),
        queryClient.invalidateQueries({
          queryKey: [...ORDERS_QUERY_KEY, 'detail', id]
        })
      ]);
    }
  });
}
