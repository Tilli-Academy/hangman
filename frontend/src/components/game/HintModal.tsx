/**
 * Compact hint modal popup component
 * Displays category and revealed letter
 */
import React from 'react';

interface HintModalProps {
  revealedLetter: string;
  category: string;
  onClose: () => void;
}

const HintModal: React.FC<HintModalProps> = ({ revealedLetter, category, onClose }) => {
  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg shadow-2xl p-4 w-72 mx-4 relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-gray-400 hover:text-gray-600 transition"
          aria-label="Close"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>

        {/* Hint content */}
        <div className="text-center">
          <div className="text-2xl mb-1">💡</div>
          <h2 className="text-base font-bold text-gray-800 mb-1">Hint Revealed!</h2>

          {category && (
            <p className="text-xs text-gray-500 mb-2">
              Category: <span className="capitalize">{category}</span>
            </p>
          )}

          <div className="bg-yellow-50 border border-yellow-400 rounded-lg p-4 mb-3">
            <p className="text-xs font-semibold text-yellow-700 mb-1">Letter Revealed</p>
            <p className="text-4xl font-bold text-yellow-900 uppercase">
              {revealedLetter}
            </p>
          </div>

          <button
            onClick={onClose}
            className="w-full bg-primary-600 text-white py-1.5 px-3 rounded hover:bg-primary-700 transition font-semibold text-sm"
          >
            Continue Playing
          </button>
        </div>
      </div>
    </div>
  );
};

export default HintModal;
