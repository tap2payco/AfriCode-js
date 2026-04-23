/**
 * Demo API — Project Schemas
 */
import { z } from 'zod';

export const createProjectSchema = z.object({
    name: z.string().min(1, 'Project name is required').max(100),
    description: z.string().max(500).optional(),
    repository_url: z.string().url('Must be a valid URL').nullable().optional(),
    tags: z.array(z.string().max(30)).max(10).optional(),
});
