import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Email không hợp lệ').min(1, 'Email là bắt buộc'),
  password: z.string().min(8, 'Mật khẩu phải có ít nhất 8 ký tự')
});

export type LoginInput = z.infer<typeof loginSchema>;
