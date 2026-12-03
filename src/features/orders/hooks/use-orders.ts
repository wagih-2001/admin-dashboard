import { useQuery } from '@tanstack/react-query';

import { orderApi } from '../services/order-api';
import type { OrdersQueryParams } from '../types/order.types';

export const ORDERS_QUERY_KEY = ['orders'];

export function useOrders(params: OrdersQueryParams) {
  return useQuery({
    queryKey: [...ORDERS_QUERY_KEY, params],
    queryFn: () => orderApi.getAll(params)
  });
}

export function useOrder(id: string) {
  return useQuery({
    queryKey: [...ORDERS_QUERY_KEY, 'detail', id],
    queryFn: () => orderApi.getById(id),
    enabled: Boolean(id)
  });
}
