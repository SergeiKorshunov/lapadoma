import { ShopOrder } from '../models/ShopOrder.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { serializeShopOrder } from '../utils/serializers.js';

/**
 * GET /api/admin/orders — все заказы для администратора.
 * Доступ проверяется в requireAuth + requireAdmin: JWT и email из ADMIN_EMAILS.
 * В ответе есть контакты покупателя, поэтому маршрут нельзя открывать публично.
 */
export const listAllShopOrders = asyncHandler(async (_req, res) => {
  const orders = await ShopOrder.find().sort({ createdAt: -1 }).lean();

  res.json({
    orders: orders.map((order) => serializeShopOrder(order, { includeCustomer: true })),
  });
});
