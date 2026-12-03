import axiosInstance from '@/services/axios';

import type { Coupon, CouponFormValues } from '../types/coupon.types';

function unwrapResponse<T>(payload: unknown): T {
  let result = payload;

  // Unwrap the global response and any nested controller response.
  while (
    result !== null &&
    typeof result === 'object' &&
    !Array.isArray(result) &&
    'data' in result
  ) {
    result = (result as { data: unknown }).data;
  }

  return result as T;
}

export const couponApi = {
  getAll: async (): Promise<Coupon[]> => {
    const response = await axiosInstance.get('/coupon');

    return unwrapResponse<Coupon[]>(response.data);
  },

  getById: async (id: string): Promise<Coupon> => {
    const response = await axiosInstance.get(`/coupon/${id}`);

    return unwrapResponse<Coupon>(response.data);
  },

  create: async (payload: CouponFormValues): Promise<Coupon> => {
    const response = await axiosInstance.post('/coupon/create-coupon', payload);

    return unwrapResponse<Coupon>(response.data);
  },

  update: async (
    id: string,
    payload: Partial<CouponFormValues>
  ): Promise<Coupon> => {
    const response = await axiosInstance.patch(
      `/coupon/update-coupon/${id}`,
      payload
    );

    return unwrapResponse<Coupon>(response.data);
  },

  delete: async (id: string): Promise<void> => {
    await axiosInstance.delete(`/coupon/delete-coupon/${id}`);
  }
};
