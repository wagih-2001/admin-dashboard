import { useMemo, useState } from 'react';
import {
  Search,
  FolderTree,
  Plus,
  RefreshCw,
  Loader2,
  AlertCircle,
  ImageOff,
  Pencil,
  Trash2,
  X,
  TriangleAlert
} from 'lucide-react';
import { useNavigate } from 'react-router';

import { Button } from '@/components/ui/button';
import { getErrorMessage } from '@/lib/get-error-message';

import { useCategories } from '../hooks/use-categories';
import { useDeleteCategory } from '../hooks/use-delete-category';

type SortOption = 'newest' | 'oldest' | 'name-asc' | 'name-desc';

export default function CategoriesPage() {
  const navigate = useNavigate();

  const {
    data: categories = [],
    isLoading,
    isError,
    refetch
  } = useCategories();

  const deleteCategory = useDeleteCategory();

  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const [categoryToDelete, setCategoryToDelete] = useState<{
    id: string;
    name: string;
  } | null>(null);

  // Search + Sort
  const filteredCategories = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    const filtered = categories.filter(category =>
      category.name.toLowerCase().includes(search)
    );

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return (
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );

        case 'name-asc':
          return a.name.localeCompare(b.name);

        case 'name-desc':
          return b.name.localeCompare(a.name);

        case 'newest':
        default:
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
      }
    });
  }, [categories, searchTerm, sortBy]);

  const handleDelete = async () => {
    if (!categoryToDelete) return;

    try {
      await deleteCategory.mutateAsync(categoryToDelete.id);
      setCategoryToDelete(null);
    } catch {
      // The mutation error is displayed in the confirmation dialog.
    }
  };

  const deleteErrorMessage = deleteCategory.error
    ? getErrorMessage(deleteCategory.error)
    : null;

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#171C2C] dark:text-slate-100">
            Categories
          </h1>
        </div>

        <Button
          onClick={() => navigate('/categories/create')}
          className="h-11 cursor-pointer gap-2 bg-[#171C2C] text-white shadow-sm transition-all hover:bg-[#252E43] hover:shadow-md"
        >
          <Plus className="size-4" />
          Add Category
        </Button>
      </div>

      {/* Categories Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm">
        {/* Header: Title + Sort + Search */}
        <div className="flex flex-col gap-4 border-b border-gray-100 dark:border-slate-800 p-5 xl:flex-row xl:items-center xl:justify-between">
          {/* Title + Sort Filter */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
            <div className="shrink-0">
              <h2 className="font-semibold text-[#171C2C] dark:text-slate-100">
                All Categories
              </h2>

              <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                {filteredCategories.length} categories found
              </p>
            </div>

            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={event => setSortBy(event.target.value as SortOption)}
              className="h-11 min-w-[190px] cursor-pointer rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 text-sm text-[#171C2C] dark:text-slate-100 outline-none transition focus:border-[#C49A5A]"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="name-asc">Name A-Z</option>
              <option value="name-desc">Name Z-A</option>
            </select>
          </div>

          {/* Search Input */}
          <div className="relative w-full xl:w-[420px]">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500 dark:text-slate-400"
            />

            <input
              type="text"
              value={searchTerm}
              onChange={event => setSearchTerm(event.target.value)}
              placeholder="Search categories..."
              className="h-11 w-full rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 py-2.5 pl-10 pr-4 text-sm outline-none transition placeholder:text-gray-400 dark:placeholder:text-slate-500 dark:text-slate-500 dark:text-slate-400 focus:border-[#C49A5A] focus:ring-2 focus:ring-[#C49A5A]/10"
            />
          </div>
        </div>

        {/* Loading */}
        {isLoading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-[#C49A5A]" />
            <p className="text-sm text-gray-500 dark:text-slate-400">
              Loading categories...
            </p>
          </div>
        ) : isError ? (
          /* Error */
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 px-5 text-center">
            <AlertCircle size={30} className="text-red-500 dark:text-red-400" />

            <p className="font-medium text-[#171C2C] dark:text-slate-100">
              Failed to load categories
            </p>

            <p className="text-sm text-gray-500 dark:text-slate-400">
              Something went wrong while fetching categories.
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
        ) : filteredCategories.length === 0 ? (
          /* Empty State */
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 px-5 text-center">
            <FolderTree
              size={32}
              className="text-gray-300 dark:text-slate-600"
            />

            <p className="font-medium text-[#171C2C] dark:text-slate-100">
              {searchTerm ? 'No categories found' : 'No categories yet'}
            </p>

            <p className="text-sm text-gray-500 dark:text-slate-400">
              {searchTerm
                ? 'Try searching with a different name.'
                : 'Create your first category to organize your products.'}
            </p>

            {!searchTerm && (
              <Button
                type="button"
                onClick={() => navigate('/categories/create')}
                className="mt-2 cursor-pointer bg-[#171C2C] text-white hover:bg-[#252D43]"
              >
                <Plus size={16} />
                Add Category
              </Button>
            )}
          </div>
        ) : (
          /* Categories Table */
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-slate-50 dark:bg-slate-800">
                <tr className="border-b border-gray-100 dark:border-slate-800">
                  <th className="px-5 py-4 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                    Category
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                    Updated At
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                    Created At
                  </th>

                  <th className="px-5 py-4 text-right text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                {filteredCategories.map(category => (
                  <tr
                    key={category._id}
                    className="transition hover:bg-gray-50 dark:hover:bg-slate-800/70 dark:hover:bg-slate-800/70"
                  >
                    {/* Category */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {category.logo?.secure_url ? (
                          <img
                            src={category.logo.secure_url}
                            alt={category.name}
                            className="h-11 w-11 rounded-lg border border-gray-100 dark:border-slate-800 object-cover"
                          />
                        ) : (
                          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-gray-100 dark:bg-slate-800 text-gray-400 dark:text-slate-500 dark:text-slate-400">
                            <ImageOff size={18} />
                          </div>
                        )}

                        <div className="min-w-0">
                          <p className="font-medium text-[#171C2C] dark:text-slate-100">
                            {category.name}
                          </p>

                          <p className="mt-1 truncate font-mono text-xs text-gray-400 dark:text-slate-500 dark:text-slate-400">
                            ID: {category._id}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Updated At */}
                    <td className="px-5 py-4 text-sm text-gray-500 dark:text-slate-400">
                      {new Date(category.updatedAt).toLocaleDateString(
                        'en-US',
                        {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        }
                      )}
                    </td>

                    {/* Created At */}
                    <td className="px-5 py-4 text-sm text-gray-500 dark:text-slate-400">
                      {new Date(category.createdAt).toLocaleDateString(
                        'en-US',
                        {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        }
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/categories/${category._id}/edit`)
                          }
                          title="Edit category"
                          aria-label={`Edit ${category.name}`}
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-gray-200 dark:border-slate-700 text-gray-600 transition hover:border-[#C49A5A] hover:bg-[#C49A5A]/5 hover:text-[#C49A5A]"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setCategoryToDelete({
                              id: category._id,
                              name: category.name
                            })
                          }
                          title="Delete category"
                          aria-label={`Delete ${category.name}`}
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-gray-200 dark:border-slate-700 text-red-600 dark:text-red-400 transition hover:border-red-200 hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                        </button>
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
      {categoryToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-6"
          onMouseDown={event => {
            if (
              event.target === event.currentTarget &&
              !deleteCategory.isPending
            ) {
              setCategoryToDelete(null);
            }
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-category-title"
            aria-describedby="delete-category-description"
            className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-xl"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600 dark:text-red-400">
              <TriangleAlert size={24} />
            </div>

            <h2
              id="delete-category-title"
              className="text-lg font-bold text-[#171C2C] dark:text-slate-100"
            >
              Delete Category
            </h2>

            <p
              id="delete-category-description"
              className="mt-2 text-sm leading-6 text-gray-500 dark:text-slate-400"
            >
              Are you sure you want to delete{' '}
              <span className="font-semibold text-[#171C2C] dark:text-slate-100">
                {categoryToDelete.name}
              </span>
              ? This action cannot be undone.
            </p>

            {deleteErrorMessage && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 dark:border-red-900/60 dark:bg-red-950/40 p-3">
                <p className="text-sm font-medium text-red-700 dark:text-red-300">
                  Failed to delete category
                </p>

                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                  {deleteErrorMessage}
                </p>
              </div>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setCategoryToDelete(null);
                  deleteCategory.reset();
                }}
                disabled={deleteCategory.isPending}
                className="cursor-pointer border-gray-200 dark:border-slate-700 disabled:cursor-not-allowed"
              >
                <X size={16} />
                Cancel
              </Button>

              <Button
                type="button"
                onClick={handleDelete}
                disabled={deleteCategory.isPending}
                className="cursor-pointer bg-red-600 hover:bg-red-700 disabled:cursor-not-allowed"
              >
                {deleteCategory.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    Delete
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
