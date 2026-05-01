/**
 * Home page - game start screen (no authentication)
 */
import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { AppDispatch, RootState } from '../store';
import { startNewGame } from '../store/slices/gameSlice';

const HomePage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state: RootState) => state.game);

  const [difficulty, setDifficulty] = useState<string>('medium');
  const [howToPlayOpen, setHowToPlayOpen] = useState(false);
  const [howToWinOpen, setHowToWinOpen] = useState(false);

  const handleStartGame = async () => {
    const result = await dispatch(startNewGame(difficulty));
    if (startNewGame.fulfilled.match(result)) {
      navigate('/game');
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Welcome section */}
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold text-gray-800 mb-4">
          Welcome to Hangman Game!
        </h1>
        <p className="text-xl text-gray-600">
          Ready to play? Choose your difficulty and start guessing!
        </p>
      </div>

      {/* Game start card */}
      <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
        <h2 className="text-2xl font-bold mb-6 text-center">Start New Game</h2>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
            {error}
          </div>
        )}

        {/* Difficulty selection */}
        <div className="mb-8">
          <label className="block text-gray-700 font-semibold mb-4 text-center">
            Select Difficulty:
          </label>
          <div className="grid grid-cols-3 gap-4">
            <button
              onClick={() => setDifficulty('easy')}
              className={`p-4 rounded-lg border-2 transition ${
                difficulty === 'easy'
                  ? 'border-green-500 bg-green-50'
                  : 'border-gray-300 hover:border-green-300'
              }`}
            >
              <div className="font-bold text-green-600 mb-1">Easy</div>
              <div className="text-sm text-gray-600">3-4 letters</div>
            </button>

            <button
              onClick={() => setDifficulty('medium')}
              className={`p-4 rounded-lg border-2 transition ${
                difficulty === 'medium'
                  ? 'border-yellow-500 bg-yellow-50'
                  : 'border-gray-300 hover:border-yellow-300'
              }`}
            >
              <div className="font-bold text-yellow-600 mb-1">Medium</div>
              <div className="text-sm text-gray-600">5-6 letters</div>
            </button>

            <button
              onClick={() => setDifficulty('hard')}
              className={`p-4 rounded-lg border-2 transition ${
                difficulty === 'hard'
                  ? 'border-red-500 bg-red-50'
                  : 'border-gray-300 hover:border-red-300'
              }`}
            >
              <div className="font-bold text-red-600 mb-1">Hard</div>
              <div className="text-sm text-gray-600">7+ letters</div>
            </button>
          </div>
        </div>

        {/* Start button */}
        <button
          onClick={handleStartGame}
          disabled={loading}
          className="w-full bg-primary-600 text-white py-4 px-6 rounded-lg hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition text-xl font-bold"
        >
          {loading ? 'Starting Game...' : 'Start Game'}
        </button>
      </div>

      {/* Collapsible Instructions */}
      <div className="space-y-3">
        {/* How to Play Hangman */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <button
            onClick={() => setHowToPlayOpen(!howToPlayOpen)}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition"
          >
            <span className="font-semibold text-gray-800 text-left">
              How to Play Hangman
            </span>
            <svg
              className={`w-5 h-5 text-gray-600 transition-transform duration-300 ${
                howToPlayOpen ? 'rotate-90' : ''
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
          <div
            className={`overflow-hidden transition-all duration-300 ${
              howToPlayOpen ? 'max-h-96' : 'max-h-0'
            }`}
          >
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
              <ul className="space-y-2 text-gray-700 text-sm">
                <li className="flex items-start">
                  <span className="text-primary-600 mr-2">•</span>
                  <span>Guess letters one at a time</span>
                </li>
                <li className="flex items-start">
                  <span className="text-primary-600 mr-2">•</span>
                  <span>Each correct guess reveals the letter in the word</span>
                </li>
                <li className="flex items-start">
                  <span className="text-primary-600 mr-2">•</span>
                  <span>Each wrong guess adds a part to the hangman</span>
                </li>
                <li className="flex items-start">
                  <span className="text-primary-600 mr-2">•</span>
                  <span>You have limited attempts to guess the word</span>
                </li>
                <li className="flex items-start">
                  <span className="text-primary-600 mr-2">•</span>
                  <span>Use your one-time hint to reveal a random letter</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* How to Win at Hangman */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <button
            onClick={() => setHowToWinOpen(!howToWinOpen)}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition"
          >
            <span className="font-semibold text-gray-800 text-left">
              How to Win at Hangman
            </span>
            <svg
              className={`w-5 h-5 text-gray-600 transition-transform duration-300 ${
                howToWinOpen ? 'rotate-90' : ''
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
          <div
            className={`overflow-hidden transition-all duration-300 ${
              howToWinOpen ? 'max-h-96' : 'max-h-0'
            }`}
          >
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
              <ul className="space-y-2 text-gray-700 text-sm">
                <li className="flex items-start">
                  <span className="text-primary-600 mr-2">•</span>
                  <span>Guess all letters before attempts run out</span>
                </li>
                <li className="flex items-start">
                  <span className="text-primary-600 mr-2">•</span>
                  <span>Use your one hint carefully when needed</span>
                </li>
                <li className="flex items-start">
                  <span className="text-primary-600 mr-2">•</span>
                  <span>Start with common letters like vowels (A, E, I, O, U)</span>
                </li>
                <li className="flex items-start">
                  <span className="text-primary-600 mr-2">•</span>
                  <span>Guess common consonants like R, S, T, and L</span>
                </li>
                <li className="flex items-start">
                  <span className="text-primary-600 mr-2">•</span>
                  <span>Make smart guesses to save your remaining attempts</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
