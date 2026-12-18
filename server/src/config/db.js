import mongoose from 'mongoose';

let memoryServer = null;

/**
 * Connects to MongoDB using MONGO_URI or an in-memory MongoDB server when USE_MEMORY_DB=true.
 */
export async function connectDB({ uri, useMemoryDb = false } = {}) {
  if (mongoose.connection.readyState === 1) {
    return { mode: memoryServer ? 'memory' : 'mongodb' };
  }

  const shouldUseMemory = useMemoryDb || process.env.USE_MEMORY_DB === 'true';

  if (shouldUseMemory) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    const memoryUri = memoryServer.getUri();
    await mongoose.connect(memoryUri);
    return { mode: 'memory', uri: memoryUri };
  }

  const targetUri = uri || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/spendwise';
  await mongoose.connect(targetUri, { serverSelectionTimeoutMS: 5000 });
  return { mode: 'mongodb', uri: targetUri };
}

/**
 * Closes the MongoDB connection and stops the in-memory database if running.
 */
export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
