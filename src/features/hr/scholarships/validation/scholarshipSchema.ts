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
  title: z.string().min(5, 'scholarships.validation.titleMin'),
  company: z.string().optional(),
  description: z.string().min(10, 'scholarships.validation.descriptionMin'),
  amount: z.coerce.number().positive('scholarships.validation.amountPositive'),
  amountCurrency: z.string().optional(),
  deadline: z
    .string()
    .min(1, 'scholarships.validation.deadlineRequired')
    .refine(isValidDateString, { message: 'scholarships.validation.deadlineInvalid' })
    .refine(isFutureDate, { message: 'scholarships.validation.deadlineFuture' }),
  status: scholarshipStatusSchema,
  totalSlots: z.coerce.number().int().min(1, 'scholarships.validation.slotsMin'),
  minGPA: z.coerce.number().min(0, 'scholarships.validation.gpaMin').max(4, 'scholarships.validation.gpaMax').optional(),
  targetMajors: z.array(z.string()).optional(),
  requirements: z.array(z.string()).optional(),
  benefits: z.array(z.string()).optional()
});

export type ScholarshipFormInput = z.infer<typeof scholarshipFormSchema>;
