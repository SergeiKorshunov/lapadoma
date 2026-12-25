import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  addAnimal as addAnimalThunk,
  deleteAnimal as deleteAnimalThunk,
  fetchAnimals as fetchAnimalsThunk,
  updateAnimal as updateAnimalThunk,
} from '@/store/slices/animalsSlice';

/**
 * Кастомный хук для работы с питомцами.
 * Хранит данные в Redux, а компонентам отдаёт готовые поля и действия.
 */
export function useAnimals({ autoFetch = true } = {}) {
  const dispatch = useDispatch();
  const animals = useSelector((state) => state.animals.animals);
  const status = useSelector((state) => state.animals.status);
  const error = useSelector((state) => state.animals.error);

  useEffect(() => {
    if (autoFetch && status === 'idle') dispatch(fetchAnimalsThunk());
  }, [autoFetch, dispatch, status]);

  return {
    animals,
    status,
    isLoading: status === 'loading',
    isReady: status === 'ready',
    error,
    refetch: () => dispatch(fetchAnimalsThunk()),
    addAnimal: (payload) => dispatch(addAnimalThunk(payload)).unwrap(),
    updateAnimal: (animalId, payload) =>
      dispatch(updateAnimalThunk({ animalId, payload })).unwrap(),
    deleteAnimal: (animalId) => dispatch(deleteAnimalThunk(animalId)).unwrap(),
  };
}
