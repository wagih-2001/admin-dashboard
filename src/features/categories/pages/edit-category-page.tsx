import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeft,
  FolderTree,
  ImagePlus,
  Loader2,
  Upload,
  X,
  AlertCircle
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

import {
  updateCategorySchema,
  type UpdateCategoryInput,
  type UpdateCategoryData
} from '../schemas/update-category.schema';

import { useCategories } from '../hooks/use-categories';
import { useUpdateCategory } from '../hooks/use-update-category';
import { getErrorMessage } from '@/lib/get-error-message';

export default function EditCategoryPage() {
  const navigate = useNavigate();
  const { categoryId } = useParams<{ categoryId: string }>();

  const {
    data: categories = [],
    isLoading,
    isError,
    refetch
  } = useCategories();

  const updateCategory = useUpdateCategory();

  const [preview, setPreview] = useState<string | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  const category = categories.find(item => item._id === categoryId);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors }
  } = useForm<UpdateCategoryInput, unknown, UpdateCategoryData>({
    resolver: zodResolver(updateCategorySchema),
    defaultValues: {
      name: '',
      file: undefined
    }
  });

  const selectedName = watch('name');

  const fileField = register('file');

  useEffect(() => {
    if (!category) return;

    reset({
      name: category.name,
      file: undefined
    });

    setPreview(category.logo?.secure_url ?? null);
  }, [category, reset]);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }
    };
  }, []);

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }

    const previewUrl = URL.createObjectURL(file);

    previewUrlRef.current = previewUrl;

    setPreview(previewUrl);

    setValue('file', file, {
      shouldValidate: true,
      shouldDirty: true
    });

    event.target.value = '';
  };

  const removeNewImage = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }

    setPreview(category?.logo?.secure_url ?? null);

    setValue('file', undefined, {
      shouldValidate: true,
      shouldDirty: true
    });
  };

  const onSubmit = async (data: UpdateCategoryData) => {
    if (!categoryId) return;

    try {
      await updateCategory.mutateAsync({
        id: categoryId,
        data
      });

      navigate('/categories', { replace: true });
    } catch {
      // The mutation error is displayed below.
    }
  };

  const errorMessage = updateCategory.error
    ? getErrorMessage(updateCategory.error)
    : null;

  const inputClass =
    'h-11 rounded-lg border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus-visible:border-[#C49A5A] focus-visible:ring-[#C49A5A]/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500';

  const labelClass =
    'mb-2 block text-sm font-medium text-[#252B3B] dark:text-slate-200';
  const errorClass = 'mt-1.5 text-xs text-red-500';

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#C49A5A]" />
      </div>
    );
  }

  if (isError) {
    return (
      <Card className="rounded-xl border border-red-200 p-8 text-center">
        <AlertCircle className="mx-auto mb-3 h-8 w-8 text-red-500" />

        <p className="mb-4 text-sm text-red-600 dark:text-red-400">
          Failed to load category details.
        </p>

        <Button onClick={() => refetch()} className="cursor-pointer">
          Try Again
        </Button>
      </Card>
    );
  }

  if (!category) {
    return (
      <Card className="rounded-xl border border-gray-200 dark:border-slate-700 p-8 text-center">
        <FolderTree className="mx-auto mb-3 h-8 w-8 text-gray-400 dark:text-slate-500" />

        <p className="font-medium text-[#171C2C] dark:text-slate-100">
          Category not found
        </p>

        <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
          This category may have been deleted or does not exist.
        </p>

        <Button
          onClick={() => navigate('/categories')}
          className="mt-4 cursor-pointer"
        >
          Back to Categories
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <button
            type="button"
            onClick={() => navigate('/categories')}
            className="mb-3 flex cursor-pointer items-center gap-2 text-sm text-gray-500 dark:text-slate-400 transition hover:text-[#C49A5A]"
          >
            <ArrowLeft size={16} />
            Back to Categories
          </button>

          <h1 className="text-2xl font-bold tracking-tight text-[#171C2C] dark:text-slate-100">
            Edit Category
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
            Update category information and image.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/categories')}
            disabled={updateCategory.isPending}
            className="cursor-pointer border-gray-200 dark:border-slate-700 disabled:cursor-not-allowed"
          >
            Cancel
          </Button>

          <Button
            type="submit"
            form="edit-category-form"
            disabled={updateCategory.isPending}
            className="cursor-pointer bg-[#171C2C] text-white hover:bg-[#252D43] disabled:cursor-not-allowed"
          >
            {updateCategory.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Changes'
            )}
          </Button>
        </div>
      </div>

      <form
        id="edit-category-form"
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 gap-6 xl:grid-cols-3"
      >
        {/* Main Information */}
        <div className="space-y-6 xl:col-span-2">
          <Card className="rounded-xl border-gray-200 dark:border-slate-700 p-5 shadow-sm sm:p-6">
            <div className="mb-6">
              <h2 className="text-base font-semibold text-[#171C2C] dark:text-slate-100">
                General Information
              </h2>

              <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                Update the basic details of your category.
              </p>
            </div>

            <div>
              <label className={labelClass}>
                Category Name <span className="text-red-500">*</span>
              </label>

              <Input
                {...register('name')}
                placeholder="Enter category name"
                maxLength={20}
                className={inputClass}
              />

              <div className="mt-1 flex justify-between">
                {errors.name ? (
                  <p className={errorClass}>{errors.name.message}</p>
                ) : (
                  <span />
                )}

                <span className="text-xs text-gray-400 dark:text-slate-500">
                  {selectedName?.length ?? 0}/20
                </span>
              </div>
            </div>
          </Card>

          {/* Category Image */}
          <Card className="rounded-xl border-gray-200 dark:border-slate-700 p-5 shadow-sm sm:p-6">
            <div className="mb-6">
              <h2 className="text-base font-semibold text-[#171C2C] dark:text-slate-100">
                Category Image
              </h2>

              <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                Upload a new image if you want to replace the current one.
              </p>
            </div>

            <div className="relative mx-auto max-w-sm overflow-hidden rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800">
              {preview ? (
                <img
                  src={preview}
                  alt={category.name}
                  className="aspect-video w-full object-cover"
                />
              ) : (
                <div className="flex aspect-video items-center justify-center text-gray-400 dark:text-slate-500">
                  <ImagePlus size={36} />
                </div>
              )}

              {previewUrlRef.current && (
                <button
                  type="button"
                  onClick={removeNewImage}
                  className="absolute right-3 top-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white dark:bg-slate-900 text-red-500 shadow transition hover:bg-red-50 dark:hover:bg-red-950/40"
                  aria-label="Remove selected replacement image"
                >
                  <X size={16} />
                </button>
              )}

              <div className="p-3">
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm font-medium text-[#171C2C] dark:text-slate-100 transition hover:border-[#C49A5A] hover:text-[#C49A5A]">
                  <Upload size={16} />
                  Replace Image
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    name={fileField.name}
                    ref={fileField.ref}
                    onBlur={fileField.onBlur}
                    onChange={handleImageChange}
                  />
                </label>
              </div>
            </div>

            {errors.file && <p className={errorClass}>{errors.file.message}</p>}

            <p className="mt-3 text-xs text-gray-500 dark:text-slate-400">
              Leave the current image unchanged if you don't want to replace it.
            </p>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card className="rounded-xl border-gray-200 dark:border-slate-700 p-5 shadow-sm sm:p-6">
            <h2 className="mb-4 text-base font-semibold text-[#171C2C] dark:text-slate-100">
              Category Summary
            </h2>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                {preview ? (
                  <img
                    src={preview}
                    alt={category.name}
                    className="h-12 w-12 rounded-lg border border-gray-100 dark:border-slate-800 object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#C49A5A]/10 text-[#C49A5A]">
                    <FolderTree size={22} />
                  </div>
                )}

                <div className="min-w-0">
                  <p className="text-xs text-gray-500 dark:text-slate-400">
                    Category Name
                  </p>
                  <p className="truncate text-sm font-semibold text-[#171C2C] dark:text-slate-100">
                    {selectedName?.trim() || 'Not specified'}
                  </p>
                </div>
              </div>

              <div className="border-t border-gray-100 dark:border-slate-800 pt-3">
                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-gray-500 dark:text-slate-400">
                    Created At
                  </span>
                  <span className="text-right font-medium text-[#171C2C] dark:text-slate-100">
                    {new Date(category.createdAt).toLocaleDateString('en-US')}
                  </span>
                </div>
              </div>

              <div className="flex justify-between gap-3 text-sm">
                <span className="text-gray-500 dark:text-slate-400">Image</span>
                <span className="font-medium text-[#171C2C] dark:text-slate-100">
                  {previewUrlRef.current
                    ? 'New image selected'
                    : 'Current image'}
                </span>
              </div>
            </div>
          </Card>

          {errorMessage && (
            <div className="rounded-xl border border-red-200 bg-red-50 dark:border-red-900/60 dark:bg-red-950/30 p-4">
              <p className="text-sm font-medium text-red-700 dark:text-red-300">
                Category update failed
              </p>

              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {errorMessage}
              </p>
            </div>
          )}

          <Button
            type="submit"
            form="edit-category-form"
            disabled={updateCategory.isPending}
            className="h-12 w-full cursor-pointer bg-[#171C2C] text-white hover:bg-[#252D43] disabled:cursor-not-allowed"
          >
            {updateCategory.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving Changes...
              </>
            ) : (
              'Save Changes'
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
