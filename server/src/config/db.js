import mongoose from 'mongoose';
import { env } from './env.js';

/**
 * Подключение к локальной MongoDB.
 * По умолчанию используется mongodb://127.0.0.1:27017/lapadoma.
 */
export async function connectDatabase(uri = env.mongoUri) {
  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`MongoDB подключена: ${mongoose.connection.name}`);
  } catch (error) {
    console.error(
      `Не удалось подключиться к MongoDB (${uri}).\n` +
        'Проверьте, что локальный mongod запущен и MONGO_URI указан верно.\n' +
        `Причина: ${error.message}`,
    );
    throw error;
  }
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}
