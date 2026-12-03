import axiosInstance from '@/services/axios';
import type { ProductsApiResponse, Product } from '../types/product.types';
import type { CreateProductData } from '../schemas/create-product.schema';

interface ProductApiResponse {
  success: boolean;
  statusCode: number;
  data: Product;
}

function buildProductFormData(product: Partial<CreateProductData>): FormData {
  const formData = new FormData();

  if (product.name !== undefined) {
    formData.append('name', product.name);
  }

  if (product.description !== undefined) {
    formData.append('description', product.description);
  }

  if (product.price !== undefined) {
    formData.append('price', product.price);
  }

  if (product.stock !== undefined) {
    formData.append('stock', product.stock);
  }

  if (product.discount !== undefined) {
    formData.append('discount', product.discount);
  }

  if (product.category !== undefined) {
    formData.append('category', product.category);
  }

  if (product.brand !== undefined) {
    formData.append('brand', product.brand);
  }

  product.images?.forEach(image => {
    formData.append('images', image);
  });

  return formData;
}

export const productApi = {
  getAll: async (): Promise<Product[]> => {
    const response = await axiosInstance.get<ProductsApiResponse>('/product');

    return response.data.data;
  },

  getById: async (id: string): Promise<Product> => {
    const response = await axiosInstance.get<ProductApiResponse>(
      `/product/${id}`
    );

    return response.data.data;
  },

  create: async (product: CreateProductData) => {
    const formData = buildProductFormData(product);

    const response = await axiosInstance.post(
      '/product/create-product',
      formData
    );

    return response.data;
  },

  update: async (id: string, product: Partial<CreateProductData>) => {
    const formData = buildProductFormData(product);

    const response = await axiosInstance.patch(
      `/product/update-product/${id}`,
      formData
    );

    return response.data;
  }
};
