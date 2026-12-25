import { Router } from 'express';
import { getCurator, listCurators } from '../controllers/curatorsController.js';

const router = Router();

router.get('/', listCurators);
router.get('/:slug', getCurator);

export default router;
