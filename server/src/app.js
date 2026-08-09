import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import connectDB from './config/db.js';
import { setIO } from './socket.js';

// Route Imports
import authRoutes from './routes/authRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import noteRoutes from './routes/noteRoutes.js';
import announcementRoutes from './routes/announcementRoutes.js';
import queryRoutes from './routes/queryRoutes.js';
import assignmentRoutes from './routes/assignmentRoutes.js';
import pollRoutes from './routes/pollRoutes.js';
import eventRoutes from './routes/eventRoutes.js';
import lostFoundRoutes from './routes/lostFoundRoutes.js';
import complaintRoutes from './routes/complaintRoutes.js';
import resourceRoutes from './routes/resourceRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import feedbackRoutes from './routes/feedbackRoutes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Express & HTTP Server
export const app = express();
export const server = http.createServer(app);

// Connect to Database
connectDB();

// Initialize Socket.IO
export const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
  // Use polling first for Render free-tier reliability, then upgrade to websocket
  transports: ['polling', 'websocket'],
  // Keep connections alive on Render (prevents idle disconnects)
  pingInterval: 10000,   // Send ping every 10s to keep connection alive
  pingTimeout: 30000,    // Wait 30s before considering connection dead
  upgradeTimeout: 15000, // Allow 15s for polling→websocket upgrade
});

setIO(io);

io.on('connection', (socket) => {
  console.log(`🔌 Client connected to Socket.IO: ${socket.id}`);

  socket.on('join_division', (divisionId) => {
    const dId = String(divisionId?._id || divisionId || '');
    if (dId && dId !== 'undefined' && dId !== '[object Object]') {
      socket.join(`division_${dId}`);
      console.log(`Socket ${socket.id} joined division_${dId}`);
    }
  });

  // ── Chat rooms ──────────────────────────────────────────────
  socket.on('join_division_chat', (divisionId) => {
    const dId = String(divisionId?._id || divisionId || '');
    if (dId && dId !== 'undefined' && dId !== '[object Object]') {
      socket.join(`division_chat_${dId}`);
      console.log(`Socket ${socket.id} joined division_chat_${dId}`);
    }
  });

  socket.on('join_user', (userId) => {
    const uId = String(userId?._id || userId || '');
    if (uId && uId !== 'undefined' && uId !== '[object Object]') {
      socket.join(`user_${uId}`);
      console.log(`Socket ${socket.id} joined user_${uId}`);
    }
  });

  socket.on('join_private_chat', ({ divisionId, channelType, participantIds }) => {
    const dId = String(divisionId?._id || divisionId || '');
    if (participantIds && Array.isArray(participantIds) && participantIds.length) {
      const sortedIds = participantIds.map((id) => String(id?._id || id)).sort().join('_');
      const roomKey = `private_chat_${dId}_${channelType}_${sortedIds}`;
      socket.join(roomKey);
      console.log(`Socket ${socket.id} joined ${roomKey}`);
    }
  });

  socket.on('leave_division_chat', (divisionId) => {
    const dId = String(divisionId?._id || divisionId || '');
    if (dId) {
      socket.leave(`division_chat_${dId}`);
    }
  });

  socket.on('typing_start', (data) => {
    const dId = String(data?.divisionId?._id || data?.divisionId || '');
    if (data?.channelType === 'public' && dId) {
      socket.to(`division_chat_${dId}`).emit('user_typing', {
        userId: data.userId,
        userName: data.userName,
      });
    }
  });

  socket.on('typing_stop', (data) => {
    const dId = String(data?.divisionId?._id || data?.divisionId || '');
    if (data?.channelType === 'public' && dId) {
      socket.to(`division_chat_${dId}`).emit('user_stopped_typing', {
        userId: data.userId,
      });
    }
  });

  // ── Legacy query rooms ──────────────────────────────────────
  socket.on('join_query', (queryId) => {
    socket.join(`query_${queryId}`);
    console.log(`Socket ${socket.id} joined query_${queryId}`);
  });

  socket.on('send_message', (data) => {
    io.to(`query_${data.queryId}`).emit('new_message', data);
  });

  socket.on('disconnect', () => {
    console.log(`❌ Client disconnected: ${socket.id}`);
  });
});

// Middleware
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static uploads folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Mount API Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/queries', queryRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/polls', pollRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/lost-found', lostFoundRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/feedback', feedbackRoutes);

// Root health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    app: 'CR Connect API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 CR Connect Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
});
