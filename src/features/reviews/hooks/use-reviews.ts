import { useQuery } from '@tanstack/react-query';
import { reviewApi } from '../services/review-api';

export const REVIEWS_QUERY_KEY = ['reviews'];

export function useReviews() {
  return useQuery({
    queryKey: REVIEWS_QUERY_KEY,
    queryFn: reviewApi.getAll
  });
}
