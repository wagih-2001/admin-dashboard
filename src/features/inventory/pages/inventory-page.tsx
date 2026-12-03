import { useMemo, useState, type FormEvent } from 'react';

import {
  AlertCircle,
  Boxes,
  CheckCircle2,
  Loader2,
  Package,
  Search,
  TrendingDown,
  X,
  Pencil
} from 'lucide-react';

import { useProducts } from '@/features/products/hooks/use-products';
import type { Product } from '@/features/products/types/product.types';

import { useUpdateStock } from '../hooks/use-update-stock';

type StockFilter = 'all' | 'in-stock' | 'low-stock' | 'out-of-stock';

const LOW_STOCK_THRESHOLD = 5;

function getStockStatus(stock: number) {
  if (stock === 0) {
    return {
      label: 'Out of Stock',
      className: 'bg-red-50 text-red-600'
    };
  }

  if (stock <= LOW_STOCK_THRESHOLD) {
    return {
      label: 'Low Stock',
      className: 'bg-amber-50 text-amber-700'
    };
  }

  return {
    label: 'In Stock',
    className: 'bg-green-50 text-green-700'
  };
}

function formatPrice(price: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2
  }).format(price);
}

function InventoryPage() {
  const { data: products = [], isLoading, isError, refetch } = useProducts();

  const updateStock = useUpdateStock();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<StockFilter>('all');

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [stockValue, setStockValue] = useState('');
  const [formError, setFormError] = useState('');

  const stats = useMemo(() => {
    return {
      total: products.length,
      inStock: products.filter(product => product.stock > LOW_STOCK_THRESHOLD)
        .length,
      lowStock: products.filter(
        product => product.stock > 0 && product.stock <= LOW_STOCK_THRESHOLD
      ).length,
      outOfStock: products.filter(product => product.stock === 0).length
    };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const searchValue = search.toLowerCase().trim();

    return products.filter(product => {
      const matchesSearch =
        product.name.toLowerCase().includes(searchValue) ||
        product._id.toLowerCase().includes(searchValue) ||
        product.category?.name?.toLowerCase().includes(searchValue) ||
        product.brand?.name?.toLowerCase().includes(searchValue);

      let matchesFilter = true;

      if (filter === 'in-stock') {
        matchesFilter = product.stock > LOW_STOCK_THRESHOLD;
      }

      if (filter === 'low-stock') {
        matchesFilter =
          product.stock > 0 && product.stock <= LOW_STOCK_THRESHOLD;
      }

      if (filter === 'out-of-stock') {
        matchesFilter = product.stock === 0;
      }

      return matchesSearch && matchesFilter;
    });
  }, [products, search, filter]);

  function openStockDialog(product: Product) {
    setSelectedProduct(product);
    setStockValue(String(product.stock));
    setFormError('');
  }

  function closeStockDialog() {
    if (updateStock.isPending) return;

    setSelectedProduct(null);
    setStockValue('');
    setFormError('');
  }

  async function handleUpdateStock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedProduct) return;

    const newStock = Number(stockValue);

    if (
      stockValue.trim() === '' ||
      !Number.isInteger(newStock) ||
      newStock < 0
    ) {
      setFormError('Please enter a valid non-negative whole number.');
      return;
    }

    if (newStock === selectedProduct.stock) {
      closeStockDialog();
      return;
    }

    try {
      await updateStock.mutateAsync({
        id: selectedProduct._id,
        stock: newStock
      });

      closeStockDialog();
    } catch {
      setFormError('Failed to update stock. Please try again.');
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
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
        <AlertCircle className="h-10 w-10 text-red-500" />

        <p className="text-sm text-gray-500 dark:text-slate-400">
          Failed to load inventory.
        </p>

        <button
          onClick={() => refetch()}
          className="cursor-pointer rounded-lg bg-[#171C2C] px-5 py-2 text-sm text-white hover:bg-[#252d43]"
        >
          Try Again
        </button>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Products',
      value: stats.total,
      icon: Package,
      iconClass: 'bg-blue-50 text-blue-600'
    },
    {
      title: 'In Stock',
      value: stats.inStock,
      icon: CheckCircle2,
      iconClass: 'bg-green-50 text-green-600'
    },
    {
      title: 'Low Stock',
      value: stats.lowStock,
      icon: TrendingDown,
      iconClass: 'bg-amber-50 text-amber-600'
    },
    {
      title: 'Out of Stock',
      value: stats.outOfStock,
      icon: AlertCircle,
      iconClass: 'bg-red-50 text-red-600'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#171C2C] dark:text-slate-100">
          Inventory Management
        </h1>

        <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
          Monitor product availability and manage stock quantities.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map(card => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-xl border border-gray-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 dark:text-slate-400">
                    {card.title}
                  </p>

                  <h2 className="mt-2 text-2xl font-bold text-[#171C2C] dark:text-slate-100">
                    {card.value}
                  </h2>
                </div>

                <div className={`rounded-lg p-3 ${card.iconClass}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Inventory Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-900">
        <div className="flex flex-col gap-4 border-b border-gray-200 p-5 lg:flex-row lg:items-center lg:justify-between dark:border-slate-700">
          <div>
            <h2 className="font-semibold text-[#171C2C] dark:text-slate-100">
              Product Inventory
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
              {filteredProducts.length} products found
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-slate-500" />

              <input
                type="text"
                value={search}
                onChange={event => setSearch(event.target.value)}
                placeholder="Search products..."
                className="h-10 w-full rounded-lg border border-gray-200 pl-9 pr-3 text-sm outline-none focus:border-[#C49A5A] sm:w-64 dark:border-slate-700"
              />
            </div>

            <select
              value={filter}
              onChange={event => setFilter(event.target.value as StockFilter)}
              className="h-10 cursor-pointer rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-[#C49A5A] dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="all">All Products</option>
              <option value="in-stock">In Stock</option>
              <option value="low-stock">Low Stock</option>
              <option value="out-of-stock">Out of Stock</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-gray-50 dark:bg-slate-800/60">
              <tr className="text-xs uppercase tracking-wider text-gray-500 dark:text-slate-400">
                <th className="px-5 py-4 font-medium">Product</th>
                <th className="px-5 py-4 font-medium">Category</th>
                <th className="px-5 py-4 font-medium">Brand</th>
                <th className="px-5 py-4 font-medium">Price</th>
                <th className="px-5 py-4 font-medium">Stock</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 text-right font-medium">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
              {filteredProducts.map(product => {
                const status = getStockStatus(product.stock);

                return (
                  <tr
                    key={product._id}
                    className="transition hover:bg-gray-50 dark:hover:bg-slate-800"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {product.images?.[0]?.secure_url ? (
                          <img
                            src={product.images[0].secure_url}
                            alt={product.name}
                            className="h-11 w-11 rounded-lg border border-gray-100 object-cover dark:border-slate-800"
                          />
                        ) : (
                          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-gray-100 dark:bg-slate-800">
                            <Boxes className="h-5 w-5 text-gray-400 dark:text-slate-500" />
                          </div>
                        )}

                        <div>
                          <p className="text-sm font-medium text-[#171C2C] dark:text-slate-100">
                            {product.name}
                          </p>

                          <p className="text-xs text-gray-400 dark:text-slate-500">
                            ID: {product._id.slice(-8)}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600 dark:text-slate-300">
                      {product.category?.name ?? '—'}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600 dark:text-slate-300">
                      {product.brand?.name ?? '—'}
                    </td>

                    <td className="px-5 py-4 text-sm font-medium text-[#171C2C] dark:text-slate-100">
                      {formatPrice(product.price)}
                    </td>

                    <td className="px-5 py-4">
                      <span className="text-sm font-semibold text-[#171C2C] dark:text-slate-100">
                        {product.stock}
                      </span>
                      <span className="ml-1 text-xs text-gray-400 dark:text-slate-500">
                        units
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${status.className}`}
                      >
                        {status.label}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => openStockDialog(product)}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-[#171C2C] transition hover:border-[#C49A5A] hover:text-[#C49A5A] dark:border-slate-700 dark:text-slate-100"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Update Stock
                      </button>
                    </td>
                  </tr>
                );
              })}

              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-14 text-center">
                    <Package className="mx-auto h-9 w-9 text-gray-300" />

                    <p className="mt-3 text-sm font-medium text-gray-600 dark:text-slate-300">
                      No products found
                    </p>

                    <p className="mt-1 text-xs text-gray-400 dark:text-slate-500">
                      Try changing your search or filter.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Update Stock Dialog */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-slate-900">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold text-[#171C2C] dark:text-slate-100">
                  Update Stock
                </h2>

                <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                  Change the available quantity for this product.
                </p>
              </div>

              <button
                type="button"
                onClick={closeStockDialog}
                disabled={updateStock.isPending}
                className="cursor-pointer rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:cursor-not-allowed dark:text-slate-500 dark:hover:bg-slate-700 dark:hover:text-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 rounded-lg bg-gray-50 p-4 dark:bg-slate-800/60">
              <p className="text-sm font-medium text-[#171C2C] dark:text-slate-100">
                {selectedProduct.name}
              </p>

              <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
                Current stock: {selectedProduct.stock} units
              </p>
            </div>

            <form onSubmit={handleUpdateStock} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="stock"
                  className="mb-2 block text-sm font-medium text-gray-700 dark:text-slate-200"
                >
                  New Stock Quantity
                </label>

                <input
                  id="stock"
                  type="number"
                  min="0"
                  step="1"
                  value={stockValue}
                  onChange={event => {
                    setStockValue(event.target.value);
                    setFormError('');
                  }}
                  disabled={updateStock.isPending}
                  className="h-11 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-[#C49A5A] disabled:cursor-not-allowed disabled:bg-gray-50 dark:border-slate-700"
                  placeholder="Enter quantity"
                  required
                />
              </div>

              {formError && <p className="text-sm text-red-500">{formError}</p>}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeStockDialog}
                  disabled={updateStock.isPending}
                  className="cursor-pointer rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={updateStock.isPending}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#171C2C] px-4 py-2 text-sm font-medium text-white hover:bg-[#252d43] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {updateStock.isPending && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default InventoryPage;
