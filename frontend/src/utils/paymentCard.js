/**
 * Учебная демо-оплата картой.
 *
 * Эти проверки нужны только для интерфейса: номер карты, срок и CVC
 * остаются в браузере. На сервер отправляются лишь последние 4 цифры.
 */

export const DEMO_CARD = {
  number: '4242 4242 4242 4242',
  expiry: '12/30',
  cvc: '123',
  holder: 'IVAN PETROV',
};

export function onlyDigits(value) {
  return String(value ?? '').replace(/\D/g, '');
}

export function formatCardNumber(value) {
  const digits = onlyDigits(value).slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function formatExpiry(value) {
  const digits = onlyDigits(value).slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}

export function formatCvc(value) {
  return onlyDigits(value).slice(0, 3);
}

function luhnCheck(digits) {
  let sum = 0;
  let shouldDouble = false;

  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let digit = Number(digits[index]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}

export function isValidCardNumber(value) {
  const digits = onlyDigits(value);
  return digits.length === 16 && luhnCheck(digits);
}

export function isValidExpiry(value) {
  const match = /^(\d{2})\/(\d{2})$/.exec(String(value ?? '').trim());
  if (!match) return false;

  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  return year > currentYear || (year === currentYear && month >= currentMonth);
}

export function isValidCvc(value) {
  return /^\d{3}$/.test(String(value ?? '').trim());
}

export function getCardLast4(value) {
  return onlyDigits(value).slice(-4);
}
