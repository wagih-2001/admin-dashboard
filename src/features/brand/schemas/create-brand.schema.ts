import { z } from 'zod';

export const createBrandSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Brand name must be at least 2 characters')
    .max(20, 'Brand name cannot exceed 20 characters'),

  categories: z.array(z.string()).min(1, 'Please select at least one category'),

  file: z.instanceof(File).refine(file => file.type.startsWith('image/'), {
    message: 'Only image files are allowed'
  })
});

export type CreateBrandInput = z.input<typeof createBrandSchema>;
export type CreateBrandData = z.output<typeof createBrandSchema>;
