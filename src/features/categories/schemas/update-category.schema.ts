import { z } from 'zod';

const optionalImageFile = z.preprocess(
  value => {
    if (typeof FileList !== 'undefined' && value instanceof FileList) {
      return value.length > 0 ? value.item(0) : undefined;
    }

    return value;
  },
  z
    .instanceof(File)
    .refine(
      file => file.type.startsWith('image/'),
      'Please select a valid image file'
    )
    .optional()
);

export const updateCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Category name must be at least 2 characters')
    .max(20, 'Category name must not exceed 20 characters'),

  file: optionalImageFile
});

export type UpdateCategoryInput = z.input<typeof updateCategorySchema>;
export type UpdateCategoryData = z.output<typeof updateCategorySchema>;
