import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { ensureSeed } from './seed.js';

/**
 * Ручной запуск сидирования:
 *   npm run seed        — добавить недостающие стартовые данные
 *   npm run seed:reset  — полностью очистить animals, curators, users, объявления, товары и заказы и засеять заново
 */
const reset = process.argv.includes('--reset');

try {
  await connectDatabase();
  await ensureSeed({ reset });
  await disconnectDatabase();
  console.log('Сидирование завершено.');
  process.exit(0);
} catch (error) {
  console.error('Ошибка сидирования:', error.message);
  try {
    await disconnectDatabase();
  } catch {
    // Игнорируем ошибку повторного отключения.
  }
  process.exit(1);
}
