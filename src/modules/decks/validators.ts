import { z } from 'zod';

export const deckSchemas = {
  create: z.object({
    name: z.string().min(1, 'Nome é obrigatório').max(100, 'Nome muito longo'),
    description: z.string().optional(),
    tags: z.array(z.string()).optional(),
    coverImageUrl: z.string().url().optional(),
    parentId: z.number().int().positive().optional(),
    isPublic: z.boolean().optional(),
  }),

  update: z.object({
    name: z.string().min(1).max(100).optional(),
    description: z.string().optional(),
    tags: z.array(z.string()).optional(),
    coverImageUrl: z.string().url().optional(),
    parentId: z.number().int().positive().optional(),
    isPublic: z.boolean().optional(),
  }),
};

export type CreateDeckInput = z.infer<typeof deckSchemas.create>;
export type UpdateDeckInput = z.infer<typeof deckSchemas.update>;
