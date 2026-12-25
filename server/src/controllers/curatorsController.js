import { Curator } from '../models/Curator.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { serializeCurator } from '../utils/serializers.js';

/** GET /api/curators — публичный список кураторов из MongoDB. */
export const listCurators = asyncHandler(async (_req, res) => {
  const curators = await Curator.find().sort({ order: 1 }).lean();
  res.json({ curators: curators.map(serializeCurator) });
});

/** GET /api/curators/:slug — один куратор (например, /api/curators/marina). */
export const getCurator = asyncHandler(async (req, res) => {
  const curator = await Curator.findOne({ slug: req.params.slug }).lean();

  if (!curator) {
    throw new ApiError(404, 'Куратор не найден');
  }

  res.json({ curator: serializeCurator(curator) });
});
