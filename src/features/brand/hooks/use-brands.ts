import { useQuery } from '@tanstack/react-query';
import { brandApi } from '../services/brand-api';

export const BRANDS_QUERY_KEY = ['brands'];

export function useBrands() {
  return useQuery({
    queryKey: BRANDS_QUERY_KEY,
    queryFn: brandApi.getAll
  });
}

export function useBrand(id: string) {
  return useQuery({
    queryKey: [...BRANDS_QUERY_KEY, id],
    queryFn: () => brandApi.getById(id),
    enabled: Boolean(id)
  });
}
