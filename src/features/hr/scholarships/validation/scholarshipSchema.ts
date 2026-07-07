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
  title: z.string().min(5, 'Tiêu đề phải có ít nhất 5 ký tự'),
  company: z.string().optional(),
  description: z.string().min(10, 'Mô tả phải có ít nhất 10 ký tự'),
  amount: z.coerce.number().positive('Số tiền phải lớn hơn 0'),
  amountCurrency: z.string().optional(),
  deadline: z
    .string()
    .min(1, 'Hạn nộp là bắt buộc')
    .refine(isValidDateString, { message: 'Vui lòng nhập ngày hợp lệ' })
    .refine(isFutureDate, { message: 'Hạn nộp phải ở tương lai' }),
  status: scholarshipStatusSchema,
  totalSlots: z.coerce.number().int().min(1, 'Tổng số suất phải ít nhất là 1'),
  minGPA: z.coerce.number().min(0, 'GPA tối thiểu là 0').max(4, 'GPA không được vượt quá 4').optional(),
  targetMajors: z.array(z.string()).optional(),
  requirements: z.array(z.string()).optional(),
  benefits: z.array(z.string()).optional()
});

export type ScholarshipFormInput = z.infer<typeof scholarshipFormSchema>;
