import { readFileSync } from 'node:fs';
import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { DEMO_USER } from '../config/constants.js';
import { Animal } from '../models/Animal.js';
import { Curator } from '../models/Curator.js';
import { ExternalListing } from '../models/ExternalListing.js';
import { User } from '../models/User.js';

function loadSeedJson(fileName) {
  const url = new URL(`./data/${fileName}`, import.meta.url);
  return JSON.parse(readFileSync(url, 'utf8'));
}

const seedCurators = loadSeedJson('curators.json');
const seedAnimals = loadSeedJson('animals.json');

/**
 * Гарантирует наличие стартовых данных:
 *  - трёх кураторов (Марина, Надежда, Сергей);
 *  - демо-пользователя demo@lapadoma.ru / demo123;
 *  - 21 животного, распределённого по 7 на куратора.
 *
 * Запускается автоматически при старте сервера и не перезаписывает
 * уже существующие записи. Для полного сброса используйте npm run seed:reset.
 */
export async function ensureSeed({ reset = false } = {}) {
  if (reset) {
    await Promise.all([
      Animal.deleteMany({}),
      Curator.deleteMany({}),
      User.deleteMany({}),
      ExternalListing.deleteMany({}),
    ]);
    console.log(
      'Коллекции animals, curators, users и внешние объявления очищены (seed:reset).',
    );
  }

  // Кураторы. upsert добавляет недостающих, но не перетирает изменённых вручную.
  for (const [index, curator] of seedCurators.entries()) {
    const { id, ...rest } = curator;
    await Curator.updateOne(
      { slug: id },
      { $setOnInsert: { ...rest, slug: id, order: index } },
      { upsert: true },
    );
  }

  // Демо-пользователь.
  let demoUser = await User.findOne({ email: DEMO_USER.email });
  if (!demoUser) {
    const passwordHash = await bcrypt.hash(DEMO_USER.password, env.bcryptRounds);
    demoUser = await User.create({
      name: DEMO_USER.name,
      email: DEMO_USER.email,
      passwordHash,
    });
    console.log(`Создан демо-пользователь: ${DEMO_USER.email} / ${DEMO_USER.password}`);
  }

  const curators = await Curator.find();
  const curatorsBySlug = new Map(curators.map((curator) => [curator.slug, curator]));

  // Животные — только если коллекция пуста.
  const animalsCount = await Animal.countDocuments();
  if (animalsCount === 0) {
    const documents = seedAnimals.map((seed, index) => {
      const { id: _id, curatorId, ownerId, createdAt, ...fields } = seed;
      const curator = curatorsBySlug.get(curatorId);

      if (!curator) {
        throw new Error(`В seed-данных неизвестный куратор: ${curatorId}`);
      }

      return {
        ...fields,
        curator: curator._id,
        owner: ownerId === 'demo-user' ? demoUser._id : null,
        sortOrder: index,
        createdAt: createdAt ? new Date(createdAt) : new Date(),
        updatedAt: createdAt ? new Date(createdAt) : new Date(),
      };
    });

    await Animal.insertMany(documents, { timestamps: false });
    console.log(`Добавлено животных: ${documents.length}`);
  }

  const [finalCurators, finalAnimals] = await Promise.all([
    Curator.countDocuments(),
    Animal.countDocuments(),
  ]);

  console.log(`В базе: кураторов — ${finalCurators}, животных — ${finalAnimals}`);
  return { demoUser, curatorsCount: finalCurators, animalsCount: finalAnimals };
}
