import { useMutation, useQueryClient } from '@tanstack/react-query';
import { categoryApi } from '../services/category-api';
import { CATEGORIES_QUERY_KEY } from './use-categories';

export function useDeleteCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => categoryApi.remove(id),

    onSuccess: (_, deletedId) => {
      queryClient.invalidateQueries({
        queryKey: CATEGORIES_QUERY_KEY
      });

      queryClient.removeQueries({
        queryKey: [...CATEGORIES_QUERY_KEY, deletedId]
      });
    }
  });
}
