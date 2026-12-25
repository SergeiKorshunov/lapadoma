import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, Cat, Dog, MapPin, Mars, Venus } from 'lucide-react';
import { AnimalImage, Card, CuratorMark } from '@/components/ui';
import { SEX_LABELS, SPECIES_LABELS } from '@/data/reference';
import { useCurator } from '@/hooks/useCurator';
import { formatAge } from '@/utils/formatAge';
import { cn } from '@/utils/cn';
import styles from './AnimalCard.module.css';

/**
 * Карточка питомца для списков на главной и в личном кабинете.
 * Вся карточка — ссылка на детальную страницу.
 */
export function AnimalCard({ animal, className }) {
  const SpeciesIcon = animal.species === 'cat' ? Cat : Dog;
  const SexIcon = animal.sex === 'male' ? Mars : Venus;
  const ageLabel = formatAge(animal.ageMonths);
  const speciesLabel = SPECIES_LABELS[animal.species];
  const sexLabel = SEX_LABELS[animal.sex];
  const curator = useCurator(animal.curatorId);

  return (
    <Card
      as={Link}
      to={`/animals/${animal.id}`}
      interactive
      className={cn(styles.card, className)}
      aria-label={`${animal.name}: ${speciesLabel.toLowerCase()}, ${sexLabel.toLowerCase()}, ${ageLabel}, ${animal.city}.${curator ? ` Куратор — ${curator.name}.` : ''} Открыть карточку питомца`}
    >
      <div className={styles.media}>
        <AnimalImage
          animal={animal}
          className={styles.image}
          alt={`${animal.name} — ${animal.breed}`}
          width="900"
          height="720"
          loading="lazy"
          decoding="async"
        />
        <span className={styles.species}>
          <SpeciesIcon aria-hidden="true" />
          {speciesLabel}
        </span>
        <span className={styles.arrow} aria-hidden="true">
          <ArrowUpRight />
        </span>
      </div>

      <div className={styles.body}>
        <div className={styles.heading}>
          <div className={styles.titleGroup}>
            <h3 className={styles.name}>{animal.name}</h3>
            <p className={styles.breed}>{animal.breed}</p>
          </div>
          <span className={styles.sex}>
            <SexIcon aria-hidden="true" />
            {sexLabel}
          </span>
        </div>

        <ul className={styles.meta}>
          <li>
            <CalendarDays aria-hidden="true" />
            {ageLabel}
          </li>
          <li>
            <MapPin aria-hidden="true" />
            {animal.city}
          </li>
        </ul>

        {curator && (
          <div className={styles.curatorRow}>
            <CuratorMark curator={curator} />
          </div>
        )}
      </div>
    </Card>
  );
}
