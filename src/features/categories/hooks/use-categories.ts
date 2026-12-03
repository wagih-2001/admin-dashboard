import { useQuery } from '@tanstack/react-query';
import { categoryApi } from '../services/category-api';

export const CATEGORIES_QUERY_KEY = ['categories'];

export function useCategories() {
  return useQuery({
    queryKey: CATEGORIES_QUERY_KEY,
    queryFn: categoryApi.getAll
  });
}

export function useCategory(id: string) {
  return useQuery({
    queryKey: [...CATEGORIES_QUERY_KEY, id],
    queryFn: () => categoryApi.getById(id),
    enabled: Boolean(id)
  });
}
