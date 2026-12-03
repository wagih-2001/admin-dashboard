import { z } from 'zod';

export const editBrandSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Brand name must be at least 2 characters')
    .max(20, 'Brand name cannot exceed 20 characters'),

  categories: z.array(z.string()).min(1, 'Please select at least one category'),

  file: z
    .instanceof(File)
    .refine(file => file.type.startsWith('image/'), {
      message: 'Only image files are allowed'
    })
    .optional()
});

export type EditBrandInput = z.input<typeof editBrandSchema>;
export type EditBrandData = z.output<typeof editBrandSchema>;
