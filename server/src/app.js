import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { config } from './config.js';
import { accountRouter } from './routes/account.js';
import { discoveryRouter } from './routes/discovery.js';
import { bookingsRouter } from './routes/bookings.js';
import { projectsRouter } from './routes/projects.js';
import { engagementRouter } from './routes/engagement.js';

export const app = express();

app.use(
  cors({
    origin: config.clientOrigin === '*' ? true : config.clientOrigin,
    credentials: true,
  })
);
app.use(express.json({ limit: '4mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'SkillBridge API',
    dbState: mongoose.connection.readyState,
    timestamp: new Date().toISOString(),
  });
});

app.use('/api', accountRouter);
app.use('/api', discoveryRouter);
app.use('/api', bookingsRouter);
app.use('/api', projectsRouter);
app.use('/api', engagementRouter);

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  const message = status >= 500 && config.isVercel ? err.message || 'Server error' : err.message || 'Server error';
  res.status(status).json({ error: message });
});
