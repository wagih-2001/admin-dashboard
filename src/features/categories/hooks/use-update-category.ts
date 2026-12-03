import { useMutation, useQueryClient } from '@tanstack/react-query';
import { categoryApi } from '../services/category-api';
import { CATEGORIES_QUERY_KEY } from './use-categories';

interface UpdateCategoryVariables {
  id: string;
  data: Parameters<typeof categoryApi.update>[1];
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: UpdateCategoryVariables) =>
      categoryApi.update(id, data),

    onSuccess: updatedCategory => {
      queryClient.invalidateQueries({
        queryKey: CATEGORIES_QUERY_KEY
      });

      queryClient.setQueryData(
        [...CATEGORIES_QUERY_KEY, updatedCategory._id],
        updatedCategory
      );
    }
  });
}
