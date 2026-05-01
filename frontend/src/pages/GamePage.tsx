/**
 * Game page - active game interface
 */
import React from 'react';
import GameBoard from '../components/game/GameBoard';

const GamePage: React.FC = () => {
  return (
    <div className="container mx-auto px-4">
      <GameBoard />
    </div>
  );
};

export default GamePage;
