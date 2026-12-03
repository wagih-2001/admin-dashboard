import axiosInstance from '@/services/axios';

import type {
  Order,
  OrdersResponse,
  OrderResponse,
  OrdersQueryParams
} from '../types/order.types';

interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  data: T;
}

interface PaginatedApiResponse<T> {
  success: boolean;
  statusCode: number;
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const orderApi = {
  getAll: async (params: OrdersQueryParams): Promise<OrdersResponse> => {
    const response = await axiosInstance.get<PaginatedApiResponse<Order>>(
      '/order',
      {
        params
      }
    );

    return {
      success: response.data.success,
      data: response.data.data,
      pagination: response.data.pagination
    };
  },

  getById: async (id: string): Promise<Order> => {
    const response = await axiosInstance.get<ApiResponse<Order>>(
      `/order/${id}`
    );

    return response.data.data;
  },

  confirm: async (id: string): Promise<Order> => {
    const response = await axiosInstance.post<ApiResponse<Order>>(
      `/order/confirm-order/${id}`
    );

    return response.data.data;
  },

  cancel: async (id: string): Promise<Order> => {
    const response = await axiosInstance.patch<ApiResponse<Order>>(
      `/order/cancel/${id}`
    );

    return response.data.data;
  }
};
