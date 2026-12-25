import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  createAnimal as createAnimalApi,
  deleteAnimal as deleteAnimalApi,
  fetchAnimals as fetchAnimalsApi,
  updateAnimal as updateAnimalApi,
} from '@/api/shelterApi';
import { getErrorMessage, toRejectedPayload } from './utils';

const initialState = {
  animals: [],
  status: 'idle', // idle | loading | ready | error
  error: null,
};

export const fetchAnimals = createAsyncThunk(
  'animals/fetch',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchAnimalsApi();
    } catch (error) {
      return rejectWithValue(
        toRejectedPayload(error, 'Не удалось загрузить список питомцев'),
      );
    }
  },
);

export const addAnimal = createAsyncThunk(
  'animals/add',
  async (payload, { rejectWithValue }) => {
    try {
      return await createAnimalApi(payload);
    } catch (error) {
      return rejectWithValue(toRejectedPayload(error, 'Не удалось добавить питомца'));
    }
  },
);

export const updateAnimal = createAsyncThunk(
  'animals/update',
  async ({ animalId, payload }, { rejectWithValue }) => {
    try {
      return await updateAnimalApi(animalId, payload);
    } catch (error) {
      return rejectWithValue(toRejectedPayload(error, 'Не удалось сохранить изменения'));
    }
  },
);

export const deleteAnimal = createAsyncThunk(
  'animals/delete',
  async (animalId, { rejectWithValue }) => {
    try {
      return await deleteAnimalApi(animalId);
    } catch (error) {
      return rejectWithValue(toRejectedPayload(error, 'Не удалось удалить объявление'));
    }
  },
);

const animalsSlice = createSlice({
  name: 'animals',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAnimals.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchAnimals.fulfilled, (state, action) => {
        state.animals = action.payload;
        state.status = 'ready';
        state.error = null;
      })
      .addCase(fetchAnimals.rejected, (state, action) => {
        state.status = 'error';
        state.error = getErrorMessage(action, 'Не удалось загрузить список питомцев');
      })
      .addCase(addAnimal.fulfilled, (state, action) => {
        state.animals.unshift(action.payload);
      })
      .addCase(updateAnimal.fulfilled, (state, action) => {
        const index = state.animals.findIndex(
          (animal) => animal.id === action.meta.arg.animalId,
        );
        if (index !== -1) state.animals[index] = action.payload;
      })
      .addCase(deleteAnimal.fulfilled, (state, action) => {
        state.animals = state.animals.filter(
          (animal) => animal.id !== action.meta.arg,
        );
      });
  },
});

export default animalsSlice.reducer;
