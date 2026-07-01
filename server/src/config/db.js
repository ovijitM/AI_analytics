import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { env } from './env.js';

let memoryServer = null;
let connectPromise = null;

function isLocalUri(uri) {
  return uri?.includes('localhost') || uri?.includes('127.0.0.1');
}

export async function connectDB() {
  if (connectPromise) {
    return connectPromise;
  }

  connectPromise = (async () => {
    if (env.nodeEnv === 'development' && isLocalUri(env.mongodbUri)) {
      try {
        await mongoose.connect(env.mongodbUri, { serverSelectionTimeoutMS: 2000 });
        console.log('MongoDB connected (local)');
        return;
      } catch {
        console.warn('Local MongoDB not running — starting in-memory database for development');
        memoryServer = await MongoMemoryServer.create();
        await mongoose.connect(memoryServer.getUri());
        console.log('MongoDB connected (in-memory — data resets on restart)');
        return;
      }
    }

    await mongoose.connect(env.mongodbUri);
    console.log('MongoDB connected');
  })();

  if (env.nodeEnv === 'development' && isLocalUri(env.mongodbUri)) {
    try {
      await connectPromise;
      return;
    } finally {
      connectPromise = null;
    }
  }

  try {
    await connectPromise;
  } finally {
    connectPromise = null;
  }
}

export async function ensureDBConnection() {
  // 1 = connected, 2 = connecting
  if (mongoose.connection.readyState === 1 || mongoose.connection.readyState === 2) {
    return;
  }

  await connectDB();
}
