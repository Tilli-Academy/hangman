import { z } from 'zod';

export const GameStartSchema = z.object({
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
  category: z.string().optional(),
});

export const GuessLetterSchema = z.object({
  letter: z.string().length(1).regex(/^[a-zA-Z]$/),
});

export type GameStart = z.infer<typeof GameStartSchema>;
export type GuessLetter = z.infer<typeof GuessLetterSchema>;
