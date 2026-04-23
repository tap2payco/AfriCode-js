/**
 * Demo API — Auth Schemas
 */
import { z } from 'zod';

export const loginSchema = z.object({
    email: z.string().min(1, 'Email is required').email('Invalid email format'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const registerSchema = z.object({
    email: z.string().min(1, 'Email is required').email('Invalid email format'),
    username: z.string()
        .min(3, 'Username must be at least 3 characters')
        .max(30, 'Username must be under 30 characters')
        .regex(/^[a-zA-Z0-9_-]+$/, 'Username may only contain letters, numbers, hyphens, underscores'),
    password: z.string()
        .min(8, 'Password must be at least 8 characters')
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must include uppercase, lowercase, and a number'),
    full_name: z.string().min(2).max(100).optional(),
});
