import { useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { useNavigate } from 'react-router';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeft,
  ImagePlus,
  Loader2,
  Package,
  Upload,
  X
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

import {
  createProductSchema,
  type CreateProductInput,
  type CreateProductData
} from '../schemas/create-product.schema';

import { useProductCatalog } from '../hooks/use-product-catalog';
import { useCreateProduct } from '../hooks/use-create-product';
import { getErrorMessage } from '@/lib/get-error-message';

const EMPTY_FILES: File[] = [];

export default function CreateProductPage() {
  const navigate = useNavigate();

  const {
    categories,
    brands,
    isLoading: isCatalogLoading,
    isError: isCatalogError,
    refetch
  } = useProductCatalog();

  const createProduct = useCreateProduct();

  const [previews, setPreviews] = useState<string[]>([]);
  const previewUrlsRef = useRef<Set<string>>(new Set());

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors }
  } = useForm<CreateProductInput, unknown, CreateProductData>({
    resolver: zodResolver(createProductSchema),
    defaultValues: {
      name: '',
      description: '',
      price: '',
      stock: '0',
      discount: '0',
      category: '',
      brand: '',
      images: []
    }
  });

  const selectedCategory = useWatch({
    control,
    name: 'category'
  });

  const selectedBrand = useWatch({
    control,
    name: 'brand'
  });

  const selectedDescription = useWatch({
    control,
    name: 'description'
  });

  const selectedImages =
    useWatch({
      control,
      name: 'images'
    }) ?? EMPTY_FILES;

  const filteredBrands = useMemo(() => {
    if (!selectedCategory) return [];

    return brands.filter(brand =>
      brand.categories.some(category => category._id === selectedCategory)
    );
  }, [brands, selectedCategory]);

  useEffect(() => {
    const isValidBrand = filteredBrands.some(
      brand => brand._id === selectedBrand
    );

    if (selectedBrand && !isValidBrand) {
      setValue('brand', '', {
        shouldValidate: true,
        shouldDirty: true
      });
    }
  }, [selectedBrand, filteredBrands, setValue]);

  useEffect(() => {
    const previewUrls = previewUrlsRef.current;

    return () => {
      previewUrls.forEach(url => {
        URL.revokeObjectURL(url);
      });

      previewUrls.clear();
    };
  }, []);

  const handleImagesChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);

    const newPreviews = files.map(file => {
      const url = URL.createObjectURL(file);
      previewUrlsRef.current.add(url);
      return url;
    });

    setValue('images', files, {
      shouldValidate: true,
      shouldDirty: true
    });

    setPreviews(newPreviews);

    event.target.value = '';
  };

  const removeImage = (index: number) => {
    const updatedImages = selectedImages.filter(
      (_, imageIndex) => imageIndex !== index
    );

    const previewToRemove = previews[index];

    if (previewToRemove) {
      URL.revokeObjectURL(previewToRemove);
      previewUrlsRef.current.delete(previewToRemove);
    }

    setValue('images', updatedImages, {
      shouldValidate: true,
      shouldDirty: true
    });

    setPreviews(current =>
      current.filter((_, imageIndex) => imageIndex !== index)
    );
  };

  const onSubmit = async (data: CreateProductData) => {
    try {
      await createProduct.mutateAsync(data);
      navigate('/products', { replace: true });
    } catch {
      // The mutation error is displayed below.
    }
  };

  const errorMessage = createProduct.error
    ? getErrorMessage(createProduct.error)
    : null;

  if (isCatalogLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#C49A5A]" />
      </div>
    );
  }

  if (isCatalogError) {
    return (
      <Card className="rounded-xl border border-red-200 p-8 text-center">
        <p className="mb-4 text-sm text-red-600 dark:text-red-400">
          Failed to load categories and brands.
        </p>

        <Button onClick={() => refetch()} className="cursor-pointer">
          Try Again
        </Button>
      </Card>
    );
  }

  const inputClass =
    'h-11 rounded-lg border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus-visible:border-[#C49A5A] focus-visible:ring-[#C49A5A]/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500';

  const selectClass =
    'h-11 w-full cursor-pointer rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm outline-none transition focus:border-[#C49A5A] focus:ring-2 focus:ring-[#C49A5A]/20 disabled:cursor-not-allowed disabled:bg-gray-100 dark:disabled:bg-slate-800';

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
            onClick={() => navigate('/products')}
            className="mb-3 flex cursor-pointer items-center gap-2 text-sm text-gray-500 dark:text-slate-400 transition hover:text-[#C49A5A]"
          >
            <ArrowLeft size={16} />
            Back to Products
          </button>

          <h1 className="text-2xl font-bold tracking-tight text-[#171C2C] dark:text-slate-100">
            Add New Product
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
            Create a new product for your store.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/products')}
            disabled={createProduct.isPending}
            className="cursor-pointer border-gray-200 dark:border-slate-700 disabled:cursor-not-allowed"
          >
            Cancel
          </Button>

          <Button
            type="submit"
            form="create-product-form"
            disabled={createProduct.isPending}
            className="cursor-pointer bg-[#171C2C] text-white hover:bg-[#252D43] disabled:cursor-not-allowed"
          >
            {createProduct.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Package className="mr-2 h-4 w-4" />
                Create Product
              </>
            )}
          </Button>
        </div>
      </div>

      <form
        id="create-product-form"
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
                Enter the basic details of your product.
              </p>
            </div>

            <div className="space-y-5">
              <div>
                <label className={labelClass}>
                  Product Name <span className="text-red-500">*</span>
                </label>

                <Input
                  {...register('name')}
                  placeholder="Enter product name"
                  className={inputClass}
                />

                {errors.name && (
                  <p className={errorClass}>{errors.name.message}</p>
                )}
              </div>

              <div>
                <label className={labelClass}>
                  Description <span className="text-red-500">*</span>
                </label>

                <textarea
                  {...register('description')}
                  rows={5}
                  placeholder="Write a detailed product description..."
                  className="w-full resize-y rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-3 text-sm outline-none transition placeholder:text-gray-400 dark:placeholder:text-slate-500 dark:text-slate-500 focus:border-[#C49A5A] focus:ring-2 focus:ring-[#C49A5A]/20"
                />

                <div className="mt-1 flex justify-between">
                  {errors.description ? (
                    <p className={errorClass}>{errors.description.message}</p>
                  ) : (
                    <span />
                  )}

                  <span className="text-xs text-gray-400 dark:text-slate-500">
                    {selectedDescription.length}/500
                  </span>
                </div>
              </div>
            </div>
          </Card>

          {/* Pricing and Inventory */}
          <Card className="rounded-xl border-gray-200 dark:border-slate-700 p-5 shadow-sm sm:p-6">
            <div className="mb-6">
              <h2 className="text-base font-semibold text-[#171C2C] dark:text-slate-100">
                Pricing & Inventory
              </h2>

              <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                Set the product price, discount and available stock.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <div>
                <label className={labelClass}>
                  Price (EGP) <span className="text-red-500">*</span>
                </label>

                <Input
                  {...register('price')}
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  className={inputClass}
                />

                {errors.price && (
                  <p className={errorClass}>{errors.price.message}</p>
                )}
              </div>

              <div>
                <label className={labelClass}>
                  Stock <span className="text-red-500">*</span>
                </label>

                <Input
                  {...register('stock')}
                  type="number"
                  min="0"
                  step="1"
                  placeholder="0"
                  className={inputClass}
                />

                {errors.stock && (
                  <p className={errorClass}>{errors.stock.message}</p>
                )}
              </div>

              <div>
                <label className={labelClass}>Discount (%)</label>

                <Input
                  {...register('discount')}
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  placeholder="0"
                  className={inputClass}
                />

                {errors.discount && (
                  <p className={errorClass}>{errors.discount.message}</p>
                )}
              </div>
            </div>
          </Card>

          {/* Images */}
          <Card className="rounded-xl border-gray-200 dark:border-slate-700 p-5 shadow-sm sm:p-6">
            <div className="mb-6">
              <h2 className="text-base font-semibold text-[#171C2C] dark:text-slate-100">
                Product Images
              </h2>

              <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                Upload at least one image, up to five images.
              </p>
            </div>

            <label className="flex min-h-[170px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/70 dark:bg-slate-800/60 px-4 py-8 text-center transition hover:border-[#C49A5A] hover:bg-[#C49A5A]/5">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#C49A5A]/10 text-[#C49A5A]">
                <Upload size={22} />
              </div>

              <span className="text-sm font-semibold text-[#171C2C] dark:text-slate-100">
                Click to upload images
              </span>

              <span className="mt-1 text-xs text-gray-500 dark:text-slate-400">
                PNG, JPG, WEBP — Maximum 5 images
              </span>

              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleImagesChange}
              />
            </label>

            {errors.images && (
              <p className={errorClass}>{errors.images.message}</p>
            )}

            {previews.length > 0 && (
              <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
                {previews.map((preview, index) => (
                  <div
                    key={preview}
                    className="group relative aspect-square overflow-hidden rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800"
                  >
                    <img
                      src={preview}
                      alt={`Product preview ${index + 1}`}
                      className="h-full w-full object-cover"
                    />

                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute right-2 top-2 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white dark:bg-slate-900 text-red-500 shadow transition hover:bg-red-50 dark:hover:bg-red-950/40"
                      aria-label={`Remove image ${index + 1}`}
                    >
                      <X size={15} />
                    </button>

                    {index === 0 && (
                      <span className="absolute bottom-2 left-2 rounded bg-[#171C2C]/90 px-2 py-1 text-[10px] font-medium text-white">
                        Main Image
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="mt-3 flex items-center gap-2 text-xs text-gray-500 dark:text-slate-400">
              <ImagePlus size={14} />
              {selectedImages.length} of 5 images selected
            </div>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card className="rounded-xl border-gray-200 dark:border-slate-700 p-5 shadow-sm sm:p-6">
            <div className="mb-6">
              <h2 className="text-base font-semibold text-[#171C2C] dark:text-slate-100">
                Organization
              </h2>

              <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                Choose product category and brand.
              </p>
            </div>

            <div className="space-y-5">
              <div>
                <label className={labelClass}>
                  Category <span className="text-red-500">*</span>
                </label>

                <select {...register('category')} className={selectClass}>
                  <option
                    className="bg-white text-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    value=""
                  >
                    Select category
                  </option>

                  {categories.map(category => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))}
                </select>

                {errors.category && (
                  <p className={errorClass}>{errors.category.message}</p>
                )}
              </div>

              <div>
                <label className={labelClass}>
                  Brand <span className="text-red-500">*</span>
                </label>

                <select
                  {...register('brand')}
                  disabled={!selectedCategory}
                  className={selectClass}
                >
                  <option
                    className="bg-white text-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    value=""
                  >
                    {!selectedCategory
                      ? 'Select a category first'
                      : filteredBrands.length === 0
                        ? 'No brands for this category'
                        : 'Select brand'}
                  </option>

                  {filteredBrands.map(brand => (
                    <option key={brand._id} value={brand._id}>
                      {brand.name}
                    </option>
                  ))}
                </select>

                {errors.brand && (
                  <p className={errorClass}>{errors.brand.message}</p>
                )}
              </div>
            </div>
          </Card>

          {/* Summary */}
          <Card className="rounded-xl border-gray-200 dark:border-slate-700 p-5 shadow-sm sm:p-6">
            <h2 className="mb-4 text-base font-semibold text-[#171C2C] dark:text-slate-100">
              Product Summary
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-gray-500 dark:text-slate-400">
                  Category
                </span>

                <span className="max-w-[60%] truncate font-medium text-[#171C2C] dark:text-slate-100">
                  {categories.find(item => item._id === selectedCategory)
                    ?.name || 'Not selected'}
                </span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-gray-500 dark:text-slate-400">Brand</span>

                <span className="max-w-[60%] truncate font-medium text-[#171C2C] dark:text-slate-100">
                  {filteredBrands.find(item => item._id === selectedBrand)
                    ?.name || 'Not selected'}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-slate-400">
                  Images
                </span>

                <span className="font-medium text-[#171C2C] dark:text-slate-100">
                  {selectedImages.length}/5
                </span>
              </div>
            </div>
          </Card>

          {errorMessage && (
            <div className="rounded-xl border border-red-200 bg-red-50 dark:border-red-900/60 dark:bg-red-950/30 p-4">
              <p className="text-sm font-medium text-red-700 dark:text-red-300">
                Product creation failed
              </p>

              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {errorMessage}
              </p>
            </div>
          )}

          <Button
            type="submit"
            form="create-product-form"
            disabled={createProduct.isPending}
            className="h-12 w-full cursor-pointer bg-[#171C2C] text-white hover:bg-[#252D43] disabled:cursor-not-allowed"
          >
            {createProduct.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating Product...
              </>
            ) : (
              'Create Product'
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
