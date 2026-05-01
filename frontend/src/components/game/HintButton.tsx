/**
 * Hint button component
 * Reveals a random unguessed letter
 */
import React, { useState } from 'react';

interface HintButtonProps {
  gameId: string;
  hintUsed: boolean;
  onHintReceived: (
    revealedLetter: string,
    category: string,
    currentDisplay: string,
    guessedLetters: string[],
    gameWon: boolean,
    revealedWord: string
  ) => void;
  disabled?: boolean;
}

const HintButton: React.FC<HintButtonProps> = ({
  gameId,
  hintUsed,
  onHintReceived,
  disabled = false,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGetHint = async () => {
    if (hintUsed || disabled) return;

    setLoading(true);
    setError(null);

    try {
      const { gameService } = await import('../../services/gameService');
      const response = await gameService.getHint(gameId);

      onHintReceived(
        response.revealed_letter,
        response.category,
        response.current_display,
        response.guessed_letters,
        response.game_won,
        response.revealed_word
      );
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.detail || 'Failed to get hint. Please try again.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="hint-section">
      {!hintUsed && (
        <button
          onClick={handleGetHint}
          disabled={disabled || loading || hintUsed}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all ${
            disabled || loading || hintUsed
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-yellow-500 text-white hover:bg-yellow-600 shadow-md hover:shadow-lg'
          }`}
          title="Reveal a random letter (one use only)"
        >
          <span className="text-xl">💡</span>
          {loading ? 'Getting Hint...' : 'Get Hint'}
        </button>
      )}

      {hintUsed && (
        <div className="text-sm text-gray-500 italic">
          💡 Hint already used
        </div>
      )}

      {error && (
        <div className="mt-2 p-2 bg-red-100 text-red-700 rounded text-sm">
          {error}
        </div>
      )}
    </div>
  );
};

export default HintButton;
