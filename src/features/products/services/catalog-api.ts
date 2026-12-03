import axiosInstance from '@/services/axios';
import type {
  Brand,
  Category,
  CatalogApiResponse
} from '../types/catalog.types';

export const catalogApi = {
  getCategories: async (): Promise<Category[]> => {
    const response =
      await axiosInstance.get<CatalogApiResponse<Category>>('/category');

    return response.data.data;
  },

  getBrands: async (): Promise<Brand[]> => {
    const response =
      await axiosInstance.get<CatalogApiResponse<Brand>>('/brand');

    return response.data.data;
  }
};
