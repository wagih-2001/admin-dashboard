import { useQuery } from '@tanstack/react-query';
import { catalogApi } from '../services/catalog-api';

export const CATEGORIES_QUERY_KEY = ['categories'];
export const BRANDS_QUERY_KEY = ['brands'];

export function useProductCatalog() {
  const categoriesQuery = useQuery({
    queryKey: CATEGORIES_QUERY_KEY,
    queryFn: catalogApi.getCategories
  });

  const brandsQuery = useQuery({
    queryKey: BRANDS_QUERY_KEY,
    queryFn: catalogApi.getBrands
  });

  return {
    categories: categoriesQuery.data ?? [],
    brands: brandsQuery.data ?? [],
    isLoading: categoriesQuery.isLoading || brandsQuery.isLoading,
    isError: categoriesQuery.isError || brandsQuery.isError,
    refetch: async () => {
      await Promise.all([categoriesQuery.refetch(), brandsQuery.refetch()]);
    }
  };
}
