import { useMutation, useQueryClient } from '@tanstack/react-query';
import { categoryApi } from '../services/category-api';
import { CATEGORIES_QUERY_KEY } from './use-categories';

export function useCreateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: categoryApi.create,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: CATEGORIES_QUERY_KEY
      });
    }
  });
}
