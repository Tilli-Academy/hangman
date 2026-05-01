/**
 * Interactive keyboard component
 * Shows A-Z letters as clickable buttons
 */
import React from 'react';

interface KeyboardProps {
  guessedLetters: string[];
  onLetterClick: (letter: string) => void;
  disabled: boolean;
}

const Keyboard: React.FC<KeyboardProps> = ({
  guessedLetters,
  onLetterClick,
  disabled,
}) => {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz'.split('');

  const rows = [
    alphabet.slice(0, 9),
    alphabet.slice(9, 18),
    alphabet.slice(18, 26),
  ];

  const isGuessed = (letter: string) => guessedLetters.includes(letter);

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white shadow-lg border-t border-gray-200 z-40">
      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="keyboard space-y-2">
          {rows.map((row, rowIndex) => (
            <div key={rowIndex} className="flex justify-center gap-2">
              {row.map((letter) => (
                <button
                  key={letter}
                  onClick={() => onLetterClick(letter)}
                  disabled={disabled || isGuessed(letter)}
                  className={`
                    w-10 h-10 rounded font-bold uppercase transition
                    ${
                      isGuessed(letter)
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-primary-500 text-white hover:bg-primary-600 active:bg-primary-700'
                    }
                    ${disabled && !isGuessed(letter) ? 'opacity-50 cursor-not-allowed' : ''}
                  `}
                >
                  {letter}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Keyboard;
