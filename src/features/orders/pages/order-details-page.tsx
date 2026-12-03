import { useNavigate, useParams } from 'react-router';
import {
  ArrowLeft,
  Loader2,
  AlertCircle,
  RefreshCw,
  Package,
  MapPin,
  CreditCard,
  CheckCircle2,
  XCircle,
  CalendarDays,
  Phone,
  User
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { getErrorMessage } from '@/lib/get-error-message';

import { useOrder } from '../hooks/use-orders';
import { useConfirmOrder } from '../hooks/use-confirm-order';
import { useCancelOrder } from '../hooks/use-cancel-order';

import type { OrderStatus } from '../types/order.types';

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-EG', {
    style: 'currency',
    currency: 'EGP'
  }).format(value);
}

function formatDate(date: string | null) {
  if (!date) return 'Not available';

  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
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

export default function OrderDetailsPage() {
  const navigate = useNavigate();
  const { orderId } = useParams<{ orderId: string }>();

  const {
    data: order,
    isLoading,
    isError,
    error,
    refetch
  } = useOrder(orderId ?? '');

  const confirmOrder = useConfirmOrder();
  const cancelOrder = useCancelOrder();

  const handleConfirm = async () => {
    if (
      !order ||
      !window.confirm('Are you sure you want to confirm this order?')
    ) {
      return;
    }

    try {
      await confirmOrder.mutateAsync(order._id);
    } catch {
      // The mutation error is displayed below.
    }
  };

  const handleCancel = async () => {
    if (
      !order ||
      !window.confirm('Are you sure you want to cancel this order?')
    ) {
      return;
    }

    try {
      await cancelOrder.mutateAsync(order._id);
    } catch {
      // The mutation error is displayed below.
    }
  };

  const mutationError = confirmOrder.error || cancelOrder.error;

  const errorMessage = mutationError ? getErrorMessage(mutationError) : null;

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#C49A5A]" />
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white p-8 text-center">
        <AlertCircle size={32} className="text-red-500" />

        <h2 className="font-semibold text-[#171C2C]">Failed to load order</h2>

        <p className="text-sm text-gray-500">
          {error ? getErrorMessage(error) : 'Order not found.'}
        </p>

        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/orders')}
            className="cursor-pointer"
          >
            <ArrowLeft size={16} />
            Back to Orders
          </Button>

          <Button
            type="button"
            onClick={() => refetch()}
            className="cursor-pointer bg-[#171C2C] text-white hover:bg-[#252D43]"
          >
            <RefreshCw size={16} />
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  const canConfirm = order.orderStatus === 'PENDING';

  const canCancel = (
    ['PENDING', 'CONFIRMED', 'PROCESSING'] as OrderStatus[]
  ).includes(order.orderStatus);

  const isPending = confirmOrder.isPending || cancelOrder.isPending;

  const customer = typeof order.user === 'object' ? order.user : null;

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <button
            type="button"
            onClick={() => navigate('/orders')}
            className="mb-3 flex cursor-pointer items-center gap-2 text-sm text-gray-500 transition hover:text-[#C49A5A]"
          >
            <ArrowLeft size={16} />
            Back to Orders
          </button>

          <h1 className="text-2xl font-bold tracking-tight text-[#171C2C]">
            Order Details
          </h1>

          <p className="mt-1 font-mono text-sm text-gray-500">
            Order #{order._id}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canConfirm && (
            <Button
              type="button"
              onClick={handleConfirm}
              disabled={isPending}
              className="cursor-pointer bg-[#171C2C] text-white hover:bg-[#252D43] disabled:cursor-not-allowed"
            >
              {confirmOrder.isPending ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <CheckCircle2 size={16} />
              )}
              Confirm Order
            </Button>
          )}

          {canCancel && (
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={isPending}
              className="cursor-pointer border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed"
            >
              {cancelOrder.isPending ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <XCircle size={16} />
              )}
              Cancel Order
            </Button>
          )}
        </div>
      </div>

      {/* Mutation Error */}
      {errorMessage && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-semibold text-red-700">
            Order action failed
          </p>
          <p className="mt-1 text-sm text-red-600">{errorMessage}</p>
        </div>
      )}

      {/* Status Overview */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Order Status</p>
          <span
            className={`mt-3 inline-flex rounded-md border px-3 py-1.5 text-sm font-medium ${getStatusClass(order.orderStatus)}`}
          >
            {order.orderStatus}
          </span>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Payment Status</p>
          <span
            className={`mt-3 inline-flex rounded-md px-3 py-1.5 text-sm font-medium ${getPaymentClass(order.paymentStatus)}`}
          >
            {order.paymentStatus}
          </span>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Payment Method</p>
          <p className="mt-3 flex items-center gap-2 font-semibold text-[#171C2C]">
            <CreditCard size={18} className="text-[#C49A5A]" />
            {order.paymentMethod}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Order Items */}
        <div className="space-y-6 lg:col-span-2">
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="flex items-center gap-2 border-b border-gray-100 p-5">
              <Package size={19} className="text-[#C49A5A]" />
              <h2 className="font-semibold text-[#171C2C]">
                Order Items ({order.items.length})
              </h2>
            </div>

            <div className="divide-y divide-gray-100">
              {order.items.map((item, index) => (
                <div
                  key={`${item.product}-${index}`}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
                >
                  {item.image?.secure_url ? (
                    <img
                      src={item.image.secure_url}
                      alt={item.name}
                      className="h-16 w-16 rounded-lg border border-gray-100 object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-gray-100 text-gray-400">
                      <Package size={24} />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-[#171C2C]">{item.name}</p>
                    <p className="mt-1 text-xs text-gray-400">
                      Product ID: {item.product}
                    </p>
                    <p className="mt-1 text-sm text-gray-500">
                      {formatCurrency(item.price)} × {item.quantity}
                    </p>
                  </div>

                  <p className="font-semibold text-[#171C2C]">
                    {formatCurrency(item.subtotal)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Shipping Address */}
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center gap-2">
              <MapPin size={19} className="text-[#C49A5A]" />
              <h2 className="font-semibold text-[#171C2C]">Shipping Address</h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-gray-400">Full Name</p>
                <p className="mt-1 font-medium text-[#171C2C]">
                  {order.shippingAddress.fullName}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400">Phone</p>
                <p className="mt-1 flex items-center gap-2 font-medium text-[#171C2C]">
                  <Phone size={15} className="text-gray-400" />
                  {order.shippingAddress.phone}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400">City</p>
                <p className="mt-1 font-medium text-[#171C2C]">
                  {order.shippingAddress.city}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400">Address</p>
                <p className="mt-1 font-medium text-[#171C2C]">
                  {order.shippingAddress.address}
                </p>
              </div>
            </div>
          </div>

          {/* Customer */}
          {customer && (
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <User size={19} className="text-[#C49A5A]" />
                <h2 className="font-semibold text-[#171C2C]">Customer</h2>
              </div>

              <p className="font-medium text-[#171C2C]">
                {[customer.firstName, customer.lastName]
                  .filter(Boolean)
                  .join(' ') || 'Customer'}
              </p>

              {customer.email && (
                <p className="mt-1 text-sm text-gray-500">{customer.email}</p>
              )}
            </div>
          )}

          {/* Notes */}
          {order.notes && (
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="font-semibold text-[#171C2C]">Order Notes</h2>
              <p className="mt-2 text-sm leading-6 text-gray-600">
                {order.notes}
              </p>
            </div>
          )}
        </div>

        {/* Summary + Timeline */}
        <div className="space-y-6">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-[#171C2C]">Order Summary</h2>

            <div className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-gray-500">Subtotal</span>
                <span className="font-medium text-[#171C2C]">
                  {formatCurrency(order.subtotal)}
                </span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-gray-500">Shipping</span>
                <span className="font-medium text-[#171C2C]">
                  {formatCurrency(order.shippingCost)}
                </span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-gray-500">Discount</span>
                <span className="font-medium text-green-600">
                  -{formatCurrency(order.discount)}
                </span>
              </div>

              {order.coupon && (
                <div className="rounded-lg bg-[#C49A5A]/10 p-3">
                  <p className="text-xs text-gray-500">Coupon Applied</p>
                  <p className="mt-1 font-semibold text-[#9A7138]">
                    {order.coupon.code}
                  </p>
                </div>
              )}

              <div className="border-t border-gray-100 pt-4">
                <div className="flex justify-between gap-3">
                  <span className="font-semibold text-[#171C2C]">Total</span>
                  <span className="text-lg font-bold text-[#171C2C]">
                    {formatCurrency(order.total)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center gap-2">
              <CalendarDays size={19} className="text-[#C49A5A]" />
              <h2 className="font-semibold text-[#171C2C]">Order Timeline</h2>
            </div>

            <div className="space-y-5">
              <div className="flex gap-3">
                <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-[#C49A5A]" />
                <div>
                  <p className="text-sm font-medium text-[#171C2C]">
                    Order Created
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    {formatDate(order.createdAt)}
                  </p>
                </div>
              </div>

              {order.confirmedAt && (
                <div className="flex gap-3">
                  <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-blue-500" />
                  <div>
                    <p className="text-sm font-medium text-[#171C2C]">
                      Order Confirmed
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {formatDate(order.confirmedAt)}
                    </p>
                  </div>
                </div>
              )}

              {order.stockDeductedAt && (
                <div className="flex gap-3">
                  <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-indigo-500" />
                  <div>
                    <p className="text-sm font-medium text-[#171C2C]">
                      Stock Deducted
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {formatDate(order.stockDeductedAt)}
                    </p>
                  </div>
                </div>
              )}

              {order.cancelledAt && (
                <div className="flex gap-3">
                  <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-red-500" />
                  <div>
                    <p className="text-sm font-medium text-[#171C2C]">
                      Order Cancelled
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {formatDate(order.cancelledAt)}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
