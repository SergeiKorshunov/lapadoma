import { Router } from 'express';
import {
  createShopOrder,
  listMyShopOrders,
  listShopProducts,
} from '../controllers/shopController.js';
import { optionalAuth, requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/products', listShopProducts);
router.get('/orders/my', requireAuth, listMyShopOrders);
router.post('/orders', optionalAuth, createShopOrder);

export default router;
