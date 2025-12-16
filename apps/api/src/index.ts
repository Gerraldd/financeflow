import express from 'express';
import cors from 'cors';
import 'dotenv/config';

import { env } from './config';
import { errorHandler } from './middleware';
import routes from './routes';

const app = express();

// CORS configuration
app.use(
    cors({
        origin: env.FRONTEND_URL,
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
    })
);

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API routes
app.use('/api', routes);

// Global error handler
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Not found',
    });
});

// Start server
const PORT = env.PORT;

app.listen(PORT, () => {
    console.log(`
  🚀 FinanceFlow API Server
  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  🌐 Server:     http://localhost:${PORT}
  📦 API:        http://localhost:${PORT}/api
  🔐 Auth:       http://localhost:${PORT}/api/auth
  💚 Health:     http://localhost:${PORT}/api/health
  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  📝 Environment: ${env.NODE_ENV}
  `);
});

export default app;
