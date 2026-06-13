import { z } from 'zod';

const envSchema = z.object({
  VITE_API_URL: z.string().url('VITE_API_URL phải là một URL hợp lệ (ví dụ: https://api.example.com/api)'),
  VITE_APP_BASE_NAME: z.string().default('/'),
  VITE_APP_TITLE: z.string().default('s360'),
});

const parsed = envSchema.safeParse(import.meta.env);

if (!parsed.success) {
  const issues = parsed.error.issues
    .map((issue) => `  • ${issue.path.join('.')}: ${issue.message}`)
    .join('\n');
  throw new Error(
    `[s360] Biến môi trường không hợp lệ. Kiểm tra file .env của bạn:\n${issues}`,
  );
}

export const env = parsed.data;
