import axiosInstance from '@/services/axios';

import type {
  Brand,
  BrandsApiResponse,
  BrandApiResponse
} from '../types/brand.types';

import type { CreateBrandData } from '../schemas/create-brand.schema';
import type { EditBrandData } from '../schemas/edit-brand.schema';

function buildBrandFormData(
  brand: Partial<CreateBrandData | EditBrandData>
): FormData {
  const formData = new FormData();

  if (brand.name !== undefined) {
    formData.append('name', brand.name);
  }

  if (brand.categories !== undefined) {
    formData.append('categories', JSON.stringify(brand.categories));
  }

  if (brand.file) {
    formData.append('file', brand.file);
  }

  return formData;
}

export const brandApi = {
  getAll: async (): Promise<Brand[]> => {
    const response = await axiosInstance.get<BrandsApiResponse>('/brand');

    return response.data.data;
  },

  getById: async (id: string): Promise<Brand> => {
    const response = await axiosInstance.get<BrandApiResponse>(`/brand/${id}`);

    return response.data.data;
  },

  create: async (brand: CreateBrandData) => {
    const formData = buildBrandFormData(brand);

    const response = await axiosInstance.post('/brand/create-brand', formData);

    return response.data;
  },

  update: async (id: string, brand: EditBrandData) => {
    const formData = buildBrandFormData(brand);

    const response = await axiosInstance.patch(
      `/brand/update-brand/${id}`,
      formData
    );

    return response.data;
  }
};
