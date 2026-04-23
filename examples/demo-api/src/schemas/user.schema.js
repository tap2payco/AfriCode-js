/**
 * Demo API — User Schemas
 */
import { z } from 'zod';

export const updateUserSchema = z.object({
    full_name: z.string().min(2).max(100).optional(),
    role: z.enum(['user', 'admin', 'moderator']).optional(),
});
