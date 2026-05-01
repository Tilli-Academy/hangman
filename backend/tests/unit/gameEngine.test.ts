import {
  GameEngine,
  InvalidGuessError,
  DuplicateGuessError,
  GameOverError,
} from '../../src/core/gameEngine';

describe('GameEngine', () => {
  describe('initialization', () => {
    it('should initialize with a word and default max attempts', () => {
      const engine = new GameEngine('apple');
      expect(engine.word).toBe('apple');
      expect(engine.maxAttempts).toBe(6);
      expect(engine.attemptsUsed).toBe(0);
      expect(engine.guessedLetters.size).toBe(0);
    });

    it('should initialize with custom max attempts', () => {
      const engine = new GameEngine('test', 10);
      expect(engine.maxAttempts).toBe(10);
    });

    it('should convert word to lowercase', () => {
      const engine = new GameEngine('Apple');
      expect(engine.word).toBe('apple');
    });

    it('should trim whitespace from word', () => {
      const engine = new GameEngine('  apple  ');
      expect(engine.word).toBe('apple');
    });

    it('should throw on empty word', () => {
      expect(() => new GameEngine('')).toThrow('Word cannot be empty');
    });

    it('should throw on whitespace-only word', () => {
      expect(() => new GameEngine('   ')).toThrow('Word cannot be empty');
    });
  });

  describe('getDisplay', () => {
    it('should show all underscores for new game', () => {
      const engine = new GameEngine('apple');
      expect(engine.getDisplay()).toBe('_ _ _ _ _');
    });

    it('should reveal correctly guessed letters', () => {
      const engine = new GameEngine('apple');
      engine.guessedLetters.add('a');
      expect(engine.getDisplay()).toBe('a _ _ _ _');
    });

    it('should reveal multiple occurrences of same letter', () => {
      const engine = new GameEngine('apple');
      engine.guessedLetters.add('p');
      expect(engine.getDisplay()).toBe('_ p p _ _');
    });

    it('should show fully revealed word', () => {
      const engine = new GameEngine('apple');
      for (const l of ['a', 'p', 'l', 'e']) {
        engine.guessedLetters.add(l);
      }
      expect(engine.getDisplay()).toBe('a p p l e');
    });
  });

  describe('guess', () => {
    it('should handle correct guess', () => {
      const engine = new GameEngine('apple');
      const result = engine.guess('a');
      expect(result.is_correct).toBe(true);
      expect(result.letter).toBe('a');
      expect(result.attempts_used).toBe(0);
      expect(result.attempts_left).toBe(6);
    });

    it('should handle incorrect guess', () => {
      const engine = new GameEngine('apple');
      const result = engine.guess('z');
      expect(result.is_correct).toBe(false);
      expect(result.attempts_used).toBe(1);
      expect(result.attempts_left).toBe(5);
    });

    it('should return sorted guessed letters', () => {
      const engine = new GameEngine('apple');
      engine.guess('p');
      const result = engine.guess('a');
      expect(result.guessed_letters).toEqual(['a', 'p']);
    });

    it('should convert uppercase to lowercase', () => {
      const engine = new GameEngine('apple');
      const result = engine.guess('A');
      expect(result.letter).toBe('a');
      expect(result.is_correct).toBe(true);
    });

    it('should throw InvalidGuessError for non-letter', () => {
      const engine = new GameEngine('apple');
      expect(() => engine.guess('1')).toThrow(InvalidGuessError);
    });

    it('should throw InvalidGuessError for multiple characters', () => {
      const engine = new GameEngine('apple');
      expect(() => engine.guess('ab')).toThrow(InvalidGuessError);
    });

    it('should throw DuplicateGuessError for repeated letter', () => {
      const engine = new GameEngine('apple');
      engine.guess('a');
      expect(() => engine.guess('a')).toThrow(DuplicateGuessError);
    });

    it('should throw GameOverError after game is won', () => {
      const engine = new GameEngine('hi');
      engine.guess('h');
      engine.guess('i');
      expect(() => engine.guess('x')).toThrow(GameOverError);
    });

    it('should throw GameOverError after game is lost', () => {
      const engine = new GameEngine('apple', 1);
      engine.guess('z');
      expect(() => engine.guess('x')).toThrow(GameOverError);
    });
  });

  describe('win condition', () => {
    it('should detect win when all letters guessed', () => {
      const engine = new GameEngine('hi');
      engine.guess('h');
      const result = engine.guess('i');
      expect(result.is_won).toBe(true);
      expect(result.is_lost).toBe(false);
      expect(result.revealed_word).toBe('hi');
    });

    it('should not be won initially', () => {
      const engine = new GameEngine('apple');
      expect(engine.isWon()).toBe(false);
    });
  });

  describe('loss condition', () => {
    it('should detect loss when max attempts reached', () => {
      const engine = new GameEngine('apple', 2);
      engine.guess('x');
      const result = engine.guess('z');
      expect(result.is_lost).toBe(true);
      expect(result.is_won).toBe(false);
      expect(result.revealed_word).toBe('apple');
    });

    it('should not count correct guesses as attempts', () => {
      const engine = new GameEngine('apple', 2);
      engine.guess('a');
      expect(engine.attemptsUsed).toBe(0);
      expect(engine.isLost()).toBe(false);
    });
  });

  describe('isGameOver', () => {
    it('should return false during active game', () => {
      const engine = new GameEngine('apple');
      expect(engine.isGameOver()).toBe(false);
    });

    it('should return true after win', () => {
      const engine = new GameEngine('hi');
      engine.guess('h');
      engine.guess('i');
      expect(engine.isGameOver()).toBe(true);
    });

    it('should return true after loss', () => {
      const engine = new GameEngine('apple', 1);
      engine.guess('z');
      expect(engine.isGameOver()).toBe(true);
    });
  });

  describe('getState', () => {
    it('should return complete game state', () => {
      const engine = new GameEngine('apple');
      engine.guess('a');
      const state = engine.getState();
      expect(state.word_length).toBe(5);
      expect(state.current_display).toBe('a _ _ _ _');
      expect(state.guessed_letters).toEqual(['a']);
      expect(state.attempts_used).toBe(0);
      expect(state.max_attempts).toBe(6);
      expect(state.is_won).toBe(false);
      expect(state.is_lost).toBe(false);
      expect(state.is_game_over).toBe(false);
      expect(state.revealed_word).toBe('');
    });
  });
});
