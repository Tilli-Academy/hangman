/**
 * TypeScript types and interfaces for the application
 */

export interface Game {
  id: string;
  status: 'in_progress' | 'won' | 'lost' | 'abandoned';
  difficulty: 'easy' | 'medium' | 'hard';
  current_display: string;
  guessed_letters: string[];
  attempts_left: number;
  attempts_used: number;
  max_attempts: number;
  time_started: string;
  time_completed?: string;
  duration_seconds?: number;
  word_length: number;
  hint_used: boolean;
  hint_category?: string;
  hint_first_letter?: string;
}

export interface GuessResult {
  letter: string;
  is_correct: boolean;
  current_display: string;
  guessed_letters: string[];
  attempts_left: number;
  attempts_used: number;
  status: string;
  game_over: boolean;
  revealed_word?: string;
}

export interface HintResponse {
  revealed_letter: string;
  category: string;
  current_display: string;
  guessed_letters: string[];
  hint_used: boolean;
  game_won: boolean;
  revealed_word: string;
}
