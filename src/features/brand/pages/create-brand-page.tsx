import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { useNavigate } from 'react-router';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ImagePlus, Loader2, Store, Upload, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

import {
  createBrandSchema,
  type CreateBrandInput,
  type CreateBrandData
} from '../schemas/create-brand.schema';

import { useCategories } from '@/features/categories/hooks/use-categories';
import { useCreateBrand } from '../hooks/use-create-brand';
import { getErrorMessage } from '@/lib/get-error-message';

export default function CreateBrandPage() {
  const navigate = useNavigate();

  const {
    data: categories = [],
    isLoading: isCategoriesLoading,
    isError: isCategoriesError,
    refetch
  } = useCategories();

  const createBrand = useCreateBrand();

  const [preview, setPreview] = useState<string | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors }
  } = useForm<CreateBrandInput, unknown, CreateBrandData>({
    resolver: zodResolver(createBrandSchema),
    defaultValues: {
      name: '',
      categories: [],
      file: undefined
    }
  });

  const selectedName = useWatch({
    control,
    name: 'name'
  });

  const selectedCategories =
    useWatch({
      control,
      name: 'categories'
    }) ?? [];

  const selectedFile = useWatch({
    control,
    name: 'file'
  });

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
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

  const removeImage = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }

    setPreview(null);

    // File is required, so select a replacement before submitting.
    setValue('file', undefined as unknown as File, {
      shouldValidate: true,
      shouldDirty: true
    });
  };

  const handleCategoryToggle = (categoryId: string) => {
    const updatedCategories = selectedCategories.includes(categoryId)
      ? selectedCategories.filter(id => id !== categoryId)
      : [...selectedCategories, categoryId];

    setValue('categories', updatedCategories, {
      shouldValidate: true,
      shouldDirty: true
    });
  };

  const onSubmit = async (data: CreateBrandData) => {
    try {
      await createBrand.mutateAsync(data);
      navigate('/brands', { replace: true });
    } catch {
      // The mutation error is displayed below.
    }
  };

  const errorMessage = createBrand.error
    ? getErrorMessage(createBrand.error)
    : null;

  if (isCategoriesLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#C49A5A]" />
      </div>
    );
  }

  if (isCategoriesError) {
    return (
      <Card className="rounded-xl border border-red-200 p-8 text-center">
        <p className="mb-4 text-sm text-red-600 dark:text-red-400">
          Failed to load categories.
        </p>

        <Button
          type="button"
          onClick={() => refetch()}
          className="cursor-pointer"
        >
          Try Again
        </Button>
      </Card>
    );
  }

  const inputClass =
    'h-11 rounded-lg border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus-visible:border-[#C49A5A] focus-visible:ring-[#C49A5A]/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500';

  const labelClass =
    'mb-2 block text-sm font-medium text-[#252B3B] dark:text-slate-200';

  const errorClass = 'mt-1.5 text-xs text-red-500';

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <button
            type="button"
            onClick={() => navigate('/brands')}
            className="mb-3 flex cursor-pointer items-center gap-2 text-sm text-gray-500 dark:text-slate-400 transition hover:text-[#C49A5A]"
          >
            <ArrowLeft size={16} />
            Back to Brands
          </button>

          <h1 className="text-2xl font-bold tracking-tight text-[#171C2C] dark:text-slate-100">
            Add New Brand
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
            Create a new brand and assign it to categories.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/brands')}
            disabled={createBrand.isPending}
            className="cursor-pointer border-gray-200 dark:border-slate-700 disabled:cursor-not-allowed"
          >
            Cancel
          </Button>

          <Button
            type="submit"
            form="create-brand-form"
            disabled={createBrand.isPending}
            className="cursor-pointer bg-[#171C2C] text-white hover:bg-[#252D43] disabled:cursor-not-allowed"
          >
            {createBrand.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Store className="mr-2 h-4 w-4" />
                Create Brand
              </>
            )}
          </Button>
        </div>
      </div>

      <form
        id="create-brand-form"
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
                Enter the basic information about your brand.
              </p>
            </div>

            <div>
              <label className={labelClass}>
                Brand Name <span className="text-red-500">*</span>
              </label>

              <Input
                {...register('name')}
                placeholder="Enter brand name"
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

          {/* Brand Logo */}
          <Card className="rounded-xl border-gray-200 dark:border-slate-700 p-5 shadow-sm sm:p-6">
            <div className="mb-6">
              <h2 className="text-base font-semibold text-[#171C2C] dark:text-slate-100">
                Brand Logo
              </h2>

              <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                Upload an image for your brand.
              </p>
            </div>

            {!preview ? (
              <label className="flex min-h-[190px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/70 dark:bg-slate-800/60 px-4 py-8 text-center transition hover:border-[#C49A5A] hover:bg-[#C49A5A]/5">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#C49A5A]/10 text-[#C49A5A]">
                  <Upload size={22} />
                </div>

                <span className="text-sm font-semibold text-[#171C2C] dark:text-slate-100">
                  Click to upload brand logo
                </span>

                <span className="mt-1 text-xs text-gray-500 dark:text-slate-400">
                  PNG, JPG or WEBP
                </span>

                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageChange}
                />
              </label>
            ) : (
              <div className="flex flex-col items-center gap-4">
                <div className="relative flex h-48 w-48 items-center justify-center overflow-hidden rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 p-3">
                  <img
                    src={preview}
                    alt="Brand logo preview"
                    className="h-full w-full object-contain"
                  />

                  <button
                    type="button"
                    onClick={removeImage}
                    className="absolute right-2 top-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white dark:bg-slate-900 text-red-500 shadow transition hover:bg-red-50 dark:hover:bg-red-950/40"
                    aria-label="Remove image"
                  >
                    <X size={16} />
                  </button>
                </div>

                <label className="cursor-pointer text-sm font-medium text-[#9A7138] hover:underline">
                  Change image
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageChange}
                  />
                </label>
              </div>
            )}

            {errors.file && <p className={errorClass}>{errors.file.message}</p>}

            <div className="mt-3 flex items-center gap-2 text-xs text-gray-500 dark:text-slate-400">
              <ImagePlus size={14} />
              {selectedFile ? '1 image selected' : 'No image selected'}
            </div>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card className="rounded-xl border-gray-200 dark:border-slate-700 p-5 shadow-sm sm:p-6">
            <div className="mb-6">
              <h2 className="text-base font-semibold text-[#171C2C] dark:text-slate-100">
                Categories
              </h2>

              <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                Select one or more categories for this brand.
              </p>
            </div>

            <div className="space-y-3">
              {categories.length === 0 ? (
                <p className="rounded-lg bg-gray-50 dark:bg-slate-800 p-4 text-sm text-gray-500 dark:text-slate-400">
                  No categories available. Create a category first.
                </p>
              ) : (
                categories.map(category => {
                  const isSelected = selectedCategories.includes(category._id);

                  return (
                    <label
                      key={category._id}
                      className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition ${
                        isSelected
                          ? 'border-[#C49A5A] bg-[#C49A5A]/5'
                          : 'border-gray-200 dark:border-slate-700 hover:border-gray-300 dark:hover:border-slate-600'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleCategoryToggle(category._id)}
                        className="h-4 w-4 cursor-pointer accent-[#C49A5A]"
                      />

                      <div className="flex min-w-0 items-center gap-3">
                        <img
                          src={category.logo.secure_url}
                          alt={category.name}
                          className="h-9 w-9 rounded-md border border-gray-100 dark:border-slate-800 object-cover"
                        />

                        <span className="truncate text-sm font-medium text-[#171C2C] dark:text-slate-100">
                          {category.name}
                        </span>
                      </div>
                    </label>
                  );
                })
              )}
            </div>

            {errors.categories && (
              <p className={errorClass}>{errors.categories.message}</p>
            )}
          </Card>

          {/* Summary */}
          <Card className="rounded-xl border-gray-200 dark:border-slate-700 p-5 shadow-sm sm:p-6">
            <h2 className="mb-4 text-base font-semibold text-[#171C2C] dark:text-slate-100">
              Brand Summary
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-gray-500 dark:text-slate-400">
                  Brand Name
                </span>

                <span className="max-w-[60%] truncate font-medium text-[#171C2C] dark:text-slate-100">
                  {selectedName || 'Not entered'}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-slate-400">
                  Categories
                </span>

                <span className="font-medium text-[#171C2C] dark:text-slate-100">
                  {selectedCategories.length} selected
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-slate-400">Logo</span>

                <span className="font-medium text-[#171C2C] dark:text-slate-100">
                  {selectedFile ? 'Uploaded' : 'Not uploaded'}
                </span>
              </div>
            </div>
          </Card>

          {errorMessage && (
            <div className="rounded-xl border border-red-200 bg-red-50 dark:border-red-900/60 dark:bg-red-950/30 p-4">
              <p className="text-sm font-medium text-red-700 dark:text-red-300">
                Brand creation failed
              </p>

              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {errorMessage}
              </p>
            </div>
          )}

          <Button
            type="submit"
            form="create-brand-form"
            disabled={createBrand.isPending}
            className="h-12 w-full cursor-pointer bg-[#171C2C] text-white hover:bg-[#252D43] disabled:cursor-not-allowed"
          >
            {createBrand.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating Brand...
              </>
            ) : (
              'Create Brand'
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
