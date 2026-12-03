import axiosInstance from '@/services/axios';
import type { Review } from '../types/review.types';

function unwrapResponse<T>(payload: unknown): T {
  let result = payload;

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

export const reviewApi = {
  getAll: async (): Promise<Review[]> => {
    const response = await axiosInstance.get('/review');

    return unwrapResponse<Review[]>(response.data);
  }
};
