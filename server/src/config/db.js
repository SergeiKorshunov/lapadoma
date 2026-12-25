import mongoose from 'mongoose';
import { env } from './env.js';

/**
 * Скрывает логин/пароль, если строка подключения случайно попала в текст ошибки.
 * В production это важно: логи Render видны в панели и могут быть скопированы.
 */
export function redactMongoUri(text) {
  return String(text).replace(/mongodb(?:\+srv)?:\/\/[^\s"'`]+/gi, 'mongodb://***');
}

/**
 * Подключение к MongoDB.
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
      'Не удалось подключиться к MongoDB.\n' +
        'Проверьте, что база доступна, MONGO_URI указан верно, а IP сервера добавлен в Atlas Network Access.\n' +
        `Причина: ${redactMongoUri(error.message)}`,
    );
    throw error;
  }
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}
