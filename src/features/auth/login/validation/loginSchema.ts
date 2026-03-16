import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Email khong hop le').min(1, 'Email la bat buoc'),
  password: z.string().min(8, 'Mat khau phai co it nhat 8 ky tu')
});

export type LoginInput = z.infer<typeof loginSchema>;

