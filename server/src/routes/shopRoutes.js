import { Router } from 'express';
import { createShopOrder, listShopProducts } from '../controllers/shopController.js';

const router = Router();

router.get('/products', listShopProducts);
router.post('/orders', createShopOrder);

export default router;
