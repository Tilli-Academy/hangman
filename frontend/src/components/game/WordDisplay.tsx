/**
 * Word display component
 * Shows the word with blanks for unguessed letters
 */
import React from 'react';

interface WordDisplayProps {
  display: string;
}

const WordDisplay: React.FC<WordDisplayProps> = ({ display }) => {
  const letters = display.split(' ');

  return (
    <div className="word-display flex justify-center gap-2 my-8">
      {letters.map((letter, index) => (
        <div
          key={index}
          className="letter-box w-12 h-16 flex items-center justify-center border-b-4 border-primary-600 text-3xl font-bold text-gray-800"
        >
          {letter}
        </div>
      ))}
    </div>
  );
};

export default WordDisplay;
