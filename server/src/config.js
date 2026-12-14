import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT || 5000),
  mongo: process.env.MONGO_URI || '',
  jwtSecret: process.env.JWT_SECRET || 'skillbridge-dev-fallback-secret-change-in-prod',
  clientOrigin: process.env.CLIENT_ORIGIN || '*',
  isVercel: Boolean(process.env.VERCEL),
};
