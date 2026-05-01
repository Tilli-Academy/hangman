/**
 * Main game board component
 * Combines all game UI elements
 */
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { AppDispatch, RootState } from '../../store';
import { makeGuess, resetGame, startNewGame, updateGameAfterHint } from '../../store/slices/gameSlice';
import Hangman from './Hangman';
import WordDisplay from './WordDisplay';
import Keyboard from './Keyboard';
import GameStats from './GameStats';
import GameResultModal from './GameResultModal';
import HintButton from './HintButton';
import HintModal from './HintModal';

const GameBoard: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { currentGame, gameResult, loading, error } = useSelector(
    (state: RootState) => state.game
  );

  const [showResult, setShowResult] = useState(false);
  const [revealedLetter, setRevealedLetter] = useState<string | null>(null);
  const [hintCategory, setHintCategory] = useState<string | null>(null);
  const [showHintModal, setShowHintModal] = useState(false);

  useEffect(() => {
    if (!currentGame) {
      navigate('/');
    }
  }, [currentGame, navigate]);

  useEffect(() => {
    if (gameResult?.game_over) {
      setShowResult(true);
    }
  }, [gameResult]);

  const handleLetterClick = async (letter: string) => {
    if (!currentGame || loading) return;

    await dispatch(
      makeGuess({
        gameId: currentGame.id,
        letter,
      })
    );
  };

  const handlePlayAgain = async () => {
    if (!currentGame) return;

    // Store the difficulty before starting new game
    const gameDifficulty = currentGame.difficulty;

    // Close the result modal
    setShowResult(false);

    // Reset hint-related state
    setRevealedLetter(null);
    setHintCategory(null);
    setShowHintModal(false);

    // Start a completely fresh game with the same difficulty
    // This replaces currentGame without setting it to null (avoiding navigation)
    await dispatch(startNewGame(gameDifficulty));
  };

  const handleMainMenu = () => {
    dispatch(resetGame());
    navigate('/');
  };

  const handleHintReceived = (
    letter: string,
    category: string,
    display: string,
    guessedLetters: string[],
    gameWon: boolean,
    revealedWord: string
  ) => {
    // Update the Redux state with hint results
    dispatch(
      updateGameAfterHint({
        revealed_letter: letter,
        current_display: display,
        guessed_letters: guessedLetters,
        game_won: gameWon,
        revealed_word: revealedWord,
      })
    );

    // Show the hint modal with the revealed letter and category
    setRevealedLetter(letter);
    setHintCategory(category);
    setShowHintModal(true);

    // If the hint won the game, show the result modal after a delay
    if (gameWon) {
      setTimeout(() => {
        setShowHintModal(false);
        setShowResult(true);
      }, 2000);
    }
  };

  if (!currentGame) {
    return null;
  }

  const wrongGuesses = currentGame.attempts_used;
  const isGameOver = currentGame.status !== 'in_progress';

  return (
    <>
      {/* Sticky Top Bar */}
      <GameStats
        attemptsLeft={currentGame.attempts_left}
        maxAttempts={currentGame.max_attempts}
        difficulty={currentGame.difficulty}
      />

      {/* Main Content Area - with padding for sticky elements */}
      <div className="pt-16 pb-48 min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 py-6">
          {error && (
            <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
              {error}
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-8">
            {/* Hangman drawing */}
            <div className="flex justify-center items-center bg-white rounded-lg shadow-lg p-6">
              <Hangman wrongGuesses={wrongGuesses} />
            </div>

            {/* Game info */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold mb-4 text-center">
                Guess the Word!
              </h2>
              <WordDisplay display={currentGame.current_display} />

              {/* Hint Button */}
              <div className="flex justify-center mt-4">
                <HintButton
                  gameId={currentGame.id}
                  hintUsed={currentGame.hint_used}
                  onHintReceived={handleHintReceived}
                  disabled={isGameOver}
                />
              </div>

              <div className="text-center mt-6">
                <p className="text-gray-600 mb-2">Guessed Letters:</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {currentGame.guessed_letters.length > 0 ? (
                    currentGame.guessed_letters.map((letter) => (
                      <span
                        key={letter}
                        className="px-2 py-1 bg-gray-200 rounded text-sm uppercase font-semibold"
                      >
                        {letter}
                      </span>
                    ))
                  ) : (
                    <span className="text-gray-400 text-sm">None yet</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Keyboard */}
      <Keyboard
        guessedLetters={currentGame.guessed_letters}
        onLetterClick={handleLetterClick}
        disabled={loading || isGameOver}
      />

      {/* Hint Modal */}
      {showHintModal && revealedLetter && (
        <HintModal
          revealedLetter={revealedLetter}
          category={hintCategory || ''}
          onClose={() => setShowHintModal(false)}
        />
      )}

      {/* Result modal */}
      {showResult && gameResult && (
        <GameResultModal
          isWon={currentGame.status === 'won'}
          word={gameResult.revealed_word || ''}
          onPlayAgain={handlePlayAgain}
          onClose={handleMainMenu}
        />
      )}
    </>
  );
};

export default GameBoard;
