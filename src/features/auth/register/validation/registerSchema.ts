import { z } from 'zod';

export const registerSchema = z
  .object({
    fullName: z.string().min(2, 'Ho ten phai co it nhat 2 ky tu').max(100, 'Ho ten qua dai'),
    email: z.string().email('Email khong hop le').min(1, 'Email la bat buoc'),
    password: z.string().min(8, 'Mat khau phai co it nhat 8 ky tu').max(100, 'Mat khau qua dai'),
    confirmPassword: z.string()
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Mat khau xac nhan khong khop',
    path: ['confirmPassword']
  });

export type RegisterInput = z.infer<typeof registerSchema>;

