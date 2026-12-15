import mongoose from "mongoose";
import { getDbEnv } from "@/lib/env";

/*
 * Cached Mongoose connection.
 *
 * In development, Next.js clears the Node module cache on every reload,
 * which would otherwise open a new connection each time. Caching on
 * `globalThis` survives reloads. Always `await dbConnect()` before using
 * a model in server code.
 */

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

const globalForMongoose = globalThis as unknown as {
  _mongooseCache?: MongooseCache;
};

const cache = (globalForMongoose._mongooseCache ??= {
  conn: null,
  promise: null,
});

export async function dbConnect(): Promise<typeof mongoose> {
  if (cache.conn) {
    return cache.conn;
  }
  if (!cache.promise) {
    const { MONGODB_URI } = getDbEnv();
    cache.promise = mongoose.connect(MONGODB_URI, { bufferCommands: false });
  }
  try {
    cache.conn = await cache.promise;
  } catch (error) {
    // Allow retry on next call instead of caching a rejected promise.
    cache.promise = null;
    throw error;
  }
  return cache.conn;
}
