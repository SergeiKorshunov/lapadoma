import { apiRequest } from './client';

/**
 * Доменные методы API. Это единственное место, где компоненты и сторы
 * знают о конкретных URL Express-сервера.
 */

// --- Публичные данные ---
export async function fetchAnimals() {
  const data = await apiRequest('/animals');
  return data.animals;
}

export async function fetchCurators() {
  const data = await apiRequest('/curators');
  return data.curators;
}

export async function fetchAvitoListings() {
  const data = await apiRequest('/avito/listings');
  return {
    listings: data.listings ?? [],
    provider: data.provider ?? 'fixture',
    isDemo: Boolean(data.isDemo),
  };
}

// --- Авторизация ---
export function loginUser({ email, password }) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: { email, password },
    auth: false,
  });
}

export function registerUser({ name, email, password }) {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: { name, email, password },
    auth: false,
  });
}

export async function fetchCurrentUser() {
  const data = await apiRequest('/auth/me');
  return data.user;
}

// --- CRUD животных ---
export async function createAnimal(payload) {
  const data = await apiRequest('/animals', { method: 'POST', body: payload });
  return data.animal;
}

export async function updateAnimal(animalId, payload) {
  const data = await apiRequest(`/animals/${animalId}`, {
    method: 'PUT',
    body: payload,
  });
  return data.animal;
}

export async function deleteAnimal(animalId) {
  const data = await apiRequest(`/animals/${animalId}`, { method: 'DELETE' });
  return data.id;
}
