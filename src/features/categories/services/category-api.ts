import axiosInstance from '@/services/axios';
import type { Category, CategoriesApiResponse } from '../types/category.types';
import type { CreateCategoryData } from '../schemas/create-category.schema';
import type { UpdateCategoryData } from '../schemas/update-category.schema';

interface CategoryMutationResponse {
  success: boolean;
  message: string;
  data: Category;
}

interface CategoryDeleteResponse {
  success: boolean;
  message: string;
}

export const categoryApi = {
  getAll: async (): Promise<Category[]> => {
    const response =
      await axiosInstance.get<CategoriesApiResponse>('/category');

    return response.data.data;
  },

  getById: async (id: string): Promise<Category> => {
    const response = await axiosInstance.get<Category>(`/category/${id}`);

    return response.data;
  },

  create: async (data: CreateCategoryData): Promise<Category> => {
    const formData = new FormData();

    formData.append('name', data.name);
    formData.append('file', data.file);

    const response = await axiosInstance.post<CategoryMutationResponse>(
      '/category/create-category',
      formData
    );

    return response.data.data;
  },

  update: async (id: string, data: UpdateCategoryData): Promise<Category> => {
    const formData = new FormData();

    formData.append('name', data.name);

    if (data.file) {
      formData.append('file', data.file);
    }

    const response = await axiosInstance.patch<CategoryMutationResponse>(
      `/category/update-category/${id}`,
      formData
    );

    return response.data.data;
  },

  remove: async (id: string): Promise<CategoryDeleteResponse> => {
    const response = await axiosInstance.delete<CategoryDeleteResponse>(
      `/category/delete-category/${id}`
    );

    return response.data;
  }
};
