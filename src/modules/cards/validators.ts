import { z } from 'zod';

export const cardSchemas = {
  create: z.object({
    deckId: z.number().int().positive('Deck ID deve ser positivo'),
    front: z.string().min(1, 'Front é obrigatório'),
    back: z.string().min(1, 'Back é obrigatório'),
    word: z.string().optional(),
    translation: z.string().optional(),
    ipa: z.string().optional(),
    audioUrl: z.string().url().optional(),
    imageUrl: z.string().url().optional(),
    examples: z.array(z.string()).optional(),
    notes: z.string().optional(),
    tags: z.array(z.string()).optional(),
    difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
  }),

  update: z.object({
    front: z.string().min(1).optional(),
    back: z.string().min(1).optional(),
    word: z.string().optional(),
    translation: z.string().optional(),
    ipa: z.string().optional(),
    audioUrl: z.string().url().optional(),
    imageUrl: z.string().url().optional(),
    examples: z.array(z.string()).optional(),
    notes: z.string().optional(),
    tags: z.array(z.string()).optional(),
    difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
  }),
};

export type CreateCardInput = z.infer<typeof cardSchemas.create>;
export type UpdateCardInput = z.infer<typeof cardSchemas.update>;
