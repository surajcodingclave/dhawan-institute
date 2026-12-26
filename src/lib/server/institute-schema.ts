import { z } from 'zod';
export const instituteSchema = z.object({ name: z.string().trim().min(1).max(200), address: z.string().trim().min(1).max(1000), phone: z.string().max(30).optional(), email: z.union([z.email(), z.literal('')]).optional(), status: z.enum(['Active','Inactive']), students: z.number().int().nonnegative().default(0), staff: z.number().int().nonnegative().default(0) }).strict();
