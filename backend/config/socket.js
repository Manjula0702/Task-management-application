const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

let ioInstance = null;

const DEFAULT_DEV_ORIGINS = ['http://localhost:5173', 'http://localhost:5174'];

const normalizeOrigin = (origin = '') => origin.trim().replace(/\/+$/, '');

const getAllowedOrigins = () => {
  const configured = (process.env.CLIENT_URL || '')
    .split(',')
    .map(normalizeOrigin)
    .filter((origin) => origin && origin !== '*');

  if (process.env.NODE_ENV === 'production') {
    return Array.from(new Set(configured));
  }

  return Array.from(new Set([...DEFAULT_DEV_ORIGINS, ...configured]));
};

const isOriginAllowed = (origin, allowedOrigins = getAllowedOrigins()) => {
  // Allow non-browser clients (e.g., server-to-server, curl, automated tests)
  if (!origin) return true;
  return allowedOrigins.includes(normalizeOrigin(origin));
};

const initSocket = (httpServer) => {
  const allowedOrigins = getAllowedOrigins();

  ioInstance = new Server(httpServer, {
    cors: {
      origin: (origin, callback) => {
        if (isOriginAllowed(origin, allowedOrigins)) {
          return callback(null, true);
        }
        const err = new Error(`Socket.IO origin ${origin} not allowed by CORS`);
        err.statusCode = 403;
        return callback(err);
      },
      credentials: true,
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    },
  });

  // Authenticate every WebSocket connection with JWT
  ioInstance.use(async (socket, next) => {
    try {
      const authToken =
        socket.handshake.auth?.token ||
        (socket.handshake.headers?.authorization?.startsWith('Bearer ')
          ? socket.handshake.headers.authorization.split(' ')[1]
          : null);

      if (!authToken) {
        return next(new Error('Authentication required'));
      }

      const decoded = jwt.verify(authToken, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('_id name email');

      if (!user) {
        return next(new Error('User not found'));
      }

      socket.user = {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
      };
      return next();
    } catch (err) {
      return next(new Error('Invalid or expired authentication token'));
    }
  });

  ioInstance.on('connection', (socket) => {
    const userRoom = `user:${socket.user.id}`;
    socket.join(userRoom);

    if (process.env.NODE_ENV !== 'test') {
      console.log(`[Socket.IO] Connected user ${socket.user.id} (socket: ${socket.id})`);
    }

    socket.on('disconnect', () => {
      if (process.env.NODE_ENV !== 'test') {
        console.log(`[Socket.IO] Disconnected user ${socket.user.id} (socket: ${socket.id})`);
      }
    });
  });

  return ioInstance;
};

const getIO = () => ioInstance;

const emitToUser = (userId, eventName, payload) => {
  if (!ioInstance || !userId) return;
  ioInstance.to(`user:${userId.toString()}`).emit(eventName, payload);
};

module.exports = {
  initSocket,
  getIO,
  emitToUser,
  getAllowedOrigins,
  isOriginAllowed,
};
