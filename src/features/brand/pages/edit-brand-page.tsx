import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeft,
  ImagePlus,
  Loader2,
  Store,
  Upload,
  X,
  AlertTriangle
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

import {
  editBrandSchema,
  type EditBrandInput,
  type EditBrandData
} from '../schemas/edit-brand.schema';

import { useBrand } from '../hooks/use-brands';
import { useUpdateBrand } from '../hooks/use-update-brand';
import { useCategories } from '@/features/categories/hooks/use-categories';
import { getErrorMessage } from '@/lib/get-error-message';

export default function EditBrandPage() {
  const navigate = useNavigate();
  const { brandId } = useParams<{ brandId: string }>();

  const {
    data: brand,
    isLoading: isBrandLoading,
    isError: isBrandError,
    refetch: refetchBrand
  } = useBrand(brandId ?? '');

  const {
    data: categories = [],
    isLoading: isCategoriesLoading,
    isError: isCategoriesError,
    refetch: refetchCategories
  } = useCategories();

  const updateBrand = useUpdateBrand();

  const [preview, setPreview] = useState<string | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    control,
    formState: { errors }
  } = useForm<EditBrandInput, unknown, EditBrandData>({
    resolver: zodResolver(editBrandSchema),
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
    if (!brand) return;

    reset({
      name: brand.name,
      categories: brand.categories.map(category => category._id),
      file: undefined
    });
  }, [brand, reset]);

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

  const removeReplacementImage = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }

    setPreview(null);

    setValue('file', undefined, {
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

  const onSubmit = async (data: EditBrandData) => {
    if (!brandId) return;

    try {
      await updateBrand.mutateAsync({
        id: brandId,
        data
      });

      navigate('/brands', { replace: true });
    } catch {
      // The mutation error is displayed below.
    }
  };

  const errorMessage = updateBrand.error
    ? getErrorMessage(updateBrand.error)
    : null;

  if (isBrandLoading || isCategoriesLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#C49A5A]" />
      </div>
    );
  }

  if (isBrandError || !brand || isCategoriesError) {
    return (
      <Card className="rounded-xl border border-red-200 p-8 text-center">
        <p className="mb-4 text-sm text-red-600 dark:text-red-400">
          Failed to load brand information.
        </p>

        <Button
          type="button"
          onClick={() => {
            void Promise.all([refetchBrand(), refetchCategories()]);
          }}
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

  const displayedImage = preview || brand.logo.secure_url;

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
            Edit Brand
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
            Update brand information and categories.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/brands')}
            disabled={updateBrand.isPending}
            className="cursor-pointer border-gray-200 dark:border-slate-700 disabled:cursor-not-allowed"
          >
            Cancel
          </Button>

          <Button
            type="submit"
            form="edit-brand-form"
            disabled={updateBrand.isPending}
            className="cursor-pointer bg-[#171C2C] text-white hover:bg-[#252D43] disabled:cursor-not-allowed"
          >
            {updateBrand.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Store className="mr-2 h-4 w-4" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </div>

      <form
        id="edit-brand-form"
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
                Update the basic details of your brand.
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
                Current brand logo.
              </p>
            </div>

            {selectedFile && (
              <div className="mb-4 flex gap-3 rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-900/60 dark:bg-amber-950/30 p-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />

                <div>
                  <p className="text-sm font-semibold text-amber-800 dark:text-amber-200">
                    You are replacing the current logo
                  </p>

                  <p className="mt-1 text-xs leading-5 text-amber-700 dark:text-amber-300">
                    Saving will replace the existing logo. Remove the
                    replacement to keep the current logo.
                  </p>
                </div>
              </div>
            )}

            <div className="flex flex-col items-center gap-4">
              <div className="relative flex h-48 w-48 items-center justify-center overflow-hidden rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 p-3">
                <img
                  src={displayedImage}
                  alt={brand.name}
                  className="h-full w-full object-contain"
                />

                {selectedFile && (
                  <button
                    type="button"
                    onClick={removeReplacementImage}
                    className="absolute right-2 top-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white dark:bg-slate-900 text-red-500 shadow transition hover:bg-red-50 dark:hover:bg-red-950/40"
                    aria-label="Cancel replacement image"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              <label className="flex min-h-[130px] w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/70 dark:bg-slate-800/60 px-4 py-6 text-center transition hover:border-[#C49A5A] hover:bg-[#C49A5A]/5">
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#C49A5A]/10 text-[#C49A5A]">
                  <Upload size={21} />
                </div>

                <span className="text-sm font-semibold text-[#171C2C] dark:text-slate-100">
                  Select replacement logo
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
            </div>

            <div className="mt-3 flex items-center gap-2 text-xs text-gray-500 dark:text-slate-400">
              <ImagePlus size={14} />
              {selectedFile ? 'New logo selected' : 'Current logo will be kept'}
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
              {categories.map(category => {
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
              })}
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
                  {selectedFile ? 'New logo' : 'Current logo'}
                </span>
              </div>
            </div>
          </Card>

          {errorMessage && (
            <div className="rounded-xl border border-red-200 bg-red-50 dark:border-red-900/60 dark:bg-red-950/30 p-4">
              <p className="text-sm font-medium text-red-700 dark:text-red-300">
                Brand update failed
              </p>

              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {errorMessage}
              </p>
            </div>
          )}

          <Button
            type="submit"
            form="edit-brand-form"
            disabled={updateBrand.isPending}
            className="h-12 w-full cursor-pointer bg-[#171C2C] text-white hover:bg-[#252D43] disabled:cursor-not-allowed"
          >
            {updateBrand.isPending ? (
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
