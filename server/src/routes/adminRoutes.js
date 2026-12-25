import { Router } from 'express';
import { listAllShopOrders } from '../controllers/adminController.js';
import { requireAdmin, requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/orders', requireAuth, requireAdmin, listAllShopOrders);

export default router;
