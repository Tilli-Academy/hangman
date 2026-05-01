class GameEngineError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GameEngineError';
  }
}

export class InvalidGuessError extends GameEngineError {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidGuessError';
  }
}

export class DuplicateGuessError extends GameEngineError {
  constructor(message: string) {
    super(message);
    this.name = 'DuplicateGuessError';
  }
}

export class GameOverError extends GameEngineError {
  constructor(message: string) {
    super(message);
    this.name = 'GameOverError';
  }
}

export interface GuessResult {
  letter: string;
  is_correct: boolean;
  current_display: string;
  guessed_letters: string[];
  attempts_left: number;
  attempts_used: number;
  is_won: boolean;
  is_lost: boolean;
  revealed_word: string;
}

export class GameEngine {
  word: string;
  maxAttempts: number;
  guessedLetters: Set<string>;
  attemptsUsed: number;
  private _gameOver: boolean;

  constructor(word: string, maxAttempts: number = 6) {
    if (!word || !word.trim()) {
      throw new Error('Word cannot be empty');
    }
    this.word = word.toLowerCase().trim();
    this.maxAttempts = maxAttempts;
    this.guessedLetters = new Set();
    this.attemptsUsed = 0;
    this._gameOver = false;
  }

  getDisplay(): string {
    const displayChars: string[] = [];
    for (const letter of this.word) {
      if (this.guessedLetters.has(letter)) {
        displayChars.push(letter);
      } else {
        displayChars.push('_');
      }
    }
    return displayChars.join(' ');
  }

  guess(letter: string): GuessResult {
    if (this._gameOver) {
      throw new GameOverError('Game is already finished');
    }

    letter = letter.toLowerCase().trim();
    if (letter.length !== 1 || !/^[a-z]$/.test(letter)) {
      throw new InvalidGuessError('Guess must be a single letter');
    }

    if (this.guessedLetters.has(letter)) {
      throw new DuplicateGuessError(`Letter '${letter}' already guessed`);
    }

    this.guessedLetters.add(letter);

    const isCorrect = this.word.includes(letter);
    if (!isCorrect) {
      this.attemptsUsed++;
    }

    const isWon = this.isWon();
    const isLost = this.isLost();

    if (isWon || isLost) {
      this._gameOver = true;
    }

    return {
      letter,
      is_correct: isCorrect,
      current_display: this.getDisplay(),
      guessed_letters: [...this.guessedLetters].sort(),
      attempts_left: this.maxAttempts - this.attemptsUsed,
      attempts_used: this.attemptsUsed,
      is_won: isWon,
      is_lost: isLost,
      revealed_word: (isWon || isLost) ? this.word : '',
    };
  }

  isWon(): boolean {
    return [...this.word].every(letter => this.guessedLetters.has(letter));
  }

  isLost(): boolean {
    return this.attemptsUsed >= this.maxAttempts;
  }

  isGameOver(): boolean {
    return this._gameOver || this.isWon() || this.isLost();
  }

  getState(): Record<string, any> {
    return {
      word_length: this.word.length,
      current_display: this.getDisplay(),
      guessed_letters: [...this.guessedLetters].sort(),
      attempts_left: this.maxAttempts - this.attemptsUsed,
      attempts_used: this.attemptsUsed,
      max_attempts: this.maxAttempts,
      is_won: this.isWon(),
      is_lost: this.isLost(),
      is_game_over: this.isGameOver(),
      revealed_word: this.isGameOver() ? this.word : '',
    };
  }
}
