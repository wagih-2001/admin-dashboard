import { useMutation, useQueryClient } from '@tanstack/react-query';

import { couponApi } from '../services/coupon-api';
import { COUPONS_QUERY_KEY } from './use-coupons';

export function useDeleteCoupon() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: couponApi.delete,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: COUPONS_QUERY_KEY
      });
    }
  });
}
