import { useQuery } from '@tanstack/react-query';
import { productApi } from '../services/product-api';

export const PRODUCTS_QUERY_KEY = ['products'];

export function useProducts() {
  return useQuery({
    queryKey: PRODUCTS_QUERY_KEY,
    queryFn: productApi.getAll
  });
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: [...PRODUCTS_QUERY_KEY, id],
    queryFn: () => productApi.getById(id),
    enabled: Boolean(id)
  });
}
