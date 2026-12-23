const dns = require('node:dns');

dns.setServers(['8.8.8.8', '8.8.4.4']);

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const http = require('http');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const mongoose = require('mongoose');

const { connectDB, disconnectDB } = require('./config/db');
const { initSocket, getAllowedOrigins, isOriginAllowed } = require('./config/socket');
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorMiddleware');

const app = express();
const server = http.createServer(app);

// Security middleware
app.use(helmet());

const allowedOrigins = getAllowedOrigins();
app.use(
  cors({
    origin: (origin, callback) => {
      if (isOriginAllowed(origin, allowedOrigins)) {
        return callback(null, true);
      }
      const err = new Error(`Origin ${origin} not allowed by CORS`);
      err.statusCode = 403;
      return callback(err);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Health check endpoint
app.get('/api/health', (_req, res) => {
  const dbStates = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  res.status(200).json({
    success: true,
    status: 'ok',
    service: 'TaskFlow API',
    database: dbStates[mongoose.connection.readyState] || 'unknown',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// Root info endpoint
app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to the TaskFlow REST API',
    version: '1.0.0',
    health: '/api/health',
  });
});

// Error handling middleware
app.use(notFoundHandler);
app.use(errorHandler);

// Initialize Socket.IO
const io = initSocket(server);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  if (!process.env.JWT_SECRET) {
    console.error('[Startup Error] JWT_SECRET is missing in environment configuration.');
    process.exit(1);
  }

  try {
    await connectDB();
    server.listen(PORT, () => {
      console.log(`[TaskFlow API] Server running on http://localhost:${PORT}`);
      console.log(`[TaskFlow API] Allowed CORS origins: ${allowedOrigins.join(', ')}`);
    });
  } catch (err) {
    console.error(`[Startup Error] Failed to start server: ${err.message}`);
    process.exit(1);
  }
};

// Graceful shutdown
const handleShutdown = async (signal) => {
  console.log(`\n[TaskFlow API] Received ${signal}. Closing server...`);
  server.close(async () => {
    await disconnectDB();
    process.exit(0);
  });
};

if (require.main === module) {
  process.on('SIGINT', () => handleShutdown('SIGINT'));
  process.on('SIGTERM', () => handleShutdown('SIGTERM'));
  startServer();
}

module.exports = { app, server, io, startServer };
