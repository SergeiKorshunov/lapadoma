import mongoose from 'mongoose';

/**
 * Объявление с внешней площадки (сейчас — Авито).
 *
 * Это отдельная коллекция, а не Animal: у внешнего объявления нет
 * владельца-пользователя и куратора приюта, зато есть источник, ссылка,
 * продавец/ссылка на его профиль и признак demo-режима. Телефоны не собираются.
 */
const externalListingSchema = new mongoose.Schema(
  {
    source: {
      type: String,
      enum: ['avito'],
      default: 'avito',
      required: true,
    },
    // id объявления на площадке; используется для дедупликации.
    externalId: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },

    price: { type: Number, default: null },
    priceText: { type: String, default: '', trim: true },

    species: {
      type: String,
      enum: ['cat', 'dog'],
      required: true,
    },
    breed: { type: String, default: '', trim: true },
    sex: {
      type: String,
      enum: ['male', 'female', null],
      default: null,
    },
    ageMonths: { type: Number, default: null, min: 0, max: 360 },
    traits: { type: [String], default: [] },
    vaccinated: { type: Boolean, default: null },
    sterilized: { type: Boolean, default: null },

    city: { type: String, default: '', trim: true },
    region: { type: String, default: '', trim: true },
    images: { type: [String], default: [] },
    image: { type: String, default: '', trim: true },

    sellerName: { type: String, default: '', trim: true },
    sellerType: { type: String, default: '', trim: true },
    sellerProfileUrl: { type: String, default: '', trim: true },

    publishedAt: { type: Date, default: null },
    firstSeenAt: { type: Date, default: Date.now },
    lastSeenAt: { type: Date, default: Date.now },

    isActive: { type: Boolean, default: true },
    provider: {
      type: String,
      enum: ['fixture', 'apify'],
      required: true,
    },
    isDemo: { type: Boolean, default: false },
    matchedQueries: { type: [String], default: [] },
  },
  { timestamps: true },
);

externalListingSchema.index(
  { source: 1, externalId: 1 },
  { unique: true, name: 'uniq_external_listing' },
);
externalListingSchema.index({ provider: 1, isActive: 1, publishedAt: -1 });
externalListingSchema.index({ city: 1, species: 1 });

export const ExternalListing = mongoose.model('ExternalListing', externalListingSchema);
