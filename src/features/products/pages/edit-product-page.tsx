import { useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeft,
  ImagePlus,
  Loader2,
  Package,
  Upload,
  X,
  AlertTriangle
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

import {
  editProductSchema,
  type EditProductInput,
  type EditProductData
} from '../schemas/edit-product.schema';

import { useProduct } from '../hooks/use-products';
import { useProductCatalog } from '../hooks/use-product-catalog';
import { useUpdateProduct } from '../hooks/use-update-product';
import { getErrorMessage } from '@/lib/get-error-message';

const EMPTY_FILES: File[] = [];

export default function EditProductPage() {
  const navigate = useNavigate();
  const { productId } = useParams<{ productId: string }>();

  const {
    data: product,
    isLoading: isProductLoading,
    isError: isProductError,
    refetch: refetchProduct
  } = useProduct(productId ?? '');

  const {
    categories,
    brands,
    isLoading: isCatalogLoading,
    isError: isCatalogError,
    refetch: refetchCatalog
  } = useProductCatalog();

  const updateProduct = useUpdateProduct();

  const [previews, setPreviews] = useState<string[]>([]);
  const previewUrlsRef = useRef<Set<string>>(new Set());

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    control,
    formState: { errors }
  } = useForm<EditProductInput, unknown, EditProductData>({
    resolver: zodResolver(editProductSchema),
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

  // Fill the form when product data is available.
  useEffect(() => {
    if (!product) return;

    reset({
      name: product.name,
      description: product.description,
      price: String(product.price),
      stock: String(product.stock),
      discount: String(product.discount),
      category: product.category._id,
      brand: product.brand._id,
      images: []
    });
  }, [product, reset]);

  // Reset brand only after the catalog has loaded.
  useEffect(() => {
    if (!brands.length || !selectedCategory || !selectedBrand) return;

    const isValidBrand = filteredBrands.some(
      brand => brand._id === selectedBrand
    );

    if (!isValidBrand) {
      setValue('brand', '', {
        shouldValidate: true,
        shouldDirty: true
      });
    }
  }, [
    brands.length,
    filteredBrands,
    selectedBrand,
    selectedCategory,
    setValue
  ]);

  // Clean up generated preview URLs on unmount.
  useEffect(() => {
    const previewUrls = previewUrlsRef.current;

    return () => {
      previewUrls.forEach(url => URL.revokeObjectURL(url));
      previewUrls.clear();
    };
  }, []);

  const handleImagesChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);

    if (!files.length) return;

    // Revoke previous replacement previews.
    previewUrlsRef.current.forEach(url => URL.revokeObjectURL(url));
    previewUrlsRef.current.clear();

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

  const cancelImageReplacement = () => {
    previewUrlsRef.current.forEach(url => URL.revokeObjectURL(url));
    previewUrlsRef.current.clear();

    setPreviews([]);

    setValue('images', [], {
      shouldValidate: true,
      shouldDirty: true
    });
  };

  const onSubmit = async (data: EditProductData) => {
    if (!productId) return;

    try {
      await updateProduct.mutateAsync({
        id: productId,
        data
      });

      navigate('/products', { replace: true });
    } catch {
      // The mutation error is displayed below.
    }
  };

  const errorMessage = updateProduct.error
    ? getErrorMessage(updateProduct.error)
    : null;

  if (isProductLoading || isCatalogLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#C49A5A]" />
      </div>
    );
  }

  if (isProductError || !product || isCatalogError) {
    return (
      <Card className="rounded-xl border border-red-200 p-8 text-center">
        <p className="mb-4 text-sm text-red-600 dark:text-red-400">
          Failed to load product information.
        </p>

        <Button
          onClick={() => {
            void Promise.all([refetchProduct(), refetchCatalog()]);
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

  const selectClass =
    'h-11 w-full cursor-pointer rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-sm outline-none transition focus:border-[#C49A5A] focus:ring-2 focus:ring-[#C49A5A]/20 disabled:cursor-not-allowed disabled:bg-gray-100 dark:disabled:bg-slate-800';

  const labelClass =
    'mb-2 block text-sm font-medium text-[#252B3B] dark:text-slate-200';
  const errorClass = 'mt-1.5 text-xs text-red-500';

  const displayedImages =
    previews.length > 0
      ? previews
      : product.images.map(image => image.secure_url);

  const isReplacingImages = selectedImages.length > 0;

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
            Edit Product
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
            Update product information and inventory.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/products')}
            disabled={updateProduct.isPending}
            className="cursor-pointer border-gray-200 dark:border-slate-700"
          >
            Cancel
          </Button>

          <Button
            type="submit"
            form="edit-product-form"
            disabled={updateProduct.isPending}
            className="cursor-pointer bg-[#171C2C] text-white hover:bg-[#252D43]"
          >
            {updateProduct.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Package className="mr-2 h-4 w-4" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </div>

      <form
        id="edit-product-form"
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
                Update the basic details of your product.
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
                    {selectedDescription?.length ?? 0}/500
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
                Update price, discount and available stock.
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
                Current product images.
              </p>
            </div>

            {isReplacingImages && (
              <div className="mb-4 flex gap-3 rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-900/60 dark:bg-amber-950/30 p-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />

                <div className="min-w-0">
                  <p className="text-sm font-semibold text-amber-800 dark:text-amber-200">
                    You are replacing the current images
                  </p>

                  <p className="mt-1 text-xs leading-5 text-amber-700 dark:text-amber-300">
                    Saving will replace all existing images with the newly
                    selected images. Remove the new images below to keep the
                    current ones.
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
              {displayedImages.map((image, index) => (
                <div
                  key={`${image}-${index}`}
                  className="group relative aspect-square overflow-hidden rounded-lg border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800"
                >
                  <img
                    src={image}
                    alt={`Product image ${index + 1}`}
                    className="h-full w-full object-cover"
                  />

                  {index === 0 && (
                    <span className="absolute bottom-2 left-2 rounded bg-[#171C2C]/90 px-2 py-1 text-[10px] font-medium text-white">
                      Main Image
                    </span>
                  )}

                  {isReplacingImages && (
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute right-2 top-2 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white dark:bg-slate-900 text-red-500 shadow transition hover:bg-red-50 dark:hover:bg-red-950/40"
                      aria-label={`Remove image ${index + 1}`}
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-5">
              <label className="flex min-h-[140px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/70 dark:bg-slate-800/60 px-4 py-6 text-center transition hover:border-[#C49A5A] hover:bg-[#C49A5A]/5">
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#C49A5A]/10 text-[#C49A5A]">
                  <Upload size={21} />
                </div>

                <span className="text-sm font-semibold text-[#171C2C] dark:text-slate-100">
                  Select replacement images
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
            </div>

            {errors.images && (
              <p className={errorClass}>{errors.images.message}</p>
            )}

            {isReplacingImages && (
              <Button
                type="button"
                variant="outline"
                onClick={cancelImageReplacement}
                className="mt-3 cursor-pointer border-gray-200 dark:border-slate-700"
              >
                Keep Current Images
              </Button>
            )}

            <div className="mt-3 flex items-center gap-2 text-xs text-gray-500 dark:text-slate-400">
              <ImagePlus size={14} />
              {isReplacingImages
                ? `${selectedImages.length} replacement images selected`
                : `${product.images.length} current images`}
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
                  {isReplacingImages
                    ? `${selectedImages.length} new`
                    : `${product.images.length} current`}
                </span>
              </div>
            </div>
          </Card>

          {errorMessage && (
            <div className="rounded-xl border border-red-200 bg-red-50 dark:border-red-900/60 dark:bg-red-950/30 p-4">
              <p className="text-sm font-medium text-red-700 dark:text-red-300">
                Product update failed
              </p>

              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {errorMessage}
              </p>
            </div>
          )}

          <Button
            type="submit"
            form="edit-product-form"
            disabled={updateProduct.isPending}
            className="h-12 w-full cursor-pointer bg-[#171C2C] text-white hover:bg-[#252D43]"
          >
            {updateProduct.isPending ? (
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
