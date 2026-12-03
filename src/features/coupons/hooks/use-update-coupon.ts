import { useMutation, useQueryClient } from '@tanstack/react-query';

import { couponApi } from '../services/coupon-api';
import type { CouponFormValues } from '../types/coupon.types';
import { COUPONS_QUERY_KEY } from './use-coupons';

interface UpdateCouponPayload {
  id: string;
  data: Partial<CouponFormValues>;
}

export function useUpdateCoupon() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: UpdateCouponPayload) =>
      couponApi.update(id, data),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: COUPONS_QUERY_KEY
      });
    }
  });
}
