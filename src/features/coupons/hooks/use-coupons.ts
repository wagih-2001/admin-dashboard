import { useQuery } from '@tanstack/react-query';

import { couponApi } from '../services/coupon-api';

export const COUPONS_QUERY_KEY = ['coupons'];

export function useCoupons() {
  return useQuery({
    queryKey: COUPONS_QUERY_KEY,
    queryFn: couponApi.getAll
  });
}
