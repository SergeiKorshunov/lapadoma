import mongoose from 'mongoose';
import { Animal } from '../models/Animal.js';
import { Curator } from '../models/Curator.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { serializeAnimal } from '../utils/serializers.js';

const SCALAR_FIELDS = [
  'name',
  'species',
  'breed',
  'sex',
  'ageMonths',
  'city',
  'image',
  'description',
  'vaccinated',
  'sterilized',
];

function ensureValidId(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(404, 'Питомец не найден');
  }
}

function normalizeTraits(value) {
  if (!Array.isArray(value)) return [];

  return value
    .map((trait) => String(trait).trim())
    .filter(Boolean)
    .slice(0, 8);
}

/** Берёт из тела запроса только разрешённые поля, чтобы нельзя было подменить owner. */
function pickAnimalFields(payload = {}) {
  const fields = {};

  for (const key of SCALAR_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(payload, key)) {
      fields[key] = payload[key];
    }
  }

  if (Object.prototype.hasOwnProperty.call(payload, 'traits')) {
    fields.traits = normalizeTraits(payload.traits);
  }

  return fields;
}

async function resolveCurator(curatorId) {
  if (!curatorId) {
    throw new ApiError(400, 'Выберите куратора питомца', 'curatorId');
  }

  const curator = await Curator.findOne({ slug: String(curatorId) });
  if (!curator) {
    throw new ApiError(400, 'Выбранный куратор не найден', 'curatorId');
  }

  return curator;
}

function ensureOwner(animal, userId) {
  if (!animal.owner || animal.owner.toString() !== userId.toString()) {
    throw new ApiError(403, 'Можно редактировать и удалять только свои объявления');
  }
}

/** GET /api/animals — публичный список. Порядок задаёт sortOrder. */
export const listAnimals = asyncHandler(async (_req, res) => {
  const animals = await Animal.find()
    .sort({ sortOrder: 1 })
    .populate('curator', 'slug')
    .lean();

  res.json({ animals: animals.map(serializeAnimal) });
});

/** GET /api/animals/:id — публичная анкета одного питомца. */
export const getAnimal = asyncHandler(async (req, res) => {
  ensureValidId(req.params.id);

  const animal = await Animal.findById(req.params.id)
    .populate('curator', 'slug')
    .lean();

  if (!animal) {
    throw new ApiError(404, 'Питомец не найден');
  }

  res.json({ animal: serializeAnimal(animal) });
});

/** POST /api/animals — создать объявление от имени авторизованного пользователя. */
export const createAnimal = asyncHandler(async (req, res) => {
  const payload = req.body ?? {};
  const curator = await resolveCurator(payload.curatorId);

  const animal = new Animal({
    ...pickAnimalFields(payload),
    curator: curator._id,
    owner: req.user._id,
    // Отрицательное значение ставит новое объявление в начало списка.
    sortOrder: -Date.now(),
  });

  await animal.save();
  await animal.populate('curator', 'slug');

  res.status(201).json({ animal: serializeAnimal(animal) });
});

/** PUT/PATCH /api/animals/:id — обновить только своё объявление. */
export const updateAnimal = asyncHandler(async (req, res) => {
  ensureValidId(req.params.id);

  const animal = await Animal.findById(req.params.id);
  if (!animal) throw new ApiError(404, 'Питомец не найден');

  ensureOwner(animal, req.user._id);

  const payload = req.body ?? {};
  const fields = pickAnimalFields(payload);

  if (Object.prototype.hasOwnProperty.call(payload, 'curatorId')) {
    const curator = await resolveCurator(payload.curatorId);
    fields.curator = curator._id;
  }

  // Object.assign меняет только переданные поля, поэтому PATCH тоже работает.
  Object.assign(animal, fields);
  await animal.save();
  await animal.populate('curator', 'slug');

  res.json({ animal: serializeAnimal(animal) });
});

/** DELETE /api/animals/:id — удалить только своё объявление. */
export const deleteAnimal = asyncHandler(async (req, res) => {
  ensureValidId(req.params.id);

  const animal = await Animal.findById(req.params.id);
  if (!animal) throw new ApiError(404, 'Питомец не найден');

  ensureOwner(animal, req.user._id);
  await animal.deleteOne();

  res.json({ message: 'Объявление удалено', id: req.params.id });
});
