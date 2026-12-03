import { useMemo, useState } from 'react';
import {
  Search,
  Store,
  AlertCircle,
  RefreshCw,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  ImageOff
} from 'lucide-react';
import { useNavigate } from 'react-router';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';

import { useBrands } from '../hooks/use-brands';
import { useDeleteBrand } from '../hooks/use-delete-brand';
import type { Brand } from '../types/brand.types';
import { getErrorMessage } from '@/lib/get-error-message';

export default function BrandsPage() {
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [brandToDelete, setBrandToDelete] = useState<Brand | null>(null);

  const { data: brands = [], isLoading, isError, refetch } = useBrands();

  const deleteBrand = useDeleteBrand();

  const categories = useMemo(() => {
    const options = new Map<string, string>();

    brands.forEach(brand => {
      brand.categories.forEach(category => {
        options.set(category._id, category.name);
      });
    });

    return Array.from(options, ([id, name]) => ({ id, name }));
  }, [brands]);

  const filteredBrands = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    let result = brands.filter(brand => {
      const matchesSearch =
        !searchValue ||
        brand.name.toLowerCase().includes(searchValue) ||
        brand.categories.some(category =>
          category.name.toLowerCase().includes(searchValue)
        );

      const matchesCategory =
        categoryFilter === 'all' ||
        brand.categories.some(category => category._id === categoryFilter);

      return matchesSearch && matchesCategory;
    });

    result = [...result];

    switch (sortBy) {
      case 'newest':
        result.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        break;

      case 'oldest':
        result.sort(
          (a, b) =>
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
        break;

      case 'name-asc':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;

      case 'name-desc':
        result.sort((a, b) => b.name.localeCompare(a.name));
        break;
    }

    return result;
  }, [brands, search, categoryFilter, sortBy]);

  const handleDelete = async () => {
    if (!brandToDelete) return;

    try {
      await deleteBrand.mutateAsync(brandToDelete._id);
      setBrandToDelete(null);
    } catch {
      // The mutation error is displayed in the confirmation dialog.
    }
  };

  const deleteErrorMessage = deleteBrand.error
    ? getErrorMessage(deleteBrand.error)
    : null;

  const formatDate = (date: string) =>
    new Intl.DateTimeFormat('en-EG', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }).format(new Date(date));

  return (
    <div className="space-y-4">
      {/* Page Header */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#171C2C] dark:text-slate-100">
            Brands
          </h1>
        </div>

        <Button
          onClick={() => navigate('/brands/create')}
          className="h-11 cursor-pointer gap-2 bg-[#171C2C] text-white shadow-sm transition-all hover:bg-[#252E43] hover:shadow-md"
        >
          <Plus className="size-4" />
          Add Brand
        </Button>
      </div>

      {/* Brands Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 xl:flex-row xl:items-center xl:justify-between dark:border-slate-800">
          {/* Title + Filters */}
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-8">
            {/* Title */}
            <div className="shrink-0">
              <h2 className="font-semibold text-[#171C2C] dark:text-slate-100">
                All Brands
              </h2>

              <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                {filteredBrands.length} brands found
              </p>
            </div>

            {/* Filters */}
            <div className="flex flex-col gap-3 sm:flex-row">
              <select
                value={categoryFilter}
                onChange={event => setCategoryFilter(event.target.value)}
                className="h-11 min-w-[190px] cursor-pointer rounded-md border border-gray-200 bg-white px-4 text-sm outline-none transition focus:border-[#C49A5A] dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="all">All Categories</option>

                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={event => setSortBy(event.target.value)}
                className="h-11 min-w-[170px] cursor-pointer rounded-md border border-gray-200 bg-white px-4 text-sm outline-none transition focus:border-[#C49A5A] dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="name-asc">Name A-Z</option>
                <option value="name-desc">Name Z-A</option>
              </select>
            </div>
          </div>

          {/* Search */}
          <div className="relative w-full xl:w-[380px] 2xl:w-[420px]">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500"
            />

            <Input
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search brands..."
              className="h-11 w-full pl-10"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-[#C49A5A]" />
            <p className="text-sm text-gray-500 dark:text-slate-400">
              Loading brands...
            </p>
          </div>
        ) : isError ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 px-5 text-center">
            <AlertCircle size={30} className="text-red-500" />

            <p className="font-medium text-[#171C2C] dark:text-slate-100">
              Failed to load brands
            </p>

            <p className="text-sm text-gray-500 dark:text-slate-400">
              Something went wrong while fetching brands.
            </p>

            <Button
              type="button"
              variant="outline"
              onClick={() => refetch()}
              className="mt-2 cursor-pointer border-gray-200 dark:border-slate-700"
            >
              <RefreshCw size={15} />
              Try Again
            </Button>
          </div>
        ) : filteredBrands.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 px-5 text-center">
            <Store size={32} className="text-gray-300" />

            <p className="font-medium text-[#171C2C] dark:text-slate-100">
              {search || categoryFilter !== 'all'
                ? 'No brands found'
                : 'No brands yet'}
            </p>

            <p className="text-sm text-gray-500 dark:text-slate-400">
              {search || categoryFilter !== 'all'
                ? 'Try changing your search or filters.'
                : 'Create your first brand for your store.'}
            </p>

            {!search && categoryFilter === 'all' && (
              <Button
                type="button"
                onClick={() => navigate('/brands/create')}
                className="mt-2 cursor-pointer bg-[#171C2C] text-white hover:bg-[#252D43]"
              >
                <Plus size={16} />
                Add Brand
              </Button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/60">
                <tr className="border-b border-gray-100 dark:border-slate-800">
                  <th className="px-5 py-4 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                    Brand
                  </th>
                  <th className="px-5 py-4 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                    Categories
                  </th>
                  <th className="px-5 py-4 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                    Created At
                  </th>
                  <th className="px-5 py-4 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                    Updated At
                  </th>
                  <th className="px-5 py-4 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                {filteredBrands.map(brand => (
                  <tr
                    key={brand._id}
                    className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/70"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {brand.logo?.secure_url ? (
                          <img
                            src={brand.logo.secure_url}
                            alt={brand.name}
                            className="h-11 w-11 rounded-lg border border-gray-100 object-cover dark:border-slate-800"
                          />
                        ) : (
                          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-gray-100 text-gray-400 dark:bg-slate-800 dark:text-slate-500">
                            <ImageOff size={18} />
                          </div>
                        )}

                        <div>
                          <p className="font-semibold text-[#171C2C] dark:text-slate-100">
                            {brand.name}
                          </p>
                          <p className="mt-0.5 text-xs text-gray-400 dark:text-slate-500">
                            ID: {brand._id.slice(-8)}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex max-w-[250px] flex-wrap gap-1.5">
                        {brand.categories.slice(0, 2).map(category => (
                          <span
                            key={category._id}
                            className="rounded-md border border-gray-200 bg-gray-50 px-2 py-1 text-xs text-gray-600 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300"
                          >
                            {category.name}
                          </span>
                        ))}

                        {brand.categories.length > 2 && (
                          <span className="rounded-md bg-[#F3EBDD] px-2 py-1 text-xs font-medium text-[#9A7138]">
                            +{brand.categories.length - 2}
                          </span>
                        )}

                        {brand.categories.length === 0 && (
                          <span className="text-xs text-gray-400 dark:text-slate-500">
                            No categories
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-500 dark:text-slate-400">
                      {formatDate(brand.createdAt)}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-500 dark:text-slate-400">
                      {formatDate(brand.updatedAt)}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          title="Edit Brand"
                          onClick={() => navigate(`/brands/${brand._id}/edit`)}
                          className="h-9 w-9 cursor-pointer border-gray-200 text-gray-500 hover:border-[#C49A5A] hover:text-[#9A7138] dark:border-slate-700 dark:text-slate-400"
                        >
                          <Pencil size={15} />
                        </Button>

                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          title="Delete Brand"
                          onClick={() => setBrandToDelete(brand)}
                          className="h-9 w-9 cursor-pointer border-gray-200 text-red-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-slate-700 dark:text-red-300"
                        >
                          <Trash2 size={15} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      <Dialog
        open={Boolean(brandToDelete)}
        onOpenChange={open => {
          if (!open && !deleteBrand.isPending) {
            setBrandToDelete(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Brand</DialogTitle>

            <DialogDescription>
              Are you sure you want to delete{' '}
              <strong>{brandToDelete?.name}</strong>? This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>

          {deleteErrorMessage && (
            <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
              {deleteErrorMessage}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={deleteBrand.isPending}
              onClick={() => setBrandToDelete(null)}
              className="cursor-pointer"
            >
              Cancel
            </Button>

            <Button
              type="button"
              disabled={deleteBrand.isPending}
              onClick={handleDelete}
              className="cursor-pointer bg-red-600 text-white hover:bg-red-700"
            >
              {deleteBrand.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete Brand
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
