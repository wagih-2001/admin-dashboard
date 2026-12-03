import { z } from 'zod';

export const couponSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(3, 'Code must be at least 3 characters')
      .max(30, 'Code cannot exceed 30 characters')
      .transform(value => value.toUpperCase()),

    discountPercentage: z
      .number()
      .int('Discount must be an integer')
      .min(1, 'Discount must be at least 1%')
      .max(100, 'Discount cannot exceed 100%'),

    usageLimit: z
      .number()
      .int('Usage limit must be an integer')
      .min(1, 'Usage limit must be at least 1')
      .optional(),

    startDate: z.string().min(1, 'Start date is required'),

    expiryDate: z.string().min(1, 'Expiry date is required'),

    isActive: z.boolean()
  })
  .refine(
    data =>
      new Date(data.expiryDate).getTime() > new Date(data.startDate).getTime(),
    {
      message: 'Expiry date must be after start date',
      path: ['expiryDate']
    }
  );

export type CouponSchemaValues = z.infer<typeof couponSchema>;
