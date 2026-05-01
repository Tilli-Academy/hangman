import 'express-async-errors';
import express from 'express';
import cors from 'cors';
import { config } from './config';
import apiRouter from './routes';
import { errorHandler } from './middleware/errorHandler';

const app = express();

// CORS
app.use(cors({
  origin: config.corsOrigins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Body parsing
app.use(express.json());

// Root endpoints
app.get('/health', (_req, res) => {
  res.json({
    status: 'healthy',
    app: config.appName,
    version: config.appVersion,
    environment: config.environment,
  });
});

app.get('/', (_req, res) => {
  res.json({
    message: config.appName,
    version: config.appVersion,
    docs: '/docs',
    health: '/health',
  });
});

// API routes
app.use(config.apiV1Prefix, apiRouter);

// Error handler (must be last)
app.use(errorHandler);

export default app;
