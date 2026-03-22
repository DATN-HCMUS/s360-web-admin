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
  title: z.string().min(5, 'Title must be at least 5 characters'),
  company: z.string().optional(),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  amount: z.coerce.number().positive('Amount must be greater than 0'),
  amountCurrency: z.string().optional(),
  deadline: z
    .string()
    .min(1, 'Deadline is required')
    .refine(isValidDateString, { message: 'Please enter a valid date' })
    .refine(isFutureDate, { message: 'Deadline must be in the future' }),
  status: scholarshipStatusSchema,
  totalSlots: z.coerce.number().int().min(1, 'Total slots must be at least 1'),
  minGPA: z.coerce.number().min(0, 'GPA must be at least 0').max(4, 'GPA cannot exceed 4').optional(),
  targetMajors: z.array(z.string()).optional(),
  requirements: z.array(z.string()).optional(),
  benefits: z.array(z.string()).optional()
});

export type ScholarshipFormInput = z.infer<typeof scholarshipFormSchema>;
