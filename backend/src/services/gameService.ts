import { v4 as uuidv4 } from 'uuid';
import { query, queryOne } from '../db/pool';
import { DbGame, DbWord } from '../types/database';
import { HttpError } from '../utils/errors';
import {
  GameEngine,
  InvalidGuessError,
  DuplicateGuessError,
  GameOverError,
} from '../core/gameEngine';
import { getRandomWord, getWordById } from './wordService';
import { config } from '../config';

export async function startGameAnonymous(
  difficulty: string = 'medium',
  category?: string,
): Promise<DbGame> {
  const word = await getRandomWord(difficulty, category);

  const engine = new GameEngine(word.word, config.maxAttempts);
  const initialDisplay = engine.getDisplay();

  const gameId = uuidv4();
  const game = await queryOne<DbGame>(
    `INSERT INTO games (id, user_id, word_id, status, difficulty, max_attempts, attempts_used, current_display, guessed_letters, score, hint_used, time_started)
     VALUES ($1, NULL, $2, 'in_progress', $3, $4, 0, $5, $6, 0, false, NOW())
     RETURNING *`,
    [gameId, word.id, difficulty, config.maxAttempts, initialDisplay, []],
  );

  return game!;
}

export async function makeGuessAnonymous(
  gameId: string,
  letter: string,
): Promise<Record<string, any>> {
  const game = await queryOne<DbGame>(
    'SELECT * FROM games WHERE id = $1',
    [gameId],
  );

  if (!game) {
    throw new HttpError(404, 'Game not found');
  }

  if (game.status !== 'in_progress') {
    throw new HttpError(400, `Game is already ${game.status}`);
  }

  const word = await getWordById(game.word_id);
  if (!word) {
    throw new HttpError(404, 'Word not found');
  }

  // Reconstruct game engine with current state
  const engine = new GameEngine(word.word, game.max_attempts);
  engine.guessedLetters = new Set(game.guessed_letters || []);
  engine.attemptsUsed = game.attempts_used;

  // Process guess
  let guessResult;
  try {
    guessResult = engine.guess(letter);
  } catch (e: any) {
    if (e instanceof InvalidGuessError || e instanceof DuplicateGuessError || e instanceof GameOverError) {
      throw new HttpError(400, e.message);
    }
    throw e;
  }

  // Record guess
  const guessNumber = (game.guessed_letters || []).length + 1;
  await query(
    `INSERT INTO guesses (game_id, letter, is_correct, guess_number, guessed_at)
     VALUES ($1, $2, $3, $4, NOW())`,
    [game.id, letter.toLowerCase(), guessResult.is_correct, guessNumber],
  );

  // Update game state
  let status = game.status;
  let timeCompleted = null;
  let durationSeconds = null;

  if (guessResult.is_won) {
    status = 'won';
    timeCompleted = new Date();
    durationSeconds = Math.floor((timeCompleted.getTime() - new Date(game.time_started).getTime()) / 1000);
  } else if (guessResult.is_lost) {
    status = 'lost';
    timeCompleted = new Date();
    durationSeconds = Math.floor((timeCompleted.getTime() - new Date(game.time_started).getTime()) / 1000);
  }

  await query(
    `UPDATE games
     SET guessed_letters = $1, attempts_used = $2, current_display = $3,
         status = $4, time_completed = $5, duration_seconds = $6
     WHERE id = $7`,
    [
      guessResult.guessed_letters,
      guessResult.attempts_used,
      guessResult.current_display,
      status,
      timeCompleted,
      durationSeconds,
      game.id,
    ],
  );

  return {
    letter: guessResult.letter,
    is_correct: guessResult.is_correct,
    current_display: guessResult.current_display,
    guessed_letters: guessResult.guessed_letters,
    attempts_left: guessResult.attempts_left,
    attempts_used: guessResult.attempts_used,
    status,
    game_over: guessResult.is_won || guessResult.is_lost,
    revealed_word: (guessResult.is_won || guessResult.is_lost) ? word.word : '',
  };
}

export async function getHintAnonymous(
  gameId: string,
): Promise<Record<string, any>> {
  const game = await queryOne<DbGame>(
    'SELECT * FROM games WHERE id = $1',
    [gameId],
  );

  if (!game) {
    throw new HttpError(404, 'Game not found');
  }

  if (game.status !== 'in_progress') {
    throw new HttpError(400, `Cannot get hint - game is already ${game.status}`);
  }

  if (game.hint_used) {
    throw new HttpError(400, 'Hint already used for this game');
  }

  const word = await getWordById(game.word_id);
  if (!word) {
    throw new HttpError(404, 'Word not found');
  }

  // Find unguessed letters in the word
  const wordLetters = new Set(word.word.toLowerCase().split(''));
  const guessedLettersSet = new Set(game.guessed_letters || []);
  const unguessedLetters = [...wordLetters].filter(l => !guessedLettersSet.has(l));

  if (unguessedLetters.length === 0) {
    throw new HttpError(400, 'All letters have already been guessed');
  }

  // Pick a random unguessed letter
  const revealedLetter = unguessedLetters[Math.floor(Math.random() * unguessedLetters.length)];

  // Reconstruct game engine with current state
  const engine = new GameEngine(word.word, game.max_attempts);
  engine.guessedLetters = new Set(game.guessed_letters || []);
  engine.attemptsUsed = game.attempts_used;

  // Process the hint as a guess
  const guessResult = engine.guess(revealedLetter);

  // Update game state
  let status = game.status;
  let timeCompleted = null;
  let durationSeconds = null;

  if (guessResult.is_won) {
    status = 'won';
    timeCompleted = new Date();
    durationSeconds = Math.floor((timeCompleted.getTime() - new Date(game.time_started).getTime()) / 1000);
  }

  await query(
    `UPDATE games
     SET guessed_letters = $1, current_display = $2, hint_used = true,
         status = $3, time_completed = $4, duration_seconds = $5
     WHERE id = $6`,
    [
      guessResult.guessed_letters,
      guessResult.current_display,
      status,
      timeCompleted,
      durationSeconds,
      game.id,
    ],
  );

  return {
    revealed_letter: revealedLetter.toUpperCase(),
    category: word.category,
    current_display: guessResult.current_display,
    guessed_letters: guessResult.guessed_letters,
    hint_used: true,
    game_won: guessResult.is_won,
    revealed_word: guessResult.is_won ? word.word : '',
  };
}

export async function getGameAnonymous(gameId: string): Promise<DbGame | null> {
  return queryOne<DbGame>('SELECT * FROM games WHERE id = $1', [gameId]);
}

