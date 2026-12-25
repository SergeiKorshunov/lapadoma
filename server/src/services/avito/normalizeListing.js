import { avitoEnv } from '../../config/env.js';

/**
 * Превращает «сырой» элемент из Apify-датасета или fixture в единый формат
 * нашей коллекции ExternalListing.
 *
 * Разные акторы Apify отдают разные имена полей, поэтому здесь собраны
 * распространённые варианты: id/listingId/itemId, url/listingUrl/link,
 * images/photos/pictures, seller/sellerUrl и т. п. Это позволяет позже
 * заменить актор без переписывания модели и фронтенда.
 */

const ADOPTION_PATTERN =
  /(отдам|отдаю|отдаём|отдаем|отдадим|бесплатно|даром|в добрые руки|в добрые ручки|в хорошие руки|ищет дом|ищут дом|ищем дом|ищет семью|ищут семью|ищет хозя|ищут хозя|нужен дом|нужна семья|пристраива|найденыш|найдёныш|подобран|подобрали|приют)/iu;

const NEGATIVE_PATTERN =
  /(продам|продаю|продаётся|продается|куплю|возьму|вязка|для вязки|питомник|передержка|зоогостиниц|зоогостиница|зоомагазин|пропал[аи]?(?![\p{L}])|потерялся|потерялась|потеряш)/iu;

function text(value) {
  return String(value ?? '')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function firstFilled(...values) {
  for (const value of values) {
    if (value === undefined || value === null) continue;
    if (typeof value === 'string' && value.trim() === '') continue;
    if (Array.isArray(value) && value.length === 0) continue;
    return value;
  }
  return null;
}

function toNumber(value) {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;

  const raw = String(value).toLowerCase();
  if (/бесплат|даром/.test(raw)) return 0;

  const digits = raw.replace(/[^\d.,]/g, '').replace(',', '.');
  if (!digits) return null;

  const number = Number.parseFloat(digits);
  return Number.isFinite(number) ? number : null;
}

function parsePrice(item) {
  const priceText = text(
    firstFilled(item.priceText, item.priceFormatted, item.price_formatted, item.priceLabel),
  );
  const numericPrice = toNumber(
    firstFilled(
      item.price,
      item.priceValue,
      item.price_value,
      item.priceRur,
      item.price_rub,
      priceText,
    ),
  );

  const price = numericPrice ?? (/(бесплат|даром)/i.test(priceText) ? 0 : null);
  return {
    price,
    priceText:
      priceText || (price === 0 ? 'Бесплатно' : price === null ? 'Цена не указана' : ''),
  };
}

function parseSex(item, attributes) {
  const explicit = text(firstFilled(item.sex, item.gender, attributes.get('пол'))).toLowerCase();

  if (/^(male|м|мальчик|самец|кобель|кот|пёс|пес)$/i.test(explicit)) return 'male';
  if (/^(female|ж|девочка|самка|сука|кошка)$/i.test(explicit)) return 'female';

  const combined = `${text(item.title)} ${text(item.description)}`;

  if (/(?<![\p{L}])(мальчик|самец|кобель)(?![\p{L}])/iu.test(combined)) return 'male';
  if (/(?<![\p{L}])(девочка|самка)(?![\p{L}])/iu.test(combined)) return 'female';
  return null;
}

/**
 * Достаёт возраст в месяцах из строки вроде «2,5 месяца», «1 год 3 месяца»,
 * «3-4 мес.». Если в тексте есть и годы, и месяцы, они суммируются.
 */
export function parseAgeMonths(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return Math.round(value);

  const raw = text(value).toLowerCase().replace(/,/g, '.');
  if (!raw) return null;

  if (/полгода/.test(raw)) return 6;

  const monthsMatch = raw.match(
    /(\d+(?:\.\d+)?)\s*(?:[-–]\s*(\d+(?:\.\d+)?)\s*)?(?:месяц(?:а|ев)?|мес\.?)/i,
  );
  const yearsMatch = raw.match(
    /(\d+(?:\.\d+)?)\s*(?:[-–]\s*(\d+(?:\.\d+)?)\s*)?(?:год(?:а|ов)?|лет|г\.)/i,
  );

  if (!monthsMatch && !yearsMatch) return null;

  const average = (match) => {
    const start = Number.parseFloat(match[1]);
    const end = match[2] ? Number.parseFloat(match[2]) : start;
    return (start + end) / 2;
  };

  let months = 0;
  if (yearsMatch) months += average(yearsMatch) * 12;
  if (monthsMatch) months += average(monthsMatch);

  // Защита от «0 месяцев» и абсурдных значений.
  const rounded = Math.round(months);
  if (rounded <= 0 || rounded > 360) return null;
  return rounded;
}

function parseDate(value) {
  if (value === null || value === undefined || value === '') return null;

  if (typeof value === 'number' || /^\d{10,13}$/.test(String(value))) {
    const numeric = Number(value);
    const milliseconds = numeric > 1e12 ? numeric : numeric * 1000;
    const date = new Date(milliseconds);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function collectAttributes(item) {
  const map = new Map();
  const sources = [
    item.attributes,
    item.parameters,
    item.params,
    item.properties,
    item.characteristics,
  ];

  for (const source of sources) {
    if (!source) continue;

    if (Array.isArray(source)) {
      for (const entry of source) {
        if (!entry || typeof entry !== 'object') continue;
        const name = text(entry.name ?? entry.key ?? entry.title);
        const value = text(entry.value ?? entry.text);
        if (name && value) map.set(name.toLowerCase(), value);
      }
      continue;
    }

    if (typeof source === 'object') {
      for (const [name, value] of Object.entries(source)) {
        if (value === null || value === undefined) continue;
        map.set(text(name).toLowerCase(), text(value));
      }
    }
  }

  return map;
}

function findAttribute(attributes, ...needles) {
  for (const [name, value] of attributes) {
    if (needles.some((needle) => name.includes(needle))) return value;
  }
  return null;
}

/** «Нет», «Не указано» в атрибутах означают отсутствие данных, а не значение. */
function optionalText(value) {
  const normalized = text(value);
  return /^(нет|не указана|не указано|неизвестно)$/i.test(normalized)
    ? ''
    : normalized;
}

function parseBoolean(value) {
  if (typeof value === 'boolean') return value;
  if (value === null || value === undefined) return null;

  const raw = text(value).toLowerCase();
  if (!raw) return null;

  if (/^(нет|не |отсутств|не сделана|не сделан|не привит)/i.test(raw)) return false;
  if (/^(да|есть|сделана|сделан|привит|привита|кастрирован|стерилизован|стерилизована)/i.test(raw)) {
    return true;
  }
  return null;
}

function extractImages(item) {
  const candidates = [
    item.images,
    item.photos,
    item.pictures,
    item.imageUrls,
    item.image_urls,
    item.imageUrl,
    item.image_url,
    item.image,
    item.photo,
  ];

  const images = [];

  for (const candidate of candidates) {
    if (!candidate) continue;
    const list = Array.isArray(candidate) ? candidate : [candidate];

    for (const entry of list) {
      const url =
        typeof entry === 'string'
          ? entry
          : entry?.url ?? entry?.src ?? entry?.imageUrl ?? entry?.image;
      const normalized = text(url);
      if (
        normalized &&
        (normalized.startsWith('http://') ||
          normalized.startsWith('https://') ||
          normalized.startsWith('/images/')) &&
        !images.includes(normalized)
      ) {
        images.push(normalized);
      }
    }
  }

  return images.slice(0, 8);
}

function extractExternalId(item, url) {
  const explicit = firstFilled(
    item.externalId,
    item.id,
    item.listingId,
    item.itemId,
    item.adId,
    item.ad_id,
  );
  if (explicit !== null) return String(explicit);

  // В URL объявления Авито обычно есть числовой id: .../name_1234567890.
  const fromUrl = String(url).match(/(?:^|[/_-])(\d{6,})(?:[/?#]|$)/);
  if (fromUrl) return fromUrl[1];

  // Последний резерв: сам URL. Это стабильный ключ для дедупликации.
  return url;
}

const CAT_WORDS =
  /(?<![\p{L}])(?:кот(?:ы|а|у|е|ов|ик|ика|ику|ики|иков|ёнок|енок|ёнка|енка|ёнку|енку|ята|ят|ятами|ятах)?|кошк[а-яё]*|koshki|cats?)(?![\p{L}])/iu;
const DOG_WORDS =
  /(?<![\p{L}])(?:собак[а-яё]*|собач[а-яё]*|щен[а-яё]*|пёс[а-яё]*|пес[а-яё]*|sobaki|dogs?)(?![\p{L}])/iu;

function detectSpeciesInText(value) {
  const haystack = text(value).toLowerCase();
  if (!haystack) return null;

  const hasCat = CAT_WORDS.test(haystack);
  const hasDog = DOG_WORDS.test(haystack);

  if (hasCat && !hasDog) return 'cat';
  if (hasDog && !hasCat) return 'dog';
  return null;
}

function extractSpecies(item, categoryText) {
  const explicit = text(item.species).toLowerCase();
  if (explicit === 'cat' || explicit === 'dog') return explicit;

  // Сначала категория объявления, потом заголовок, и только потом URL:
  // так актор не перепутает вид из-за служебного адреса поиска.
  return (
    detectSpeciesInText(categoryText) ??
    detectSpeciesInText(item.title) ??
    detectSpeciesInText(item.url)
  );
}

function extractCity(item, attributes, region) {
  const location =
    typeof item.location === 'string'
      ? item.location
      : item.location?.name ?? item.location?.city;
  const addressCity =
    typeof item.address === 'string'
      ? ''
      : item.address?.city;

  const candidates = [
    item.cityName,
    item.locationName,
    location,
    item.city,
    addressCity,
    findAttribute(attributes, 'город', 'населённый пункт', 'населенный пункт'),
  ]
    .map(text)
    .filter(Boolean);

  // У некоторых акторов city — это slug (simferopol), а человекочитаемый
  // город лежит в location («Симферополь»). Предпочитаем кириллицу,
  // но не строку с метро/временем в пути.
  const humanCity = candidates.find(
    (candidate) =>
      /[А-Яа-яЁё]/.test(candidate) && !/(мин\.|метро|километр|км\b)/i.test(candidate),
  );

  return humanCity ?? candidates[0] ?? region;
}

function extractSeller(item) {
  const seller = item.seller && typeof item.seller === 'object' ? item.seller : {};

  return {
    sellerName: text(
      firstFilled(
        item.sellerName,
        item.seller_name,
        seller.name,
        item.ownerName,
        item.authorName,
      ),
    ),
    sellerType: text(firstFilled(item.sellerType, item.seller_type, seller.type)),
    sellerProfileUrl: text(
      firstFilled(item.sellerProfileUrl, item.sellerUrl, seller.url, seller.profileUrl),
    ),
  };
}

function collectTraits(item, attributes) {
  const candidates = [
    item.traits,
    item.tags,
    item.character,
    findAttribute(attributes, 'характер'),
  ];

  for (const candidate of candidates) {
    if (!candidate) continue;
    const list = Array.isArray(candidate)
      ? candidate
      : String(candidate)
          .split(',')
          .map((value) => value.trim());

    const traits = list.map((value) => text(value)).filter(Boolean).slice(0, 8);
    if (traits.length) return traits;
  }

  return [];
}

function extractBoolean(item, attributes, itemKeys, attributeNeedles) {
  for (const key of itemKeys) {
    if (Object.prototype.hasOwnProperty.call(item, key)) {
      const parsed = parseBoolean(item[key]);
      if (parsed !== null) return parsed;
    }
  }

  const attributeValue = findAttribute(attributes, ...attributeNeedles);
  return parseBoolean(attributeValue);
}

/**
 * @param {object} item — сырой элемент из Apify или fixture
 * @param {{ provider: 'fixture'|'apify', skipRelevance?: boolean }} options
 * @returns {object|null} нормализованное объявление или null, если оно не подходит
 */
export function normalizeListing(item, { provider, skipRelevance = false } = {}) {
  if (!item || typeof item !== 'object') return null;

  const title = text(firstFilled(item.title, item.name));
  const rawUrl = text(firstFilled(item.url, item.listingUrl, item.link, item.sourceUrl));
  const url = rawUrl.startsWith('/') ? `https://www.avito.ru${rawUrl}` : rawUrl;

  if (!title || !url) return null;
  if (item.isActive === false) return null;

  const categoryValue = firstFilled(
    item.categoryPath,
    item.category,
    item.categoryName,
    item.category_slug,
    item.rubric,
  );
  const categoryText = Array.isArray(categoryValue)
    ? categoryValue.map(text).join(' ')
    : typeof categoryValue === 'object' && categoryValue !== null
      ? [categoryValue.name, categoryValue.path, categoryValue.slug].map(text).join(' ')
      : text(categoryValue);

  const species = extractSpecies(item, categoryText);
  if (!species) return null;

  const description = text(
    firstFilled(item.description, item.text, item.body, item.fullDescription),
  );
  const { price, priceText } = parsePrice(item);
  const attributes = collectAttributes(item);

  // Нас интересуют объявления «отдам / бесплатно / в добрые руки», а не продажа.
  if (avitoEnv.onlyFreeAdoption && !skipRelevance) {
    const haystack = `${title} ${description}`;
    if (NEGATIVE_PATTERN.test(haystack)) return null;
    if (price !== null && price > avitoEnv.maxAdoptionPrice) return null;
    if (toNumber(price) > 0 && !ADOPTION_PATTERN.test(haystack)) return null;
    if (price === null && !ADOPTION_PATTERN.test(haystack)) return null;
  }

  const region = text(firstFilled(item.region, item.regionName, item.location?.region)) || avitoEnv.regionName;
  const images = extractImages(item);
  const seller = extractSeller(item);
  const sex = parseSex(item, attributes);
  const ageCandidates = [
    item.ageMonths,
    item.age,
    findAttribute(attributes, 'возраст'),
    // Если возраста нет в отдельных полях, пробуем вытащить его из текста.
    // Это эвристика: «2 месяца» в описании обычно означает возраст питомца.
    title,
    description,
  ];
  let ageMonths = null;
  for (const candidate of ageCandidates) {
    ageMonths = parseAgeMonths(candidate);
    if (ageMonths !== null) break;
  }

  const externalId = extractExternalId(item, url);

  return {
    source: 'avito',
    externalId,
    url,
    title,
    description: description.slice(0, 4000),
    price,
    priceText,
    species,
    breed: optionalText(firstFilled(item.breed, findAttribute(attributes, 'порода'))),
    sex,
    ageMonths,
    traits: collectTraits(item, attributes),
    vaccinated: extractBoolean(
      item,
      attributes,
      ['vaccinated', 'isVaccinated'],
      ['привив'],
    ),
    sterilized: extractBoolean(
      item,
      attributes,
      ['sterilized', 'isSterilized', 'neutered'],
      ['стерилиз', 'кастрир'],
    ),
    city: extractCity(item, attributes, region),
    region,
    images,
    image: images[0] ?? '',
    ...seller,
    publishedAt: parseDate(
      firstFilled(
        item.publishedAt,
        item.published_at,
        item.postedAt,
        item.posted_at,
        item.date,
        item.published,
        item.createdAt,
      ),
    ),
    provider,
    isDemo: provider === 'fixture',
    matchedQueries: Array.isArray(item.matchedQueries)
      ? item.matchedQueries.map(text).filter(Boolean)
      : [text(firstFilled(item.query, item.searchQuery))].filter(Boolean),
  };
}
