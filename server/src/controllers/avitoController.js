import { avitoEnv } from '../config/env.js';
import { ExternalListing } from '../models/ExternalListing.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { serializeExternalListing } from '../utils/serializers.js';

/**
 * GET /api/avito/listings
 * Публичный список активных объявлений выбранного провайдера.
 * Fixture-карточки отдаются только в fixture-режиме, поэтому после
 * переключения на Apify демо-данные не попадут в каталог.
 */
export const listAvitoListings = asyncHandler(async (_req, res) => {
  const provider = avitoEnv.provider;

  const listings = await ExternalListing.find({
    source: 'avito',
    provider,
    isActive: true,
  })
    .sort({ publishedAt: -1, firstSeenAt: -1, _id: 1 })
    .lean();

  res.json({
    provider,
    isDemo: provider === 'fixture',
    listings: listings.map(serializeExternalListing),
  });
});
