import { z } from 'zod';

const optionalText = z
  .string()
  .trim()
  .max(160, 'Use at most 160 characters');

const sortOrderSchema = z.union([
  z.number().int().nonnegative('Sort order must be zero or greater'),
  z
    .string()
    .trim()
    .regex(/^(0|[1-9][0-9]*)$/, 'Enter a non-negative whole number')
    .transform((value) => Number(value)),
]);

export const categoryFormSchema = z.object({
  name: z.string().trim().min(2, 'Enter at least 2 characters').max(120),
  slug: z
    .string()
    .trim()
    .max(160)
    .optional(),
  parentId: z.string().nullable().optional(),
  seoTitle: z
    .string()
    .trim()
    .max(70, 'Use at most 70 characters')
    .optional(),
  metaDescription: optionalText.optional(),
  sortOrder: sortOrderSchema.optional().or(z.literal('')),
});

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;
