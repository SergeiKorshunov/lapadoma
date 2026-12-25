import { randomBytes } from 'node:crypto';
import { ShopOrder } from '../models/ShopOrder.js';
import { ShopProduct } from '../models/ShopProduct.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { serializeShopOrder, serializeShopProduct } from '../utils/serializers.js';

const MAX_QUANTITY = 99;

// Пока проект учебный, заказ отмечается оплаченным в демо-режиме.
// Для реального эквайринга здесь нужно будет создать платёж у провайдера
// и подтверждать статус заказа по его webhook.
const PAYMENT_MODE = 'demo';

function makeOrderNumber() {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const suffix = randomBytes(2).toString('hex').toUpperCase();
  return `LP-${date}-${suffix}`;
}

async function makeUniqueOrderNumber() {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const number = makeOrderNumber();
    if (!(await ShopOrder.exists({ number }))) return number;
  }

  throw new Error('Не удалось сгенерировать номер заказа');
}

function readCustomer(customer = {}) {
  const name = String(customer.name ?? '').trim();
  const contact = String(customer.contact ?? '').trim();
  const comment = String(customer.comment ?? '').trim();

  if (name.length < 2) {
    throw new ApiError(400, 'Укажите имя — минимум 2 символа', 'name');
  }
  if (name.length > 80) {
    throw new ApiError(400, 'Имя слишком длинное — максимум 80 символов', 'name');
  }
  if (contact.length < 5) {
    throw new ApiError(400, 'Укажите телефон или email для связи', 'contact');
  }
  if (contact.length > 120) {
    throw new ApiError(400, 'Контакт слишком длинный — максимум 120 символов', 'contact');
  }
  if (comment.length > 500) {
    throw new ApiError(400, 'Комментарий слишком длинный — максимум 500 символов', 'comment');
  }

  return { name, contact, comment };
}

/** Объединяет повторяющиеся позиции и проверяет количество. */
function readItemQuantities(items = []) {
  const quantities = new Map();

  for (const rawItem of Array.isArray(items) ? items : []) {
    const slug = String(rawItem?.productId ?? '').trim();
    const quantity = Number(rawItem?.quantity);

    if (!slug) {
      throw new ApiError(400, 'В корзине есть некорректный товар');
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
      throw new ApiError(400, `Количество товара должно быть от 1 до ${MAX_QUANTITY}`);
    }

    const totalQuantity = (quantities.get(slug) ?? 0) + quantity;
    if (totalQuantity > MAX_QUANTITY) {
      throw new ApiError(400, `Количество одного товара не может превышать ${MAX_QUANTITY}`);
    }

    quantities.set(slug, totalQuantity);
  }

  if (quantities.size === 0) {
    throw new ApiError(400, 'Корзина пуста — добавьте хотя бы один товар');
  }

  return quantities;
}

/** GET /api/shop/products — публичный каталог помощи. */
export const listShopProducts = asyncHandler(async (_req, res) => {
  const products = await ShopProduct.find({ isActive: true })
    .sort({ order: 1, title: 1 })
    .lean();

  res.json({
    products: products.map(serializeShopProduct),
    paymentMode: PAYMENT_MODE,
  });
});

/**
 * POST /api/shop/orders — оформление заказа.
 *
 * Клиент присылает только id товаров, количество, контакт и last4 карты.
 * Полный номер карты и CVC на сервер не отправляются и не сохраняются.
 * Цена каждой позиции берётся из базы, поэтому подменить сумму в запросе нельзя.
 */
export const createShopOrder = asyncHandler(async (req, res) => {
  const quantities = readItemQuantities(req.body?.items);
  const customer = readCustomer(req.body?.customer);

  const payment = req.body?.payment ?? {};
  if (payment.method !== 'card') {
    throw new ApiError(400, 'Выберите оплату картой', 'payment');
  }

  const last4 = String(payment.last4 ?? '').trim();
  if (!/^\d{4}$/.test(last4)) {
    throw new ApiError(400, 'Проверьте данные карты', 'cardNumber');
  }

  const products = await ShopProduct.find({
    slug: { $in: [...quantities.keys()] },
    isActive: true,
  }).lean();

  const productsBySlug = new Map(products.map((product) => [product.slug, product]));

  if (products.length !== quantities.size) {
    throw new ApiError(
      400,
      'Один из товаров больше недоступен. Обновите корзину и попробуйте снова.',
    );
  }

  const items = [...quantities.entries()].map(([slug, quantity]) => {
    const product = productsBySlug.get(slug);

    return {
      product: product._id,
      slug: product.slug,
      title: product.title,
      category: product.category,
      kind: product.kind,
      icon: product.icon,
      unit: product.unit,
      forWhom: product.forWhom,
      price: product.price,
      quantity,
      lineTotal: product.price * quantity,
    };
  });

  const total = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const number = await makeUniqueOrderNumber();

  const order = await ShopOrder.create({
    user: req.user?._id ?? null,
    number,
    items,
    customer,
    total,
    payment: {
      method: 'card',
      mode: PAYMENT_MODE,
      status: 'paid',
      last4,
      reference: `demo-${randomBytes(4).toString('hex')}`,
    },
  });

  res.status(201).json({ order: serializeShopOrder(order) });
});

/** GET /api/shop/orders/my — заказы текущего пользователя для личного кабинета. */
export const listMyShopOrders = asyncHandler(async (req, res) => {
  const orders = await ShopOrder.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .lean();

  res.json({ orders: orders.map(serializeShopOrder) });
});
