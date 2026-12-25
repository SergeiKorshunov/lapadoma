import { Router } from 'express';
import { listAvitoListings } from '../controllers/avitoController.js';

const router = Router();

router.get('/listings', listAvitoListings);

export default router;
