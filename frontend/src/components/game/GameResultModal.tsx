/**
 * Game result modal (win/loss)
 */
import React from 'react';

interface GameResultModalProps {
  isWon: boolean;
  word: string;
  onPlayAgain: () => void;
  onClose: () => void;
}

const GameResultModal: React.FC<GameResultModalProps> = ({
  isWon,
  word,
  onPlayAgain,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-2xl p-5 w-80 mx-4">
        <div className="text-center">
          {isWon ? (
            <>
              <div className="text-4xl mb-2">🎉</div>
              <h2 className="text-2xl font-bold text-green-600 mb-1">
                Congratulations!
              </h2>
              <p className="text-base text-gray-700 mb-3">You Won!</p>
            </>
          ) : (
            <>
              <div className="text-4xl mb-2">😢</div>
              <h2 className="text-2xl font-bold text-red-600 mb-1">
                Game Over
              </h2>
              <p className="text-base text-gray-700 mb-3">Better luck next time!</p>
            </>
          )}

          <div className="bg-gray-100 rounded p-3 mb-4">
            <p className="text-sm text-gray-600 mb-1">The word was:</p>
            <p className="text-2xl font-bold text-primary-600 uppercase">
              {word}
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={onPlayAgain}
              className="flex-1 bg-primary-600 text-white py-2 px-4 rounded-lg hover:bg-primary-700 transition font-semibold text-sm shadow-md"
            >
              Play Again
            </button>
            <button
              onClick={onClose}
              className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400 transition font-semibold text-sm"
            >
              Main Menu
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameResultModal;
