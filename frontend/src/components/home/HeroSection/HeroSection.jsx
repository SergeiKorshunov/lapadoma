import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUpRight, Heart, PawPrint } from 'lucide-react';
import { AnimalImage, Button } from '@/components/ui';
import { SHELTER_CONTACT } from '@/data/reference';
import { useAnimalsStore } from '@/store/useAnimalsStore';
import { formatAge, pluralize } from '@/utils/formatAge';
import styles from './HeroSection.module.css';

/**
 * Первый экран главной. Данные для коллажа и счётчиков берутся из Zustand,
 * поэтому цифры всегда совпадают с реальным списком питомцев.
 */
export function HeroSection() {
  const animals = useAnimalsStore((state) => state.animals);

  const mainAnimal = animals.find((animal) => animal.name === 'Марфа') ?? animals[0];
  const secondAnimal =
    animals.find((animal) => animal.name === 'Байкал') ?? animals[1] ?? animals[0];

  if (!mainAnimal) return null;

  const citiesCount = new Set(animals.map((animal) => animal.city)).size;
  const animalsWord = pluralize(animals.length, 'питомец', 'питомца', 'питомцев');
  const animalsVerb = pluralize(animals.length, 'ждёт', 'ждут', 'ждут');
  const citiesWord = pluralize(citiesCount, 'город', 'города', 'городов');

  return (
    <section className={styles.hero}>
      <div className="container">
        <div className={styles.inner}>
          <div className={styles.content}>
            <span className={styles.eyebrow}>
              <span className={styles.eyebrowDot} aria-hidden="true" />
              Приют «ЛапаДома» · {SHELTER_CONTACT.city}
            </span>

            <h1 className={styles.title}>
              Дом начинается
              <span className={styles.highlight}>с одной встречи.</span>
            </h1>

            <p className={styles.lead}>
              Здесь живут кошки и собаки, которые уже умеют доверять людям. Они ищут не
              идеальных хозяев, а своего человека — того, кто просто будет рядом.
            </p>

            <div className={styles.actions}>
              <Button as="a" href="#animals" size="lg" rightIcon={ArrowDown}>
                Найти питомца
              </Button>
              <Button
                as={Link}
                to="/account/animals/new"
                variant="secondary"
                size="lg"
                rightIcon={ArrowUpRight}
              >
                Пристроить питомца
              </Button>
            </div>

            <dl className={styles.stats}>
              <div>
                <dt>{animals.length}</dt>
                <dd>
                  {animalsWord} {animalsVerb} дом
                </dd>
              </div>
              <div>
                <dt>{citiesCount}</dt>
                <dd>{citiesWord} рядом</dd>
              </div>
              <div>
                <dt>4</dt>
                <dd>года заботы</dd>
              </div>
            </dl>
          </div>

          <div className={styles.visual}>
            <div className={styles.photoMain}>
              <AnimalImage
                animal={mainAnimal}
                alt={`${mainAnimal.name} — ${mainAnimal.breed.toLowerCase()} из приюта`}
                width="900"
                height="720"
                fetchPriority="high"
              />
            </div>

            <div className={styles.photoSmall}>
              <AnimalImage
                animal={secondAnimal}
                alt={`${secondAnimal.name} — ${secondAnimal.breed.toLowerCase()} из приюта`}
                width="900"
                height="720"
              />
            </div>

            <div className={styles.friendBadge}>
              <span className={styles.badgeIcon} aria-hidden="true">
                <Heart size={18} />
              </span>
              <span>
                <span className={styles.badgeTitle}>
                  {mainAnimal.name}, {formatAge(mainAnimal.ageMonths).toLowerCase()}
                </span>
                <span className={styles.badgeText}>уже ждёт знакомства</span>
              </span>
            </div>

            <div className={styles.seal} aria-hidden="true">
              <PawPrint size={22} />
              <span>лападома</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
