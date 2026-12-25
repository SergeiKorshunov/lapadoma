import { isAdminEmail } from './isAdmin.js';

/** Публичные поля пользователя — без passwordHash и служебных полей Mongoose. */
export function serializeUser(user) {
  const email = String(user.email ?? '').toLowerCase();

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    isAdmin: isAdminEmail(email),
    createdAt: user.createdAt,
  };
}

/**
 * Куратор в API имеет строковый id (slug): 'marina', 'nadezhda', 'sergey'.
 * Животные и фильтры на фронтенде используют именно этот id.
 */
export function serializeCurator(curator) {
  return {
    id: curator.slug,
    name: curator.name,
    role: curator.role,
    color: curator.color,
    soft: curator.soft,
    ink: curator.ink,
    image: curator.image,
    experience: curator.experience,
    bio: curator.bio,
    quote: curator.quote,
    phoneLabel: curator.phoneLabel,
    phoneHref: curator.phoneHref,
    email: curator.email,
  };
}

/**
 * Приводит документ Animal к форме, которую ожидает фронтенд.
 * Перед вызовом документ должен быть populate('curator').
 * ownerId равен null у животных приюта и строке ObjectId у пользовательских.
 */
/** Публичная карточка внешнего объявления (Авито). */
export function serializeExternalListing(listing) {
  return {
    id: listing._id.toString(),
    source: listing.source,
    externalId: listing.externalId,
    url: listing.url,
    title: listing.title,
    description: listing.description,
    price: listing.price,
    priceText: listing.priceText,
    isFree: listing.price === 0 || listing.price === null,
    species: listing.species,
    breed: listing.breed,
    sex: listing.sex,
    ageMonths: listing.ageMonths,
    traits: listing.traits,
    vaccinated: listing.vaccinated,
    sterilized: listing.sterilized,
    city: listing.city,
    region: listing.region,
    image: listing.image || listing.images?.[0] || '',
    images: listing.images,
    sellerName: listing.sellerName,
    sellerType: listing.sellerType,
    sellerProfileUrl: listing.sellerProfileUrl,
    publishedAt: listing.publishedAt,
    firstSeenAt: listing.firstSeenAt,
    lastSeenAt: listing.lastSeenAt,
    isDemo: listing.isDemo,
    matchedQueries: listing.matchedQueries,
  };
}

/** Позиция мини-магазина «Помогите нам». id — slug, он же используется в корзине. */
export function serializeShopProduct(product) {
  return {
    id: product.slug,
    slug: product.slug,
    title: product.title,
    category: product.category,
    kind: product.kind,
    icon: product.icon,
    unit: product.unit,
    forWhom: product.forWhom,
    description: product.description,
    price: product.price,
  };
}

/**
 * Заказ для ответа API: без контактов покупателя, но с номером, итогом и статусом.
 * includeCustomer нужен только защищённой админ-странице.
 */
export function serializeShopOrder(order, { includeCustomer = false } = {}) {
  const value = typeof order.toObject === 'function' ? order.toObject() : order;
  const payment = value.payment ?? {};

  return {
    id: value._id?.toString?.() ?? value.id,
    number: value.number,
    items: (value.items ?? []).map((item) => ({
      productId: item.slug,
      title: item.title,
      quantity: item.quantity,
      price: item.price,
      lineTotal: item.lineTotal,
    })),
    total: value.total,
    belongsToAccount: Boolean(value.user),
    payment: {
      method: payment.method,
      mode: payment.mode,
      status: payment.status,
      last4: payment.last4,
      reference: payment.reference,
    },
    ...(includeCustomer && value.customer
      ? {
          customer: {
            name: value.customer.name,
            contact: value.customer.contact,
            comment: value.customer.comment ?? '',
          },
        }
      : {}),
    createdAt: value.createdAt,
  };
}

export function serializeAnimal(animal) {
  const curatorSlug =
    animal.curator && typeof animal.curator === 'object'
      ? animal.curator.slug
      : null;

  return {
    id: animal._id.toString(),
    name: animal.name,
    species: animal.species,
    breed: animal.breed,
    sex: animal.sex,
    ageMonths: animal.ageMonths,
    city: animal.city,
    image: animal.image ?? '',
    description: animal.description,
    traits: animal.traits ?? [],
    vaccinated: Boolean(animal.vaccinated),
    sterilized: Boolean(animal.sterilized),
    curatorId: curatorSlug,
    ownerId: animal.owner ? animal.owner.toString() : null,
    createdAt: animal.createdAt,
  };
}
