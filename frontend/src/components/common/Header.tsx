/**
 * Header component - Simplified without authentication
 */
import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Header: React.FC = () => {
  const location = useLocation();
  const isHomePage = location.pathname === '/';

  return (
    <header className="bg-primary-600 text-white shadow-lg">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold hover:text-primary-100 transition">
            Hangman Game
          </Link>

          <nav className="flex items-center space-x-6">
            {!isHomePage && (
              <Link
                to="/"
                className="hover:text-primary-100 transition"
              >
                Main Menu
              </Link>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
