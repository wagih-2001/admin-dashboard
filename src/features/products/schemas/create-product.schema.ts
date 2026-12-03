import { z } from 'zod';

export const createProductSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Product name must be at least 2 characters')
    .max(100, 'Product name cannot exceed 100 characters'),

  description: z
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters')
    .max(500, 'Description cannot exceed 500 characters'),

  price: z
    .string()
    .min(1, 'Price is required')
    .regex(/^\d+(\.\d+)?$/, 'Enter a valid price'),

  stock: z
    .string()
    .min(1, 'Stock is required')
    .regex(/^\d+$/, 'Stock must be a valid whole number'),

  discount: z
    .string()
    .min(1, 'Discount is required')
    .regex(/^\d+(\.\d+)?$/, 'Enter a valid discount')
    .refine(value => Number(value) <= 100, {
      message: 'Discount cannot exceed 100%'
    }),

  category: z.string().min(1, 'Please select a category'),

  brand: z.string().min(1, 'Please select a brand'),

  images: z
    .array(z.instanceof(File))
    .min(1, 'At least one product image is required')
    .max(5, 'You can upload a maximum of 5 images')
    .refine(
      files => files.every(file => file.type.startsWith('image/')),
      'Only image files are allowed'
    )
});

export type CreateProductInput = z.input<typeof createProductSchema>;
export type CreateProductData = z.output<typeof createProductSchema>;
