import mongoose from "mongoose";
const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is not configured");
const globalDb = global as typeof globalThis & { mongoose?: Promise<typeof mongoose> };
export const connectDB = () => (globalDb.mongoose ??= mongoose.connect(uri));
