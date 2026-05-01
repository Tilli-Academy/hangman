import app from './app';
import { config } from './config';
import { connectRedis, disconnectRedis } from './core/redis';
import { pool } from './db/pool';

async function start() {
  // Connect to Redis
  await connectRedis();
  console.log('Connected to Redis');

  // Start HTTP server
  const server = app.listen(config.port, '0.0.0.0', () => {
    console.log(`Hangman API (Node.js) running on port ${config.port}`);
    console.log(`Environment: ${config.environment}`);
  });

  // Graceful shutdown
  const shutdown = async (signal: string) => {
    console.log(`${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectRedis();
      await pool.end();
      console.log('Shutdown complete');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
