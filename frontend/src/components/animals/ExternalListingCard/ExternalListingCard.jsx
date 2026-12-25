import {
  ArrowUpRight,
  CalendarDays,
  ExternalLink,
  MapPin,
  Mars,
  UserRound,
  Venus,
} from 'lucide-react';
import { AnimalImage, AvitoBadge, Card } from '@/components/ui';
import { SEX_LABELS, SPECIES_LABELS } from '@/data/reference';
import { formatAge } from '@/utils/formatAge';
import { cn } from '@/utils/cn';
import styles from './ExternalListingCard.module.css';

function formatPrice(listing) {
  if (listing.isFree) return 'Бесплатно';
  if (Number.isFinite(listing.price)) {
    return `${new Intl.NumberFormat('ru-RU').format(listing.price)} ₽`;
  }
  return listing.priceText || 'Цена не указана';
}

/**
 * Карточка внешнего объявления Авито в общем каталоге.
 *
 * В отличие от AnimalCard она не ведёт на внутреннюю анкету: заголовок,
 * фото и кнопка «На Авито» открывают оригинальное объявление. Если актор
 * вернул ссылку на профиль продавца, она показывается отдельной ссылкой;
 * телефон продавца не собирается и не отображается.
 */
export function ExternalListingCard({ listing, className }) {
  const speciesLabel = SPECIES_LABELS[listing.species] ?? 'Питомец';
  const sexLabel = listing.sex ? SEX_LABELS[listing.sex] : null;
  const SexIcon = listing.sex === 'male' ? Mars : Venus;
  const ageLabel = listing.ageMonths ? formatAge(listing.ageMonths) : null;
  const breedLabel = [speciesLabel, listing.breed].filter(Boolean).join(' · ');
  const description = listing.description?.trim();
  const traits = Array.isArray(listing.traits) ? listing.traits.slice(0, 4) : [];

  const careFacts = [];
  if (listing.vaccinated === true) careFacts.push('Есть прививки');
  if (listing.sterilized === true) careFacts.push('Стерилизация');

  const facts = [
    ...traits.map((trait) => trait),
    ...careFacts,
  ].slice(0, 5);

  const priceLabel = formatPrice(listing);
  const sellerLabel =
    listing.sellerName && listing.sellerName !== 'Пользователь'
      ? listing.sellerName
      : listing.sellerType || listing.sellerName || '';

  return (
    <Card
      as="article"
      className={cn(styles.card, className)}
      aria-label={`${listing.title}: объявление с Авито, ${listing.city}. ${priceLabel}.`}
    >
      <div className={styles.media}>
        <a
          className={styles.mediaLink}
          href={listing.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Открыть объявление «${listing.title}» на Авито`}
        >
          <AnimalImage
            animal={listing}
            className={styles.image}
            alt={`${listing.title} — ${listing.city}`}
            width="900"
            height="720"
            loading="lazy"
            decoding="async"
          />
          <AvitoBadge isDemo={listing.isDemo} className={styles.sourceBadge} />
          <span className={styles.arrow} aria-hidden="true">
            <ExternalLink />
          </span>
        </a>
      </div>

      <div className={styles.body}>
        <div className={styles.heading}>
          <div className={styles.titleGroup}>
            <h3 className={styles.name}>
              <a href={listing.url} target="_blank" rel="noopener noreferrer">
                {listing.title}
              </a>
            </h3>
            <p className={styles.breed}>{breedLabel}</p>
          </div>
          <span className={styles.price}>{priceLabel}</span>
        </div>

        <ul className={styles.meta}>
          {ageLabel && (
            <li>
              <CalendarDays aria-hidden="true" />
              {ageLabel}
            </li>
          )}
          {sexLabel && (
            <li>
              <SexIcon aria-hidden="true" />
              {sexLabel}
            </li>
          )}
          <li>
            <MapPin aria-hidden="true" />
            {listing.city}
          </li>
        </ul>

        {description && <p className={styles.description}>{description}</p>}

        {facts.length > 0 && (
          <ul className={styles.facts} aria-label="Кратко о питомце">
            {facts.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
        )}

        <div className={styles.contactRow}>
          <div className={styles.contactInfo}>
            {sellerLabel && (
              <span className={styles.seller}>
                <UserRound aria-hidden="true" />
                {sellerLabel}
              </span>
            )}
            {listing.sellerProfileUrl && (
              <a
                className={styles.profileLink}
                href={listing.sellerProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Профиль продавца
              </a>
            )}
          </div>

          <a
            className={styles.sourceLink}
            href={listing.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            На Авито
            <ArrowUpRight aria-hidden="true" />
          </a>
        </div>
      </div>
    </Card>
  );
}
