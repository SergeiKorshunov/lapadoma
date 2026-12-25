import { DEMO_USER } from '../config/constants.js';
import { env } from '../config/env.js';

/**
 * Проверяет, является ли email административным.
 *
 * Демо-аккаунт намеренно исключён: его email и пароль публично известны,
 * поэтому доступ к контактам покупателей через него был бы небезопасен.
 */
export function isAdminEmail(email) {
  const normalized = String(email ?? '').trim().toLowerCase();
  if (!normalized || normalized === DEMO_USER.email) return false;
  return env.adminEmails.includes(normalized);
}
