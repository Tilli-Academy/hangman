/**
 * Hangman SVG drawing component
 * Shows hangman stages based on wrong guesses
 */
import React from 'react';

interface HangmanProps {
  wrongGuesses: number;
}

const Hangman: React.FC<HangmanProps> = ({ wrongGuesses }) => {
  return (
    <svg
      className="hangman-svg"
      width="300"
      height="300"
      viewBox="0 0 300 300"
    >
      {/* Gallows */}
      <line x1="20" y1="280" x2="180" y2="280" stroke="#8B4513" strokeWidth="4" />
      <line x1="50" y1="280" x2="50" y2="20" stroke="#8B4513" strokeWidth="4" />
      <line x1="50" y1="20" x2="150" y2="20" stroke="#8B4513" strokeWidth="4" />
      <line x1="150" y1="20" x2="150" y2="50" stroke="#8B4513" strokeWidth="4" />

      {/* Head - 1 wrong guess */}
      {wrongGuesses >= 1 && (
        <circle
          cx="150"
          cy="70"
          r="20"
          fill="none"
          stroke="#333"
          strokeWidth="3"
        />
      )}

      {/* Body - 2 wrong guesses */}
      {wrongGuesses >= 2 && (
        <line x1="150" y1="90" x2="150" y2="150" stroke="#333" strokeWidth="3" />
      )}

      {/* Left arm - 3 wrong guesses */}
      {wrongGuesses >= 3 && (
        <line x1="150" y1="110" x2="120" y2="130" stroke="#333" strokeWidth="3" />
      )}

      {/* Right arm - 4 wrong guesses */}
      {wrongGuesses >= 4 && (
        <line x1="150" y1="110" x2="180" y2="130" stroke="#333" strokeWidth="3" />
      )}

      {/* Left leg - 5 wrong guesses */}
      {wrongGuesses >= 5 && (
        <line x1="150" y1="150" x2="130" y2="190" stroke="#333" strokeWidth="3" />
      )}

      {/* Right leg - 6 wrong guesses (game over) */}
      {wrongGuesses >= 6 && (
        <line x1="150" y1="150" x2="170" y2="190" stroke="#333" strokeWidth="3" />
      )}

      {/* Face details when game is lost */}
      {wrongGuesses >= 6 && (
        <>
          {/* Eyes (X marks) */}
          <line x1="142" y1="65" x2="147" y2="70" stroke="#333" strokeWidth="2" />
          <line x1="147" y1="65" x2="142" y2="70" stroke="#333" strokeWidth="2" />
          <line x1="153" y1="65" x2="158" y2="70" stroke="#333" strokeWidth="2" />
          <line x1="158" y1="65" x2="153" y2="70" stroke="#333" strokeWidth="2" />
          {/* Frown */}
          <path
            d="M 140 78 Q 150 75 160 78"
            fill="none"
            stroke="#333"
            strokeWidth="2"
          />
        </>
      )}
    </svg>
  );
};

export default Hangman;
