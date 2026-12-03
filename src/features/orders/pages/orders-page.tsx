import { useMemo, useState } from 'react';
import {
  Search,
  RefreshCw,
  Loader2,
  AlertCircle,
  ShoppingBag,
  Eye,
  ChevronLeft,
  ChevronRight,
  CalendarDays
} from 'lucide-react';
import { useNavigate } from 'react-router';

import { Button } from '@/components/ui/button';
import { useOrders } from '../hooks/use-orders';
import type { OrderStatus } from '../types/order.types';

const PAGE_SIZE = 10;

const orderStatuses: { label: string; value: OrderStatus | 'ALL' }[] = [
  { label: 'All Statuses', value: 'ALL' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'Confirmed', value: 'CONFIRMED' },
  { label: 'Processing', value: 'PROCESSING' },
  { label: 'Shipped', value: 'SHIPPED' },
  { label: 'Delivered', value: 'DELIVERED' },
  { label: 'Cancelled', value: 'CANCELLED' }
];

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-EG', {
    style: 'currency',
    currency: 'EGP'
  }).format(value);
}

function getStatusClass(status: OrderStatus) {
  const classes: Record<OrderStatus, string> = {
    PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
    CONFIRMED: 'bg-blue-50 text-blue-700 border-blue-200',
    PROCESSING: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    SHIPPED: 'bg-purple-50 text-purple-700 border-purple-200',
    DELIVERED: 'bg-green-50 text-green-700 border-green-200',
    CANCELLED: 'bg-red-50 text-red-700 border-red-200'
  };

  return classes[status];
}

function getPaymentClass(status: string) {
  const classes: Record<string, string> = {
    PENDING: 'bg-amber-50 text-amber-700',
    PAID: 'bg-green-50 text-green-700',
    FAILED: 'bg-red-50 text-red-700',
    REFUNDED: 'bg-purple-50 text-purple-700'
  };

  return classes[status] ?? 'bg-gray-100 text-gray-600';
}

export default function OrdersPage() {
  const navigate = useNavigate();

  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<OrderStatus | 'ALL'>('ALL');
  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const queryParams = useMemo(() => {
    return {
      page,
      limit: PAGE_SIZE,
      ...(status !== 'ALL' && { status }),
      ...(fromDate && {
        fromDate: new Date(`${fromDate}T00:00:00.000Z`).toISOString()
      }),
      ...(toDate && {
        toDate: new Date(`${toDate}T23:59:59.999Z`).toISOString()
      })
    };
  }, [page, status, fromDate, toDate]);

  const { data, isLoading, isError, refetch, isFetching } =
    useOrders(queryParams);

  const orders = data?.data ?? [];
  const pagination = data?.pagination;

  const filteredOrders = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return orders;

    return orders.filter(order => order._id.toLowerCase().includes(value));
  }, [orders, search]);

  const handleStatusChange = (value: string) => {
    setStatus(value as OrderStatus | 'ALL');
    setPage(1);
  };

  const handleDateChange = (setter: (value: string) => void, value: string) => {
    setter(value);
    setPage(1);
  };

  const clearFilters = () => {
    setStatus('ALL');
    setSearch('');
    setFromDate('');
    setToDate('');
    setPage(1);
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#171C2C] dark:text-slate-100">
            Orders
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
            Manage and track your store orders.
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-slate-400">
          <ShoppingBag size={18} className="text-[#C49A5A]" />
          <span>{pagination?.total ?? 0} Total Orders</span>
        </div>
      </div>

      {/* Orders Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
        {/* Toolbar */}
        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 dark:border-slate-800">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h2 className="font-semibold text-[#171C2C] dark:text-slate-100">
                All Orders
              </h2>
              <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                {pagination?.total ?? 0} orders found
              </p>
            </div>

            <div className="relative w-full xl:w-[350px]">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500"
              />

              <input
                type="text"
                value={search}
                onChange={event => setSearch(event.target.value)}
                placeholder="Search by order ID..."
                className="h-11 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-4 text-sm outline-none transition focus:border-[#C49A5A] focus:ring-2 focus:ring-[#C49A5A]/10 dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <select
              value={status}
              onChange={event => handleStatusChange(event.target.value)}
              className="h-11 cursor-pointer rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-[#C49A5A] dark:border-slate-700 dark:bg-slate-900"
            >
              {orderStatuses.map(item => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>

            <div className="relative">
              <CalendarDays
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500"
              />
              <input
                type="date"
                value={fromDate}
                max={toDate || undefined}
                onChange={event =>
                  handleDateChange(setFromDate, event.target.value)
                }
                className="h-11 w-full cursor-pointer rounded-lg border border-gray-200 bg-white pl-10 pr-3 text-sm outline-none focus:border-[#C49A5A] dark:border-slate-700 dark:bg-slate-900"
                aria-label="From date"
              />
            </div>

            <div className="relative">
              <CalendarDays
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500"
              />
              <input
                type="date"
                value={toDate}
                min={fromDate || undefined}
                onChange={event =>
                  handleDateChange(setToDate, event.target.value)
                }
                className="h-11 w-full cursor-pointer rounded-lg border border-gray-200 bg-white pl-10 pr-3 text-sm outline-none focus:border-[#C49A5A] dark:border-slate-700 dark:bg-slate-900"
                aria-label="To date"
              />
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={clearFilters}
              className="h-11 cursor-pointer border-gray-200 dark:border-slate-700"
            >
              Clear Filters
            </Button>
          </div>
        </div>

        {/* Loading */}
        {isLoading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-[#C49A5A]" />
            <p className="text-sm text-gray-500 dark:text-slate-400">
              Loading orders...
            </p>
          </div>
        ) : isError ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 px-5 text-center">
            <AlertCircle size={30} className="text-red-500" />
            <p className="font-medium text-[#171C2C] dark:text-slate-100">
              Failed to load orders
            </p>
            <p className="text-sm text-gray-500 dark:text-slate-400">
              Something went wrong while fetching orders.
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => refetch()}
              className="mt-2 cursor-pointer"
            >
              <RefreshCw size={15} />
              Try Again
            </Button>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 px-5 text-center">
            <ShoppingBag size={32} className="text-gray-300" />
            <p className="font-medium text-[#171C2C] dark:text-slate-100">
              {search ? 'No matching orders found' : 'No orders found'}
            </p>
            <p className="text-sm text-gray-500 dark:text-slate-400">
              {search
                ? 'Try searching with another order ID.'
                : 'Orders will appear here when customers place them.'}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left">
                <thead className="bg-slate-50 dark:bg-slate-800/60">
                  <tr className="border-b border-gray-100 dark:border-slate-800">
                    <th className="px-5 py-4 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                      Order ID
                    </th>
                    <th className="px-5 py-4 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                      Items
                    </th>
                    <th className="px-5 py-4 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                      Total
                    </th>
                    <th className="px-5 py-4 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                      Payment
                    </th>
                    <th className="px-5 py-4 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                      Order Status
                    </th>
                    <th className="px-5 py-4 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                      Date
                    </th>
                    <th className="px-5 py-4 text-right text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                  {filteredOrders.map(order => (
                    <tr
                      key={order._id}
                      className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/70"
                    >
                      <td className="px-5 py-4">
                        <p className="font-mono text-sm font-medium text-[#171C2C] dark:text-slate-100">
                          #{order._id.slice(-8).toUpperCase()}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600 dark:text-slate-300">
                        {order.items.reduce(
                          (total, item) => total + item.quantity,
                          0
                        )}{' '}
                        items
                      </td>

                      <td className="px-5 py-4 text-sm font-semibold text-[#171C2C] dark:text-slate-100">
                        {formatCurrency(order.total)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="space-y-1">
                          <p className="text-xs font-medium text-gray-600 dark:text-slate-300">
                            {order.paymentMethod}
                          </p>
                          <span
                            className={`inline-flex rounded-md px-2 py-1 text-xs font-medium ${getPaymentClass(order.paymentStatus)}`}
                          >
                            {order.paymentStatus}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-md border px-2.5 py-1 text-xs font-medium ${getStatusClass(order.orderStatus)}`}
                        >
                          {order.orderStatus}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-500 dark:text-slate-400">
                        {formatDate(order.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end">
                          <Button
                            type="button"
                            size="icon"
                            variant="outline"
                            title="View Order"
                            onClick={() => navigate(`/orders/${order._id}`)}
                            className="h-9 w-9 cursor-pointer border-gray-200 text-gray-500 hover:border-[#C49A5A] hover:text-[#9A7138] dark:border-slate-700 dark:text-slate-400"
                          >
                            <Eye size={16} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
              <p className="text-sm text-gray-500 dark:text-slate-400">
                Page {pagination?.page ?? page} of {pagination?.totalPages ?? 1}
                {' · '}
                {pagination?.total ?? 0} orders
              </p>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page <= 1 || isFetching}
                  onClick={() => setPage(current => Math.max(1, current - 1))}
                  className="cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronLeft size={16} />
                  Previous
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page >= (pagination?.totalPages ?? 1) || isFetching}
                  onClick={() => setPage(current => current + 1)}
                  className="cursor-pointer disabled:cursor-not-allowed"
                >
                  Next
                  <ChevronRight size={16} />
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
