import { z } from 'zod';

// User validation schema
export const userSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(50, 'Name is too long'),
  email: z.string().email('Invalid email address'),
  role: z.enum(['admin', 'mod', 'user'], {
    errorMap: () => ({ message: 'Invalid role' }),
  }),
});

export type UserInput = z.infer<typeof userSchema>;

// Update user schema (all fields optional)
export const updateUserSchema = userSchema.partial();

export type UpdateUserInput = z.infer<typeof updateUserSchema>;
