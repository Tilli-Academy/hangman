# Hangman Game - Frontend

React + TypeScript frontend for the Hangman game.

## Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run tests
npm test

# Lint
npm run lint

# Format
npm run format
```

## Environment Variables

Create a `.env` file:

```env
VITE_API_BASE_URL=http://localhost:8000
VITE_APP_NAME=Hangman Game
VITE_APP_VERSION=1.0.0
```

## Project Structure

- `src/components/` - React components
  - `game/` - Game UI components
  - `auth/` - Authentication components
  - `common/` - Shared components
- `src/pages/` - Route pages
- `src/store/` - Redux store and slices
- `src/services/` - API service layer
- `src/types/` - TypeScript type definitions
- `src/utils/` - Utility functions
