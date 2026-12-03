import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeft,
  FolderTree,
  ImagePlus,
  Loader2,
  Upload,
  X
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

import {
  createCategorySchema,
  type CreateCategoryInput,
  type CreateCategoryData
} from '../schemas/create-category.schema';

import { useCreateCategory } from '../hooks/use-create-category';
import { getErrorMessage } from '@/lib/get-error-message';

export default function CreateCategoryPage() {
  const navigate = useNavigate();

  const createCategory = useCreateCategory();

  const [preview, setPreview] = useState<string | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors }
  } = useForm<CreateCategoryInput, unknown, CreateCategoryData>({
    resolver: zodResolver(createCategorySchema),
    defaultValues: {
      name: ''
    }
  });

  const selectedName = watch('name');

  const fileField = register('file');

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

  const removeImage = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }

    setPreview(null);

    setValue('file', undefined as unknown as File, {
      shouldValidate: true,
      shouldDirty: true
    });
  };

  const onSubmit = async (data: CreateCategoryData) => {
    try {
      await createCategory.mutateAsync(data);

      navigate('/categories', { replace: true });
    } catch {
      // The mutation error is displayed below.
    }
  };

  const errorMessage = createCategory.error
    ? getErrorMessage(createCategory.error)
    : null;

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
            onClick={() => navigate('/categories')}
            className="mb-3 flex cursor-pointer items-center gap-2 text-sm text-gray-500 dark:text-slate-400 transition hover:text-[#C49A5A]"
          >
            <ArrowLeft size={16} />
            Back to Categories
          </button>

          <h1 className="text-2xl font-bold tracking-tight text-[#171C2C] dark:text-slate-100">
            Add New Category
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
            Create a new category for your store.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/categories')}
            disabled={createCategory.isPending}
            className="cursor-pointer border-gray-200 dark:border-slate-700 disabled:cursor-not-allowed"
          >
            Cancel
          </Button>

          <Button
            type="submit"
            form="create-category-form"
            disabled={createCategory.isPending}
            className="cursor-pointer bg-[#171C2C] text-white hover:bg-[#252D43] disabled:cursor-not-allowed"
          >
            {createCategory.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <FolderTree className="mr-2 h-4 w-4" />
                Create Category
              </>
            )}
          </Button>
        </div>
      </div>

      <form
        id="create-category-form"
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
                Enter the basic details of your category.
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
                  {selectedName.length}/20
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
                Upload an image to represent this category.
              </p>
            </div>

            {!preview ? (
              <label className="flex min-h-[190px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/70 dark:bg-slate-800/60 px-4 py-8 text-center transition hover:border-[#C49A5A] hover:bg-[#C49A5A]/5">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#C49A5A]/10 text-[#C49A5A]">
                  <Upload size={22} />
                </div>

                <span className="text-sm font-semibold text-[#171C2C] dark:text-slate-100">
                  Click to upload category image
                </span>

                <span className="mt-1 text-xs text-gray-500 dark:text-slate-400">
                  PNG, JPG, WEBP
                </span>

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
            ) : (
              <div className="relative mx-auto max-w-sm overflow-hidden rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800">
                <img
                  src={preview}
                  alt="Category preview"
                  className="aspect-video w-full object-cover"
                />

                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute right-3 top-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white dark:bg-slate-900 text-red-500 shadow transition hover:bg-red-50 dark:hover:bg-red-950/40"
                  aria-label="Remove category image"
                >
                  <X size={16} />
                </button>

                <div className="flex items-center gap-2 px-3 py-3 text-sm text-gray-600 dark:text-slate-300">
                  <ImagePlus size={16} className="text-[#C49A5A]" />
                  Image selected
                </div>
              </div>
            )}

            {errors.file && <p className={errorClass}>{errors.file.message}</p>}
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
                    alt="Category"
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
                    {selectedName.trim() || 'Not specified'}
                  </p>
                </div>
              </div>

              <div className="border-t border-gray-100 dark:border-slate-800 pt-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 dark:text-slate-400">
                    Image
                  </span>
                  <span className="font-medium text-[#171C2C] dark:text-slate-100">
                    {preview ? 'Selected' : 'Not selected'}
                  </span>
                </div>
              </div>
            </div>
          </Card>

          {errorMessage && (
            <div className="rounded-xl border border-red-200 bg-red-50 dark:border-red-900/60 dark:bg-red-950/30 p-4">
              <p className="text-sm font-medium text-red-700 dark:text-red-300">
                Category creation failed
              </p>

              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                {errorMessage}
              </p>
            </div>
          )}

          <Button
            type="submit"
            form="create-category-form"
            disabled={createCategory.isPending}
            className="h-12 w-full cursor-pointer bg-[#171C2C] text-white hover:bg-[#252D43] disabled:cursor-not-allowed"
          >
            {createCategory.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating Category...
              </>
            ) : (
              'Create Category'
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
