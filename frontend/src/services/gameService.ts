/**
 * Game service
 */
import api from '../utils/api';
import { Game, GuessResult, HintResponse } from '../types';

export const gameService = {
  async startGame(difficulty: string = 'medium'): Promise<Game> {
    const response = await api.post<Game>('/games/start', { difficulty });
    return response.data;
  },

  async makeGuess(gameId: string, letter: string): Promise<GuessResult> {
    const response = await api.post<GuessResult>(`/games/${gameId}/guess`, {
      letter,
    });
    return response.data;
  },

  async getHint(gameId: string): Promise<HintResponse> {
    const response = await api.post<HintResponse>(`/games/${gameId}/hint`);
    return response.data;
  },
};
