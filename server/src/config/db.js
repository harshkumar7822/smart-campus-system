import mongoose from 'mongoose';
import { env } from './env.js';

function isPlaceholderMongoUri(uri) {
  return uri.includes('username:password') || uri.includes('cluster.mongodb.net');
}

export async function connectDB() {
  if (!env.MONGODB_URI) {
    console.warn('Skipping MongoDB connection because MONGODB_URI is missing.');
    return;
  }

  if (isPlaceholderMongoUri(env.MONGODB_URI)) {
    console.warn('Skipping MongoDB connection because MONGODB_URI is still the example value.');
    console.warn('Replace it in server/.env with your real MongoDB Atlas connection string.');
    return;
  }

  try {
await mongoose.connect(env.MONGODB_URI, {
  family: 4
});
    console.log(`MongoDB connected: ${mongoose.connection.name}`);
  } catch (error) {
    console.error("========== FULL ERROR ==========");
    console.error(error);
    console.error("Name:", error.name);
    console.error("Message:", error.message);
    console.error("Code:", error.code);
    console.error("Cause:", error.cause);
    console.error("Stack:", error.stack);
    return;
  }
}