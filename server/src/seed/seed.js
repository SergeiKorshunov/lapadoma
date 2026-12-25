import { readFileSync } from 'node:fs';
import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { DEMO_USER } from '../config/constants.js';
import { Animal } from '../models/Animal.js';
import { Curator } from '../models/Curator.js';
import { ExternalListing } from '../models/ExternalListing.js';
import { ShopOrder } from '../models/ShopOrder.js';
import { ShopProduct } from '../models/ShopProduct.js';
import { User } from '../models/User.js';

function loadSeedJson(fileName) {
  const url = new URL(`./data/${fileName}`, import.meta.url);
  return JSON.parse(readFileSync(url, 'utf8'));
}

const seedCurators = loadSeedJson('curators.json');
const seedAnimals = loadSeedJson('animals.json');
const seedShopProducts = loadSeedJson('shopProducts.json');

/**
 * Гарантирует наличие стартовых данных:
 *  - трёх кураторов (Марина, Надежда, Сергей);
 *  - демо-пользователя demo@lapadoma.ru / demo123;
 *  - 21 животного, распределённого по 7 на куратора;
 *  - 16 позиций мини-магазина помощи «Помогите нам».
 *
 * Запускается автоматически при старте сервера. Животные добавляются только
 * в пустую коллекцию, а товары помощи обновляются по slug, чтобы новые цены
 * и описания из seed-файла попадали в базу. Для полного сброса используйте
 * npm run seed:reset.
 */
export async function ensureSeed({ reset = false } = {}) {
  if (reset) {
    await Promise.all([
      Animal.deleteMany({}),
      Curator.deleteMany({}),
      User.deleteMany({}),
      ExternalListing.deleteMany({}),
      ShopProduct.deleteMany({}),
      ShopOrder.deleteMany({}),
    ]);
    console.log(
      'Коллекции animals, curators, users, внешние объявления, товары и заказы очищены (seed:reset).',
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

  // Товары и услуги мини-магазина. $set обновляет цены и описания из seed-файла.
  for (const [index, product] of seedShopProducts.entries()) {
    const { slug, ...rest } = product;
    await ShopProduct.updateOne(
      { slug },
      { $set: { ...rest, slug, order: product.order ?? index + 1 } },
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
    console.log(`Создан демо-пользователь: ${DEMO_USER.email}`);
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

  const [finalCurators, finalAnimals, finalShopProducts] = await Promise.all([
    Curator.countDocuments(),
    Animal.countDocuments(),
    ShopProduct.countDocuments({ isActive: true }),
  ]);

  console.log(
    `В базе: кураторов — ${finalCurators}, животных — ${finalAnimals}, товаров помощи — ${finalShopProducts}`,
  );
  return {
    demoUser,
    curatorsCount: finalCurators,
    animalsCount: finalAnimals,
    shopProductsCount: finalShopProducts,
  };
}
