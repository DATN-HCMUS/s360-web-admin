import { z } from 'zod';

export const scholarshipStatusSchema = z.enum(['draft', 'pending', 'active', 'expired', 'closed']);

const isValidDateString = (value: string) => !Number.isNaN(new Date(value).getTime());
const isFutureDate = (value: string) => {
  const inputDate = new Date(value);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return inputDate.getTime() > today.getTime();
};

export const scholarshipFormSchema = z.object({
  title: z.string().min(5, 'validation.minLength'),
  company: z.string().optional(),
  description: z.string().min(10, 'validation.minLength'),
  amount: z.coerce.number().positive('validation.minValue'),
  amountCurrency: z.string().optional(),
  deadline: z
    .string()
    .min(1, 'validation.required')
    .refine(isValidDateString, { message: 'Deadline must be valid ISO date' })
    .refine(isFutureDate, { message: 'Deadline must be a future date' }),
  status: scholarshipStatusSchema,
  totalSlots: z.coerce.number().int().min(1, 'validation.minValue'),
  minGPA: z.coerce.number().min(0, 'validation.minValue').max(4, 'validation.maxValue').optional(),
  targetMajors: z.array(z.string()).optional(),
  requirements: z.array(z.string()).optional(),
  benefits: z.array(z.string()).optional()
});

export type ScholarshipFormInput = z.infer<typeof scholarshipFormSchema>;

