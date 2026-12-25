import { Router } from 'express';
import {
  createAnimal,
  deleteAnimal,
  getAnimal,
  listAnimals,
  updateAnimal,
} from '../controllers/animalsController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router
  .route('/')
  .get(listAnimals)
  .post(requireAuth, createAnimal);

router
  .route('/:id')
  .get(getAnimal)
  .put(requireAuth, updateAnimal)
  .patch(requireAuth, updateAnimal)
  .delete(requireAuth, deleteAnimal);

export default router;
