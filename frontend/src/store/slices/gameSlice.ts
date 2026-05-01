/**
 * Game Redux slice
 */
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { Game, GuessResult } from '../../types';
import { gameService } from '../../services/gameService';

interface GameState {
  currentGame: Game | null;
  loading: boolean;
  error: string | null;
  gameResult: GuessResult | null;
}

const initialState: GameState = {
  currentGame: null,
  loading: false,
  error: null,
  gameResult: null,
};

// Async thunks
export const startNewGame = createAsyncThunk(
  'game/startNewGame',
  async (difficulty: string, { rejectWithValue }) => {
    try {
      const game = await gameService.startGame(difficulty);
      return game;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to start game');
    }
  }
);

export const makeGuess = createAsyncThunk(
  'game/makeGuess',
  async ({ gameId, letter }: { gameId: string; letter: string }, { rejectWithValue }) => {
    try {
      const result = await gameService.makeGuess(gameId, letter);
      return result;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to make guess');
    }
  }
);

const gameSlice = createSlice({
  name: 'game',
  initialState,
  reducers: {
    resetGame: (state) => {
      state.currentGame = null;
      state.gameResult = null;
      state.error = null;
    },
    updateGameAfterHint: (state, action) => {
      if (state.currentGame) {
        state.currentGame.current_display = action.payload.current_display;
        state.currentGame.guessed_letters = action.payload.guessed_letters;
        state.currentGame.hint_used = true;
        if (action.payload.game_won) {
          state.currentGame.status = 'won';
          // Set gameResult so the result modal can show the revealed word
          state.gameResult = {
            letter: action.payload.revealed_letter.toLowerCase(),
            is_correct: true,
            current_display: action.payload.current_display,
            guessed_letters: action.payload.guessed_letters,
            attempts_left: state.currentGame.attempts_left,
            attempts_used: state.currentGame.attempts_used,
            status: 'won',
            game_over: true,
            revealed_word: action.payload.revealed_word,
          };
        }
      }
    },
  },
  extraReducers: (builder) => {
    // Start new game
    builder.addCase(startNewGame.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(startNewGame.fulfilled, (state, action) => {
      state.loading = false;
      state.currentGame = action.payload;
      state.gameResult = null;
    });
    builder.addCase(startNewGame.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Make guess
    builder.addCase(makeGuess.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(makeGuess.fulfilled, (state, action) => {
      state.loading = false;
      state.gameResult = action.payload;

      // Update current game state
      if (state.currentGame) {
        state.currentGame.current_display = action.payload.current_display;
        state.currentGame.guessed_letters = action.payload.guessed_letters;
        state.currentGame.attempts_left = action.payload.attempts_left;
        state.currentGame.attempts_used = action.payload.attempts_used;
        state.currentGame.status = action.payload.status as any;
      }
    });
    builder.addCase(makeGuess.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

  },
});

export const { resetGame, updateGameAfterHint } = gameSlice.actions;
export default gameSlice.reducer;
