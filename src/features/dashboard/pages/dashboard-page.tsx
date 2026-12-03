import {
  AlertCircle,
  Boxes,
  CheckCircle2,
  Loader2,
  Package,
  ShoppingBag,
  TrendingDown,
  ArrowRight,
  RefreshCw
} from 'lucide-react';

import { Link } from 'react-router';

import { Card, CardContent } from '@/components/ui/card';

import { useOrders } from '@/features/orders/hooks/use-orders';
import { useProducts } from '@/features/products/hooks/use-products';

import type {
  OrderStatus,
  PaymentStatus
} from '@/features/orders/types/order.types';

function formatPrice(price: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2
  }).format(price);
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(new Date(date));
}

function getOrderStatusStyle(status: OrderStatus) {
  const styles: Record<OrderStatus, string> = {
    PENDING:
      'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400',
    CONFIRMED:
      'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400',
    PROCESSING:
      'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400',
    SHIPPED:
      'bg-purple-50 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400',
    DELIVERED:
      'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400',
    CANCELLED: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400'
  };

  return styles[status];
}

function getPaymentStatusStyle(status: PaymentStatus) {
  const styles: Record<PaymentStatus, string> = {
    PENDING:
      'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400',
    PAID: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400',
    FAILED: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400',
    REFUNDED:
      'bg-purple-50 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400'
  };

  return styles[status];
}

function DashboardPage() {
  const {
    data: ordersResponse,
    isLoading: ordersLoading,
    isError: ordersError,
    refetch: refetchOrders
  } = useOrders({
    page: 1,
    limit: 5
  });

  const {
    data: products = [],
    isLoading: productsLoading,
    isError: productsError,
    refetch: refetchProducts
  } = useProducts();

  const orders = ordersResponse?.data ?? [];
  const totalOrders = ordersResponse?.pagination?.total ?? 0;

  const totalProducts = products.length;

  const lowStock = products.filter(
    product => product.stock > 0 && product.stock <= 5
  ).length;

  const outOfStock = products.filter(product => product.stock === 0).length;

  const availableProducts = products.filter(
    product => product.stock > 0
  ).length;

  const totalStockUnits = products.reduce(
    (total, product) => total + product.stock,
    0
  );

  const stats = [
    {
      title: 'Total Orders',
      value: totalOrders,
      description: 'All orders',
      icon: ShoppingBag,
      iconClass:
        'bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400'
    },
    {
      title: 'Total Products',
      value: totalProducts,
      description: 'Products in catalog',
      icon: Package,
      iconClass:
        'bg-[#F3EBDD] text-[#A47C43] dark:bg-[#C49A5A]/15 dark:text-[#D6B477]'
    },
    {
      title: 'Low Stock',
      value: lowStock,
      description: 'Products with 1–5 units',
      icon: TrendingDown,
      iconClass:
        'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400'
    },
    {
      title: 'Out of Stock',
      value: outOfStock,
      description: 'Products unavailable',
      icon: Boxes,
      iconClass: 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400'
    }
  ];

  const isLoading = ordersLoading || productsLoading;
  const isError = ordersError || productsError;

  async function handleRefresh() {
    await Promise.all([refetchOrders(), refetchProducts()]);
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-[#C49A5A]" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
        <AlertCircle className="size-10 text-red-500" />

        <p className="text-sm text-slate-500 dark:text-slate-400">
          Failed to load dashboard data.
        </p>

        <button
          type="button"
          onClick={handleRefresh}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#171C2C] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#252d43]"
        >
          <RefreshCw className="size-4" />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#171C2C] dark:text-white">
            Overview
          </h1>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Welcome back! Here's what's happening with your store.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Dashboard / Overview
          </span>

          <button
            type="button"
            onClick={handleRefresh}
            aria-label="Refresh dashboard"
            className="cursor-pointer rounded-lg border border-slate-200 bg-white p-2 text-slate-500 transition hover:border-[#C49A5A] hover:text-[#A47C43] dark:border-slate-700 dark:bg-[#1B2435] dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <RefreshCw className="size-4" />
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(stat => {
          const Icon = stat.icon;

          return (
            <Card
              key={stat.title}
              className="border-slate-200 bg-white shadow-sm transition-colors dark:border-slate-700 dark:bg-[#1B2435]"
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                      {stat.title}
                    </p>

                    <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#171C2C] dark:text-white">
                      {stat.value.toLocaleString('en-US')}
                    </h2>
                  </div>

                  <div
                    className={`flex size-11 items-center justify-center rounded-xl ${stat.iconClass}`}
                  >
                    <Icon className="size-5" />
                  </div>
                </div>

                <p className="mt-4 text-xs text-slate-400 dark:text-slate-500">
                  {stat.description}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Inventory Alert */}
      {(lowStock > 0 || outOfStock > 0) && (
        <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-amber-500/20 dark:bg-amber-500/5">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400" />

            <div>
              <p className="text-sm font-semibold text-[#171C2C] dark:text-slate-100">
                Inventory needs your attention
              </p>

              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                {lowStock} low-stock products and {outOfStock} out-of-stock
                products.
              </p>
            </div>
          </div>

          <Link
            to="/inventory"
            className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#A47C43] hover:text-[#171C2C] dark:text-[#D6B477] dark:hover:text-white"
          >
            Manage Inventory
            <ArrowRight className="size-4" />
          </Link>
        </div>
      )}

      {/* Recent Orders */}
      <Card className="overflow-hidden border-slate-200 bg-white shadow-sm transition-colors dark:border-slate-700 dark:bg-[#1B2435]">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center dark:border-slate-700">
          <div>
            <h2 className="font-semibold text-[#171C2C] dark:text-white">
              Recent Orders
            </h2>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Latest 5 orders from your store.
            </p>
          </div>

          <Link
            to="/orders"
            className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#A47C43] transition hover:text-[#171C2C] dark:text-[#D6B477] dark:hover:text-white"
          >
            View All Orders
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:bg-[#151D2D] dark:text-slate-400">
              <tr>
                <th className="px-5 py-4 font-medium">Order ID</th>
                <th className="px-5 py-4 font-medium">Customer</th>
                <th className="px-5 py-4 font-medium">Date</th>
                <th className="px-5 py-4 font-medium">Amount</th>
                <th className="px-5 py-4 font-medium">Order Status</th>
                <th className="px-5 py-4 font-medium">Payment</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {orders.map(order => {
                const customerName =
                  order.shippingAddress?.fullName ||
                  (typeof order.user === 'object'
                    ? `${order.user.firstName ?? ''} ${order.user.lastName ?? ''}`.trim()
                    : 'Unknown Customer');

                return (
                  <tr
                    key={order._id}
                    className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-700/30"
                  >
                    <td className="px-5 py-4 font-semibold text-[#171C2C] dark:text-slate-100">
                      #{order._id.slice(-8).toUpperCase()}
                    </td>

                    <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                      {customerName || 'Unknown Customer'}
                    </td>

                    <td className="px-5 py-4 text-slate-500 dark:text-slate-400">
                      {formatDate(order.createdAt)}
                    </td>

                    <td className="px-5 py-4 font-medium text-slate-700 dark:text-slate-200">
                      {formatPrice(order.total)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${getOrderStatusStyle(order.orderStatus)}`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${getPaymentStatusStyle(order.paymentStatus)}`}
                      >
                        {order.paymentStatus}
                      </span>
                    </td>
                  </tr>
                );
              })}

              {orders.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-14 text-center">
                    <ShoppingBag className="mx-auto size-9 text-slate-300 dark:text-slate-600" />

                    <p className="mt-3 text-sm font-medium text-slate-600 dark:text-slate-300">
                      No orders found
                    </p>

                    <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                      Orders will appear here when customers place them.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Inventory Summary */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="border-slate-200 bg-white shadow-sm transition-colors dark:border-slate-700 dark:bg-[#1B2435]">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Available Products
              </p>

              <h3 className="mt-2 text-2xl font-bold text-[#171C2C] dark:text-white">
                {availableProducts}
              </h3>

              <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                Products with available stock
              </p>
            </div>

            <div className="flex size-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
              <CheckCircle2 className="size-6" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white shadow-sm transition-colors dark:border-slate-700 dark:bg-[#1B2435]">
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Total Stock Units
              </p>

              <h3 className="mt-2 text-2xl font-bold text-[#171C2C] dark:text-white">
                {totalStockUnits.toLocaleString('en-US')}
              </h3>

              <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                Combined stock across all products
              </p>
            </div>

            <div className="flex size-12 items-center justify-center rounded-xl bg-[#F3EBDD] text-[#A47C43] dark:bg-[#C49A5A]/15 dark:text-[#D6B477]">
              <Boxes className="size-6" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default DashboardPage;
