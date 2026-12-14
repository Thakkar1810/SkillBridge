import mongoose from 'mongoose';
import { config } from '../config.js';

let cached = globalThis.__skillbridgeMongoose;
if (!cached) {
  cached = globalThis.__skillbridgeMongoose = { conn: null, promise: null };
}

/**
 * Connect to MongoDB with serverless-safe connection reuse across Vercel invocations.
 */
export async function connectDb(uriOverride) {
  const uri = uriOverride || config.mongo;
  if (!uri) {
    throw new Error('MONGO_URI environment variable is not configured');
  }
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }
  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 8000,
      })
      .then((m) => m)
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }
  cached.conn = await cached.promise;
  return cached.conn;
}
