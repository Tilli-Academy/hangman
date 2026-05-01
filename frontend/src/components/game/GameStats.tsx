/**
 * Game statistics display component with Main Menu button
 */
import React from 'react';
import { useNavigate } from 'react-router-dom';

interface GameStatsProps {
  attemptsLeft: number;
  maxAttempts: number;
  difficulty: string;
}

const GameStats: React.FC<GameStatsProps> = ({
  attemptsLeft,
  maxAttempts,
  difficulty,
}) => {
  const navigate = useNavigate();

  return (
    <div className="fixed top-0 left-0 right-0 bg-white shadow-md z-40 border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Stats Section */}
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2">
              <span className="text-gray-600 text-sm">Difficulty:</span>
              <span className="text-lg font-bold capitalize text-primary-600">
                {difficulty}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-600 text-sm">Attempts:</span>
              <span
                className={`text-lg font-bold ${
                  attemptsLeft <= 2 ? 'text-red-600' : 'text-green-600'
                }`}
              >
                {attemptsLeft} / {maxAttempts}
              </span>
            </div>
            {/* Progress bar */}
            <div className="w-32 bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all ${
                  attemptsLeft <= 2 ? 'bg-red-500' : 'bg-green-500'
                }`}
                style={{ width: `${(attemptsLeft / maxAttempts) * 100}%` }}
              ></div>
            </div>
          </div>

          {/* Main Menu Button */}
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition font-semibold"
          >
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
};

export default GameStats;
