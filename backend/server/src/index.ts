import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import staticRoutes from './routes/staticRoutes';
import authRoutes from './routes/authRoutes';
import { errorMiddleware, notFoundMiddleware } from './middlewares/errorMiddleware';
import { registerSocketHandlers } from './socket/socketHandler';

dotenv.config();

const PORT = process.env.PORT ?? 3001;
const CLIENT_URL = process.env.CLIENT_URL ?? 'http://localhost:3000';

// ── Express App ──────────────────────────────────────────────────────────────
const app = express();

app.use(cors({ origin: CLIENT_URL, credentials: true }));
app.use(express.json());

app.use('/', staticRoutes);
app.use('/api/auth', authRoutes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

// ── HTTP Server + Socket.io ───────────────────────────────────────────────────
const httpServer = http.createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: CLIENT_URL,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

registerSocketHandlers(io);

// ── Start ─────────────────────────────────────────────────────────────────────
httpServer.listen(PORT, () => {
  console.log(`🚀 Red Tetris server running on http://localhost:${PORT}`);
});

export { app, httpServer, io };
