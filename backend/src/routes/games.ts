import { Router, Request, Response } from 'express';
import { validate } from '../middleware/validate';
import { GameStartSchema, GuessLetterSchema } from '../schemas/game';
import { HttpError } from '../utils/errors';
import {
  startGameAnonymous,
  makeGuessAnonymous,
  getHintAnonymous,
  getGameAnonymous,
} from '../services/gameService';
import { DbGame } from '../types/database';

const router = Router();

function serializeGameResponse(game: DbGame) {
  const currentDisplay = game.current_display || '';
  return {
    id: game.id,
    status: game.status,
    difficulty: game.difficulty,
    current_display: currentDisplay,
    guessed_letters: game.guessed_letters || [],
    attempts_left: game.max_attempts - game.attempts_used,
    attempts_used: game.attempts_used,
    max_attempts: game.max_attempts,
    time_started: game.time_started,
    time_completed: game.time_completed,
    duration_seconds: game.duration_seconds,
    word_length: currentDisplay.replace(/ /g, '').length,
    hint_used: game.hint_used,
    hint_category: null,
    hint_first_letter: null,
  };
}

// POST /games/start
router.post('/start', validate(GameStartSchema), async (req: Request, res: Response) => {
  const game = await startGameAnonymous(req.body.difficulty, req.body.category);
  res.status(201).json(serializeGameResponse(game));
});

// POST /games/:id/guess
router.post('/:id/guess', validate(GuessLetterSchema), async (req: Request, res: Response) => {
  const gameId = req.params.id as string;
  const result = await makeGuessAnonymous(gameId, req.body.letter);
  res.json(result);
});

// POST /games/:id/hint
router.post('/:id/hint', async (req: Request, res: Response) => {
  const gameId = req.params.id as string;
  const result = await getHintAnonymous(gameId);
  res.json(result);
});

// GET /games/:id
router.get('/:id', async (req: Request, res: Response) => {
  const gameId = req.params.id as string;
  const game = await getGameAnonymous(gameId);
  if (!game) {
    throw new HttpError(404, 'Game not found');
  }
  res.json(serializeGameResponse(game));
});

export default router;
