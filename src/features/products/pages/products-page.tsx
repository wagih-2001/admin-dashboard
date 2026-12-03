import { useMemo, useState } from 'react';
import {
  Search,
  Package,
  AlertCircle,
  RefreshCw,
  Plus,
  RotateCcw,
  Pencil,
  Trash2,
  Loader2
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

import { useProducts } from '../hooks/use-products';
import { useDeleteProduct } from '../hooks/use-delete-product';
import type { Product } from '../types/product.types';
import { getErrorMessage } from '@/lib/get-error-message';

export default function ProductsPage() {
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [brandFilter, setBrandFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  const {
    data: products = [],
    isLoading,
    isError,
    error,
    refetch
  } = useProducts();

  const deleteProduct = useDeleteProduct();

  // Extract unique categories from products.
  const categories = useMemo(() => {
    const options = new Map<string, string>();

    products.forEach(product => {
      if (product.category) {
        options.set(product.category._id, product.category.name);
      }
    });

    return Array.from(options, ([id, name]) => ({ id, name }));
  }, [products]);

  // Extract unique brands from products.
  const brands = useMemo(() => {
    const options = new Map<string, string>();

    products.forEach(product => {
      if (product.brand) {
        options.set(product.brand._id, product.brand.name);
      }
    });

    return Array.from(options, ([id, name]) => ({ id, name }));
  }, [products]);

  // Search, filtering and sorting.
  const filteredProducts = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    let result = products.filter(product => {
      const matchesSearch =
        !searchValue ||
        product.name.toLowerCase().includes(searchValue) ||
        product.brand?.name?.toLowerCase().includes(searchValue) ||
        product.category?.name?.toLowerCase().includes(searchValue);

      const matchesCategory =
        categoryFilter === 'all' || product.category?._id === categoryFilter;

      const matchesBrand =
        brandFilter === 'all' || product.brand?._id === brandFilter;

      const matchesStock =
        stockFilter === 'all' ||
        (stockFilter === 'in' && product.stock > 5) ||
        (stockFilter === 'low' && product.stock > 0 && product.stock <= 5) ||
        (stockFilter === 'out' && product.stock === 0);

      return matchesSearch && matchesCategory && matchesBrand && matchesStock;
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

      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;

      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;

      case 'name-asc':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
    }

    return result;
  }, [products, search, categoryFilter, brandFilter, stockFilter, sortBy]);

  const totalStock = products.reduce(
    (total, product) => total + product.stock,
    0
  );

  const lowStockCount = products.filter(
    product => product.stock > 0 && product.stock <= 5
  ).length;

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('en-EG', {
      style: 'currency',
      currency: 'EGP',
      maximumFractionDigits: 0
    }).format(price);

  const resetFilters = () => {
    setSearch('');
    setCategoryFilter('all');
    setBrandFilter('all');
    setStockFilter('all');
    setSortBy('newest');
  };

  const hasActiveFilters =
    search.trim() !== '' ||
    categoryFilter !== 'all' ||
    brandFilter !== 'all' ||
    stockFilter !== 'all' ||
    sortBy !== 'newest';

  const handleDeleteProduct = async () => {
    if (!productToDelete) return;

    try {
      await deleteProduct.mutateAsync(productToDelete._id);
      setProductToDelete(null);
    } catch {
      // The error is displayed inside the confirmation dialog.
    }
  };

  const selectClass =
    'h-10 w-full cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition-colors focus:border-[#C49A5A] focus:ring-2 focus:ring-[#C49A5A]/15 disabled:cursor-not-allowed dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-[#C49A5A]';

  const optionClass =
    'bg-white text-slate-700 dark:bg-slate-900 dark:text-slate-100';

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#171C2C] dark:text-slate-100">
            Products
          </h1>
        </div>

        <Button
          onClick={() => navigate('/products/new')}
          className="h-11 cursor-pointer gap-2 bg-[#171C2C] text-white shadow-sm transition-all hover:bg-[#252E43] hover:shadow-md"
        >
          <Plus className="size-4" />
          Add Product
        </Button>
      </div>

      {/* Products Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
        {/* Table Header */}
        <div className="flex flex-col gap-4 border-b border-slate-200 p-5 xl:flex-row xl:items-center xl:justify-between dark:border-slate-700">
          {/* Title */}
          <div className="shrink-0">
            <h2 className="font-semibold text-[#171C2C] dark:text-slate-100">
              All Products
            </h2>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {isLoading
                ? 'Loading products...'
                : `${filteredProducts.length} of ${products.length} products`}
            </p>
          </div>

          {/* Compact Statistics */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 rounded-lg border border-[#E9DDC9] bg-[#F8F3EA] px-3 py-2">
              <Package className="size-4 shrink-0 text-[#9A7138]" />

              <div className="flex items-center gap-1.5">
                <span className="text-xs text-[#8B7658]">Products</span>

                <span className="text-sm font-bold text-[#80602F]">
                  {isLoading ? '—' : products.length}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 dark:bg-blue-950/40">
              <Package className="size-4 shrink-0 text-blue-600 dark:text-blue-300" />

              <div className="flex items-center gap-1.5">
                <span className="text-xs text-blue-600 dark:text-blue-300">
                  Stock
                </span>

                <span className="text-sm font-bold text-blue-700 dark:text-blue-300">
                  {isLoading ? '—' : totalStock.toLocaleString('en-EG')}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-amber-100 bg-amber-50 px-3 py-2 dark:bg-amber-950/40">
              <AlertCircle className="size-4 shrink-0 text-amber-600 dark:text-amber-300" />

              <div className="flex items-center gap-1.5">
                <span className="text-xs text-amber-700 dark:text-amber-300">
                  Low Stock
                </span>

                <span className="text-sm font-bold text-amber-700 dark:text-amber-300">
                  {isLoading ? '—' : lowStockCount}
                </span>
              </div>
            </div>
          </div>

          {/* Search */}
          <div className="relative w-full xl:max-w-xs">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400 dark:text-slate-400" />

            <Input
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search products..."
              className="h-10 border-slate-200 pl-10 focus-visible:border-[#C49A5A] focus-visible:ring-[#C49A5A]/20 dark:border-slate-700"
            />
          </div>
        </div>

        {/* Filters */}
        <div className="border-b border-slate-200 bg-slate-50/50 p-5 dark:border-slate-700 dark:bg-slate-800/40">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <select
              value={categoryFilter}
              onChange={event => setCategoryFilter(event.target.value)}
              className={selectClass}
            >
              <option className={optionClass} value="all">
                All Categories
              </option>

              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>

            <select
              value={brandFilter}
              onChange={event => setBrandFilter(event.target.value)}
              className={selectClass}
            >
              <option className={optionClass} value="all">
                All Brands
              </option>

              {brands.map(brand => (
                <option key={brand.id} value={brand.id}>
                  {brand.name}
                </option>
              ))}
            </select>

            <select
              value={stockFilter}
              onChange={event => setStockFilter(event.target.value)}
              className={selectClass}
            >
              <option className={optionClass} value="all">
                All Stock
              </option>
              <option className={optionClass} value="in">
                In Stock
              </option>
              <option className={optionClass} value="low">
                Low Stock
              </option>
              <option className={optionClass} value="out">
                Out of Stock
              </option>
            </select>

            <select
              value={sortBy}
              onChange={event => setSortBy(event.target.value)}
              className={selectClass}
            >
              <option className={optionClass} value="newest">
                Newest First
              </option>
              <option className={optionClass} value="oldest">
                Oldest First
              </option>
              <option className={optionClass} value="price-asc">
                Price: Low to High
              </option>
              <option className={optionClass} value="price-desc">
                Price: High to Low
              </option>
              <option className={optionClass} value="name-asc">
                Name: A to Z
              </option>
            </select>
          </div>

          {hasActiveFilters && (
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#9A7138] transition-colors hover:text-[#171C2C]"
              >
                <RotateCcw className="size-3.5" />
                Reset all filters
              </button>
            </div>
          )}
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="flex min-h-64 items-center justify-center">
            <div className="text-center">
              <RefreshCw className="mx-auto size-7 animate-spin text-[#C49A5A]" />

              <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                Loading products...
              </p>
            </div>
          </div>
        )}

        {/* Error */}
        {isError && (
          <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
            <AlertCircle className="size-9 text-red-500" />

            <p className="mt-3 font-semibold text-slate-800 dark:text-slate-100">
              Failed to load products
            </p>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {error instanceof Error ? error.message : 'Something went wrong.'}
            </p>

            <Button
              variant="outline"
              onClick={() => refetch()}
              className="mt-4 cursor-pointer gap-2 border-slate-200 dark:border-slate-700"
            >
              <RefreshCw className="size-4" />
              Try Again
            </Button>
          </div>
        )}

        {/* Empty */}
        {!isLoading && !isError && filteredProducts.length === 0 && (
          <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
            <Package className="size-10 text-slate-300" />

            <p className="mt-3 font-semibold text-slate-700 dark:text-slate-200">
              {hasActiveFilters ? 'No matching products' : 'No products yet'}
            </p>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {hasActiveFilters
                ? 'Try changing your search or filters.'
                : 'Your products will appear here.'}
            </p>

            {hasActiveFilters && (
              <Button
                variant="outline"
                onClick={resetFilters}
                className="mt-4 cursor-pointer gap-2 border-slate-200 dark:border-slate-700"
              >
                <RotateCcw className="size-4" />
                Reset Filters
              </Button>
            )}
          </div>
        )}

        {/* Products Table */}
        {!isLoading && !isError && filteredProducts.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/60">
                <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-700 dark:text-slate-400">
                  <th className="px-5 py-4">Product</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Brand</th>
                  <th className="px-5 py-4">Price</th>
                  <th className="px-5 py-4">Stock</th>
                  <th className="px-5 py-4">Discount</th>
                  <th className="px-5 py-4 text-center">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredProducts.map(product => (
                  <tr
                    key={product._id}
                    className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/70"
                  >
                    {/* Product */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {product.images?.[0]?.secure_url ? (
                          <img
                            src={product.images[0].secure_url}
                            alt={product.name}
                            className="size-12 shrink-0 rounded-lg border border-slate-200 object-cover dark:border-slate-700"
                          />
                        ) : (
                          <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
                            <Package className="size-5 text-slate-400 dark:text-slate-400" />
                          </div>
                        )}

                        <div className="min-w-0">
                          <p className="max-w-52 truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                            {product.name}
                          </p>

                          <p className="mt-1 text-xs text-slate-400 dark:text-slate-400">
                            ID: {product._id.slice(-8)}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="px-5 py-4">
                      <span className="text-sm text-slate-600 dark:text-slate-300">
                        {product.category?.name ?? '—'}
                      </span>
                    </td>

                    {/* Brand */}
                    <td className="px-5 py-4">
                      <span className="text-sm text-slate-600 dark:text-slate-300">
                        {product.brand?.name ?? '—'}
                      </span>
                    </td>

                    {/* Price */}
                    <td className="px-5 py-4">
                      <div>
                        <p className="text-sm font-semibold text-[#171C2C] dark:text-slate-100">
                          {formatPrice(product.price)}
                        </p>

                        {product.discount > 0 && (
                          <p className="mt-1 text-xs text-emerald-600 dark:text-emerald-300">
                            {product.discount}% off
                          </p>
                        )}
                      </div>
                    </td>

                    {/* Stock */}
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
                          product.stock === 0
                            ? 'bg-red-50 text-red-600'
                            : product.stock <= 5
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {product.stock === 0
                          ? 'Out of stock'
                          : product.stock <= 5
                            ? `Low (${product.stock})`
                            : `${product.stock} in stock`}
                      </span>
                    </td>

                    {/* Discount */}
                    <td className="px-5 py-4">
                      <span className="text-sm text-slate-600 dark:text-slate-300">
                        {product.discount}%
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          title="Edit product"
                          aria-label={`Edit ${product.name}`}
                          onClick={() =>
                            navigate(`/products/${product._id}/edit`)
                          }
                          className="size-9 cursor-pointer border-slate-200 text-slate-600 hover:border-[#C49A5A] hover:bg-[#C49A5A]/10 hover:text-[#9A7138] dark:border-slate-700 dark:text-slate-300"
                        >
                          <Pencil className="size-4" />
                        </Button>

                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          title="Delete product"
                          aria-label={`Delete ${product.name}`}
                          onClick={() => setProductToDelete(product)}
                          className="size-9 cursor-pointer border-slate-200 text-red-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-slate-700"
                        >
                          <Trash2 className="size-4" />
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

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(productToDelete)}
        onOpenChange={open => {
          if (!open && !deleteProduct.isPending) {
            setProductToDelete(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-[#171C2C] dark:text-slate-100">
              Delete Product
            </DialogTitle>

            <DialogDescription>
              Are you sure you want to delete this product? This action cannot
              be undone.
            </DialogDescription>
          </DialogHeader>

          {productToDelete && (
            <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/60">
              {productToDelete.images?.[0]?.secure_url ? (
                <img
                  src={productToDelete.images[0].secure_url}
                  alt={productToDelete.name}
                  className="size-12 shrink-0 rounded-lg border border-slate-200 object-cover dark:border-slate-700"
                />
              ) : (
                <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-white dark:bg-slate-900">
                  <Package className="size-5 text-slate-400 dark:text-slate-400" />
                </div>
              )}

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#171C2C] dark:text-slate-100">
                  {productToDelete.name}
                </p>

                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {formatPrice(productToDelete.price)}
                </p>
              </div>
            </div>
          )}

          {deleteProduct.isError && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 dark:border-red-900 dark:bg-red-950/40">
              <p className="text-sm font-medium text-red-700 dark:text-red-300">
                Failed to delete product
              </p>

              <p className="mt-1 text-xs text-red-600 dark:text-red-300">
                {getErrorMessage(deleteProduct.error)}
              </p>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={deleteProduct.isPending}
              onClick={() => setProductToDelete(null)}
              className="cursor-pointer border-slate-200 disabled:cursor-not-allowed dark:border-slate-700"
            >
              Cancel
            </Button>

            <Button
              type="button"
              disabled={deleteProduct.isPending || !productToDelete}
              onClick={handleDeleteProduct}
              className="cursor-pointer bg-red-600 text-white hover:bg-red-700 disabled:cursor-not-allowed"
            >
              {deleteProduct.isPending ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="mr-2 size-4" />
                  Delete Product
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
