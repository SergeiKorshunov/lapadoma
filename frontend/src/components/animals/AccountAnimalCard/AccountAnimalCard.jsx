import { Link } from 'react-router-dom';
import { Pencil, Trash2 } from 'lucide-react';
import { AnimalImage, Button, Card, CuratorMark } from '@/components/ui';
import { useCurator } from '@/hooks/useCurator';
import { formatAge } from '@/utils/formatAge';
import styles from './AccountAnimalCard.module.css';

/**
 * Карточка объявления в личном кабинете.
 * В отличие от публичной AnimalCard, здесь есть кнопки «Редактировать» и «Удалить».
 * Поэтому карточка не является одной большой ссылкой: ссылки только у фото и имени,
 * а кнопки — отдельные элементы (внутри ссылки их быть не должно).
 */
export function AccountAnimalCard({ animal, onDelete }) {
  const curator = useCurator(animal.curatorId);
  const detailPath = `/animals/${animal.id}`;
  const editPath = `/account/animals/${animal.id}/edit`;

  return (
    <Card as="article" className={styles.card}>
      <Link to={detailPath} className={styles.thumb} aria-label={`Открыть анкету питомца ${animal.name}`}>
        <AnimalImage
          animal={animal}
          alt={`${animal.name} — ${animal.breed}`}
          width="900"
          height="720"
          loading="lazy"
          decoding="async"
        />
      </Link>

      <div className={styles.body}>
        <div className={styles.top}>
          <div className={styles.titleGroup}>
            <h3 className={styles.name}>
              <Link to={detailPath}>{animal.name}</Link>
            </h3>
            <p className={styles.meta}>
              {animal.breed} · {formatAge(animal.ageMonths)} · {animal.city}
            </p>
          </div>

          {curator && <CuratorMark curator={curator} />}
        </div>

        <div className={styles.actions}>
          <Button
            as={Link}
            to={editPath}
            variant="secondary"
            size="sm"
            leftIcon={Pencil}
          >
            Редактировать
          </Button>
          <Button
            type="button"
            variant="ghostDanger"
            size="sm"
            leftIcon={Trash2}
            onClick={() => onDelete(animal)}
          >
            Удалить
          </Button>
        </div>
      </div>
    </Card>
  );
}
