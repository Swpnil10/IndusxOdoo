import express from 'express';
import { createServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import jwt from 'jsonwebtoken';
import { env } from './config/env';
import { configureSQLite } from './config/database';
import { errorHandler } from './shared/middleware/errorHandler';

import apiRoutes from './routes';

const app = express();

app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

app.use('/api/v1', apiRoutes);

app.get('/health', async (req, res) => {
  res.json({ status: 'ok', uptime_s: process.uptime() });
});

app.use(errorHandler);

const httpServer = createServer(app);
const io = new SocketServer(httpServer, {
  cors: { origin: env.CLIENT_URL, credentials: true }
});

export { io };

io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) return next(new Error('Authentication required'));
  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as any;
    socket.data.user = payload;
    next();
  } catch {
    next(new Error('Invalid token'));
  }
});

io.on('connection', (socket) => {
  const user = socket.data.user;
  if (user.warehouseId) socket.join(`warehouse:${user.warehouseId}`);
  if (['admin', 'manager'].includes(user.role)) socket.join('managers');
});

import { startScheduler } from './jobs/scheduler';

async function bootstrap() {
  try {
    await configureSQLite();
    startScheduler();
    httpServer.listen(env.PORT, () => {
      console.log(`[Server] CoreInventory API running on port ${env.PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

bootstrap();
