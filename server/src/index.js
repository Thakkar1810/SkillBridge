import http from 'node:http';
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { config } from './config.js';
import { connectDb } from './lib/db.js';
import { setSocketIo } from './lib/notify.js';
import { app } from './app.js';

async function start() {
  await connectDb();
  const server = http.createServer(app);
  const io = new Server(server, {
    cors: { origin: config.clientOrigin === '*' ? true : config.clientOrigin, credentials: true },
  });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Unauthorized'));
      const decoded = jwt.verify(token, config.jwtSecret);
      socket.userId = String(decoded.sub);
      return next();
    } catch {
      return next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    if (socket.userId) {
      socket.join(`user:${socket.userId}`);
    }
  });

  setSocketIo(io);
  server.listen(config.port, () => {
    console.log(`SkillBridge API listening on http://localhost:${config.port}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
