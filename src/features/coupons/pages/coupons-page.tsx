import { useMemo, useState, type FormEvent } from 'react';
import {
  CalendarDays,
  Check,
  ChevronDown,
  CircleAlert,
  Clock,
  Edit,
  Loader2,
  Plus,
  Search,
  Tag,
  Trash2,
  X
} from 'lucide-react';

import { Button } from '@/components/ui/button';

import { useCoupons } from '../hooks/use-coupons';
import { useCreateCoupon } from '../hooks/use-create-coupon';
import { useUpdateCoupon } from '../hooks/use-update-coupon';
import { useDeleteCoupon } from '../hooks/use-delete-coupon';

import { couponSchema } from '../schemas/coupon.schema';

import type { Coupon, CouponFormValues } from '../types/coupon.types';

type CouponStatus = 'ACTIVE' | 'EXPIRED' | 'UPCOMING' | 'INACTIVE';

type StatusFilter = 'ALL' | CouponStatus;

const initialFormValues: CouponFormValues = {
  code: '',
  discountPercentage: 10,
  usageLimit: undefined,
  startDate: '',
  expiryDate: '',
  isActive: true
};

function getCouponStatus(coupon: Coupon): CouponStatus {
  const now = Date.now();
  const startDate = new Date(coupon.startDate).getTime();
  const expiryDate = new Date(coupon.expiryDate).getTime();

  if (!coupon.isActive) return 'INACTIVE';
  if (now < startDate) return 'UPCOMING';
  if (now > expiryDate) return 'EXPIRED';

  return 'ACTIVE';
}

function formatDate(date: string) {
  if (!date) return '—';

  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(new Date(date));
}

function toDateInputValue(date?: string) {
  if (!date) return '';

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return '';

  return [
    parsedDate.getFullYear(),
    String(parsedDate.getMonth() + 1).padStart(2, '0'),
    String(parsedDate.getDate()).padStart(2, '0')
  ].join('-');
}

function getErrorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const response = (
      error as {
        response?: {
          data?: {
            message?: string | string[];
          };
        };
      }
    ).response;

    const message = response?.data?.message;

    if (Array.isArray(message)) return message.join(', ');
    if (message) return message;
  }

  if (error instanceof Error) return error.message;

  return 'Something went wrong. Please try again.';
}

function StatusBadge({ status }: { status: CouponStatus }) {
  const styles: Record<CouponStatus, string> = {
    ACTIVE: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    EXPIRED: 'bg-rose-50 text-rose-700 ring-rose-600/20',
    UPCOMING: 'bg-blue-50 text-blue-700 ring-blue-600/20',
    INACTIVE: 'bg-gray-100 text-gray-600 ring-gray-500/20'
  };

  const labels: Record<CouponStatus, string> = {
    ACTIVE: 'Active',
    EXPIRED: 'Expired',
    UPCOMING: 'Upcoming',
    INACTIVE: 'Inactive'
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}

export default function CouponsPage() {
  const {
    data: coupons = [],
    isLoading,
    isError,
    error,
    refetch
  } = useCoupons();

  const createCoupon = useCreateCoupon();
  const updateCoupon = useUpdateCoupon();
  const deleteCoupon = useDeleteCoupon();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState<Coupon | null>(null);

  const [formValues, setFormValues] =
    useState<CouponFormValues>(initialFormValues);

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [submitError, setSubmitError] = useState('');

  const isSubmitting = createCoupon.isPending || updateCoupon.isPending;

  const filteredCoupons = useMemo(() => {
    return coupons.filter(coupon => {
      const matchesSearch = coupon.code
        .toLowerCase()
        .includes(search.trim().toLowerCase());

      const matchesStatus =
        statusFilter === 'ALL' || getCouponStatus(coupon) === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [coupons, search, statusFilter]);

  const stats = useMemo(() => {
    return {
      total: coupons.length,
      active: coupons.filter(coupon => getCouponStatus(coupon) === 'ACTIVE')
        .length,
      upcoming: coupons.filter(coupon => getCouponStatus(coupon) === 'UPCOMING')
        .length,
      expired: coupons.filter(coupon => getCouponStatus(coupon) === 'EXPIRED')
        .length
    };
  }, [coupons]);

  function openCreateModal() {
    setSelectedCoupon(null);
    setFormValues(initialFormValues);
    setFormErrors({});
    setSubmitError('');
    setIsModalOpen(true);
  }

  function openEditModal(coupon: Coupon) {
    setSelectedCoupon(coupon);

    setFormValues({
      code: coupon.code,
      discountPercentage: coupon.discountPercentage,
      usageLimit: coupon.usageLimit,
      startDate: toDateInputValue(coupon.startDate),
      expiryDate: toDateInputValue(coupon.expiryDate),
      isActive: coupon.isActive
    });

    setFormErrors({});
    setSubmitError('');
    setIsModalOpen(true);
  }

  function closeModal() {
    if (isSubmitting) return;

    setIsModalOpen(false);
    setSelectedCoupon(null);
    setFormErrors({});
    setSubmitError('');
  }

  function updateField<K extends keyof CouponFormValues>(
    field: K,
    value: CouponFormValues[K]
  ) {
    setFormValues(current => ({
      ...current,
      [field]: value
    }));

    setFormErrors(current => ({
      ...current,
      [field]: ''
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setFormErrors({});
    setSubmitError('');

    const parsed = couponSchema.safeParse(formValues);

    if (!parsed.success) {
      const errors: Record<string, string> = {};

      parsed.error.issues.forEach(issue => {
        const field = String(issue.path[0]);

        if (!errors[field]) {
          errors[field] = issue.message;
        }
      });

      setFormErrors(errors);
      return;
    }

    const payload = {
      ...parsed.data,
      startDate: new Date(`${parsed.data.startDate}T00:00:00`).toISOString(),
      expiryDate: new Date(
        `${parsed.data.expiryDate}T23:59:59.999`
      ).toISOString()
    };

    try {
      if (selectedCoupon) {
        await updateCoupon.mutateAsync({
          id: selectedCoupon._id,
          data: payload
        });
      } else {
        await createCoupon.mutateAsync(payload);
      }

      closeModal();
    } catch (requestError) {
      setSubmitError(getErrorMessage(requestError));
    }
  }

  async function handleDelete(coupon: Coupon) {
    const confirmed = window.confirm(
      `Are you sure you want to delete coupon "${coupon.code}"?`
    );

    if (!confirmed) return;

    try {
      await deleteCoupon.mutateAsync(coupon._id);
    } catch (requestError) {
      window.alert(getErrorMessage(requestError));
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#C49A5A]" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center gap-4 rounded-xl border border-red-200 bg-white p-8 text-center dark:border-red-900 dark:bg-slate-900">
        <CircleAlert className="h-10 w-10 text-red-500" />

        <div>
          <h2 className="font-semibold text-[#171C2C] dark:text-slate-100">
            Failed to load coupons
          </h2>

          <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
            {getErrorMessage(error)}
          </p>
        </div>

        <Button
          onClick={() => refetch()}
          className="cursor-pointer bg-[#171C2C] hover:bg-[#252D43]"
        >
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-slate-400">
            <span>Marketing</span>
            <span>/</span>
            <span className="text-[#C49A5A]">Coupons</span>
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#171C2C] dark:text-slate-100">
            Coupons
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
            Create and manage your discount coupons.
          </p>
        </div>

        <Button
          onClick={openCreateModal}
          className="cursor-pointer bg-[#171C2C] text-white hover:bg-[#252D43]"
        >
          <Plus className="mr-2 h-4 w-4" />
          Create Coupon
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500 dark:text-slate-400">
              Total Coupons
            </p>
            <Tag className="h-5 w-5 text-[#C49A5A]" />
          </div>

          <p className="mt-3 text-3xl font-bold text-[#171C2C] dark:text-slate-100">
            {stats.total}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500 dark:text-slate-400">
              Active Coupons
            </p>
            <Check className="h-5 w-5 text-emerald-600 dark:text-emerald-300" />
          </div>

          <p className="mt-3 text-3xl font-bold text-[#171C2C] dark:text-slate-100">
            {stats.active}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500 dark:text-slate-400">
              Upcoming Coupons
            </p>
            <Clock className="h-5 w-5 text-blue-600 dark:text-blue-300" />
          </div>

          <p className="mt-3 text-3xl font-bold text-[#171C2C] dark:text-slate-100">
            {stats.upcoming}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500 dark:text-slate-400">
              Expired Coupons
            </p>
            <CalendarDays className="h-5 w-5 text-rose-600 dark:text-rose-300" />
          </div>

          <p className="mt-3 text-3xl font-bold text-[#171C2C] dark:text-slate-100">
            {stats.expired}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 md:flex-row dark:border-slate-700 dark:bg-slate-900">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-slate-500" />

          <input
            type="text"
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="Search by coupon code..."
            className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-4 text-sm outline-none transition focus:border-[#C49A5A] focus:ring-2 focus:ring-[#C49A5A]/10 dark:border-slate-700 dark:bg-slate-900"
          />
        </div>

        <div className="relative md:w-52">
          <select
            value={statusFilter}
            onChange={event =>
              setStatusFilter(event.target.value as StatusFilter)
            }
            className="h-10 w-full cursor-pointer appearance-none rounded-lg border border-gray-200 bg-white px-3 pr-9 text-sm outline-none focus:border-[#C49A5A] dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="UPCOMING">Upcoming</option>
            <option value="EXPIRED">Expired</option>
            <option value="INACTIVE">Inactive</option>
          </select>

          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-slate-500" />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 dark:border-slate-800">
          <div>
            <h2 className="font-semibold text-[#171C2C] dark:text-slate-100">
              All Coupons
            </h2>
            <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
              {filteredCoupons.length} coupon(s) found
            </p>
          </div>
        </div>

        {filteredCoupons.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <Tag className="h-10 w-10 text-gray-300" />

            <h3 className="mt-3 font-semibold text-[#171C2C] dark:text-slate-100">
              No coupons found
            </h3>

            <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
              Try changing your search or create a new coupon.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-gray-50 dark:bg-slate-800/60">
                <tr className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">
                  <th className="px-5 py-4">Coupon</th>
                  <th className="px-5 py-4">Discount</th>
                  <th className="px-5 py-4">Usage</th>
                  <th className="px-5 py-4">Start Date</th>
                  <th className="px-5 py-4">Expiry Date</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                {filteredCoupons.map(coupon => {
                  const status = getCouponStatus(coupon);

                  return (
                    <tr
                      key={coupon._id}
                      className="transition hover:bg-gray-50/70 dark:hover:bg-slate-800/70"
                    >
                      <td className="px-5 py-4">
                        <div className="font-semibold tracking-wide text-[#171C2C] dark:text-slate-100">
                          {coupon.code}
                        </div>
                        <div className="mt-1 text-xs text-gray-400 dark:text-slate-500">
                          ID: {coupon._id.slice(-8)}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="font-semibold text-[#C49A5A]">
                          {coupon.discountPercentage}%
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="font-medium text-[#171C2C] dark:text-slate-100">
                          {coupon.usageCount} /{' '}
                          {coupon.usageLimit ?? 'Unlimited'}
                        </div>

                        {coupon.usageLimit ? (
                          <div className="mt-2 h-1.5 w-24 overflow-hidden rounded-full bg-gray-100 dark:bg-slate-800">
                            <div
                              className="h-full rounded-full bg-[#C49A5A]"
                              style={{
                                width: `${Math.min(
                                  (coupon.usageCount / coupon.usageLimit) * 100,
                                  100
                                )}%`
                              }}
                            />
                          </div>
                        ) : null}
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600 dark:text-slate-300">
                        {formatDate(coupon.startDate)}
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600 dark:text-slate-300">
                        {formatDate(coupon.expiryDate)}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={status} />
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            title="Edit coupon"
                            onClick={() => openEditModal(coupon)}
                            className="h-9 w-9 cursor-pointer border-gray-200 text-gray-600 hover:border-[#C49A5A] hover:text-[#C49A5A] dark:border-slate-700 dark:text-slate-300"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>

                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            title="Delete coupon"
                            disabled={deleteCoupon.isPending}
                            onClick={() => handleDelete(coupon)}
                            className="h-9 w-9 cursor-pointer border-gray-200 text-gray-600 hover:border-red-300 hover:text-red-600 disabled:cursor-not-allowed dark:border-slate-700 dark:text-slate-300"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
          onMouseDown={event => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div className="my-auto w-full max-w-xl rounded-2xl bg-white shadow-2xl dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5 dark:border-slate-800">
              <div>
                <h2 className="text-lg font-bold text-[#171C2C] dark:text-slate-100">
                  {selectedCoupon ? 'Edit Coupon' : 'Create Coupon'}
                </h2>

                <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                  {selectedCoupon
                    ? 'Update coupon information.'
                    : 'Add a new discount coupon to your store.'}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={isSubmitting}
                className="cursor-pointer rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:cursor-not-allowed dark:text-slate-500 dark:hover:bg-slate-700 dark:hover:text-slate-100"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {submitError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                  {submitError}
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-slate-200">
                  Coupon Code
                </label>

                <input
                  type="text"
                  value={formValues.code}
                  disabled={Boolean(
                    selectedCoupon && selectedCoupon.usageCount > 0
                  )}
                  onChange={event =>
                    updateField('code', event.target.value.toUpperCase())
                  }
                  placeholder="e.g. SUMMER20"
                  className="h-11 w-full rounded-lg border border-gray-200 px-3 text-sm uppercase outline-none focus:border-[#C49A5A] disabled:cursor-not-allowed disabled:bg-gray-100 dark:border-slate-700"
                />

                {formErrors.code && (
                  <p className="mt-1 text-xs text-red-600 dark:text-red-300">
                    {formErrors.code}
                  </p>
                )}

                {selectedCoupon && selectedCoupon.usageCount > 0 && (
                  <p className="mt-1 text-xs text-amber-600 dark:text-amber-300">
                    This coupon has been used. Its code cannot be changed.
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-slate-200">
                    Discount Percentage
                  </label>

                  <div className="relative">
                    <input
                      type="number"
                      min="1"
                      max="100"
                      step="1"
                      value={formValues.discountPercentage}
                      onChange={event =>
                        updateField(
                          'discountPercentage',
                          Number(event.target.value)
                        )
                      }
                      className="h-11 w-full rounded-lg border border-gray-200 px-3 pr-9 text-sm outline-none focus:border-[#C49A5A] dark:border-slate-700"
                    />

                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400 dark:text-slate-500">
                      %
                    </span>
                  </div>

                  {formErrors.discountPercentage && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-300">
                      {formErrors.discountPercentage}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-slate-200">
                    Usage Limit
                  </label>

                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={formValues.usageLimit ?? ''}
                    onChange={event =>
                      updateField(
                        'usageLimit',
                        event.target.value
                          ? Number(event.target.value)
                          : undefined
                      )
                    }
                    placeholder="Unlimited"
                    className="h-11 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-[#C49A5A] dark:border-slate-700"
                  />

                  {formErrors.usageLimit && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-300">
                      {formErrors.usageLimit}
                    </p>
                  )}

                  {selectedCoupon &&
                    formValues.usageLimit !== undefined &&
                    formValues.usageLimit < selectedCoupon.usageCount && (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-300">
                        Limit cannot be less than current usage (
                        {selectedCoupon.usageCount}).
                      </p>
                    )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-slate-200">
                    Start Date
                  </label>

                  <input
                    type="date"
                    value={formValues.startDate}
                    onChange={event =>
                      updateField('startDate', event.target.value)
                    }
                    className="h-11 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-[#C49A5A] dark:border-slate-700"
                  />

                  {formErrors.startDate && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-300">
                      {formErrors.startDate}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-slate-200">
                    Expiry Date
                  </label>

                  <input
                    type="date"
                    value={formValues.expiryDate}
                    onChange={event =>
                      updateField('expiryDate', event.target.value)
                    }
                    className="h-11 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-[#C49A5A] dark:border-slate-700"
                  />

                  {formErrors.expiryDate && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-300">
                      {formErrors.expiryDate}
                    </p>
                  )}
                </div>
              </div>

              {selectedCoupon && (
                <label className="flex cursor-pointer items-center justify-between rounded-lg border border-gray-200 p-4 dark:border-slate-700">
                  <div>
                    <p className="text-sm font-medium text-gray-800 dark:text-slate-100">
                      Coupon Active
                    </p>
                    <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
                      Enable or disable this coupon.
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    checked={formValues.isActive}
                    onChange={event =>
                      updateField('isActive', event.target.checked)
                    }
                    className="h-4 w-4 cursor-pointer accent-[#C49A5A]"
                  />
                </label>
              )}

              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end dark:border-slate-800">
                <Button
                  type="button"
                  variant="outline"
                  onClick={closeModal}
                  disabled={isSubmitting}
                  className="cursor-pointer disabled:cursor-not-allowed"
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="cursor-pointer bg-[#171C2C] text-white hover:bg-[#252D43] disabled:cursor-not-allowed"
                >
                  {isSubmitting && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}

                  {selectedCoupon ? 'Save Changes' : 'Create Coupon'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
