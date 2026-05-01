export interface DbWord {
  id: number;
  word: string;
  difficulty: string;
  category: string;
  usage_count: number;
  is_active: boolean;
}

export interface DbGame {
  id: string;
  user_id: string | null;
  word_id: number;
  status: string;
  difficulty: string;
  max_attempts: number;
  attempts_used: number;
  guessed_letters: string[];
  current_display: string;
  score: number;
  hint_used: boolean;
  time_started: Date;
  time_completed: Date | null;
  duration_seconds: number | null;
}
