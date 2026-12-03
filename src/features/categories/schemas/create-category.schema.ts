import { z } from 'zod';

export const createCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Category name must be at least 2 characters')
    .max(20, 'Category name must not exceed 20 characters'),

  file: z
    .instanceof(File, { message: 'Category image is required' })
    .refine(
      file => file.type.startsWith('image/'),
      'Please select a valid image file'
    )
});

export type CreateCategoryInput = z.input<typeof createCategorySchema>;
export type CreateCategoryData = z.output<typeof createCategorySchema>;
