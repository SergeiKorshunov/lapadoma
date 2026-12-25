import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  Cat,
  Dog,
  HeartHandshake,
  Mail,
  MapPin,
  Mars,
  Phone,
  Venus,
} from 'lucide-react';
import { AnimalGrid } from '@/components/animals/AnimalGrid/AnimalGrid';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs/Breadcrumbs';
import {
  AnimalImage,
  Button,
  Card,
  CuratorMark,
  ErrorState,
  Loader,
} from '@/components/ui';
import { NotFoundPage } from '@/pages/NotFoundPage/NotFoundPage';
import { SEX_LABELS, SPECIES_LABELS } from '@/data/reference';
import { useAnimals } from '@/hooks/useAnimals';
import { useCurators } from '@/hooks/useCurators';
import { curatorThemeStyle } from '@/utils/curatorTheme';
import { formatAge } from '@/utils/formatAge';
import { formatDate } from '@/utils/formatDate';
import { getInitials } from '@/utils/getInitials';
import styles from './AnimalPage.module.css';

export function AnimalPage() {
  const { animalId } = useParams();
  const { animals, status, error, refetch } = useAnimals();
  const { curators, refetch: refetchCurators } = useCurators();
  const animal = animals.find((item) => item.id === animalId);

  if (status === 'loading') {
    return (
      <div className={styles.page}>
        <div className="container">
          <Loader size="lg" fullPage label="Загружаем анкету питомца…" />
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className={styles.page}>
        <div className="container">
          <ErrorState
            title="Не удалось загрузить анкету"
            message={error}
            onRetry={refetch}
          />
        </div>
      </div>
    );
  }

  if (!animal) {
    return (
      <NotFoundPage
        title="Мы не нашли этого питомца"
        description="Возможно, он уже нашёл свой дом или объявление удалили. Загляните к остальным подопечным — там точно есть тот, кто ждёт встречи."
      />
    );
  }

  const SpeciesIcon = animal.species === 'cat' ? Cat : Dog;
  const SexIcon = animal.sex === 'male' ? Mars : Venus;
  const speciesLabel = SPECIES_LABELS[animal.species];
  const sexLabel = SEX_LABELS[animal.sex];
  const curator = curators.find((item) => item.id === animal.curatorId) ?? curators[0];

  if (!curator) {
    return (
      <div className={styles.page}>
        <div className="container">
          <ErrorState
            title="Не удалось найти куратора"
            message="Попробуйте обновить страницу или зайти чуть позже."
            onRetry={refetchCurators}
          />
        </div>
      </div>
    );
  }

  const mailtoHref = `mailto:${curator.email}?subject=${encodeURIComponent(
    `Хочу познакомиться с питомцем: ${animal.name}`,
  )}`;

  const otherAnimals = animals
    .filter((item) => item.id !== animal.id && item.species === animal.species)
    .slice(0, 3);

  const traits = Array.isArray(animal.traits) ? animal.traits : [];

  const facts = [
    { label: 'Пол', value: sexLabel },
    { label: 'Возраст', value: formatAge(animal.ageMonths) },
    { label: 'Порода', value: animal.breed },
    { label: 'Город', value: animal.city },
    { label: 'Вакцинация', value: animal.vaccinated ? 'Сделана' : 'Пока нет' },
    { label: 'Стерилизация', value: animal.sterilized ? 'Сделана' : 'Пока нет' },
  ];

  return (
    <div className={styles.page}>
      <title>{`${animal.name} ищет дом — ЛапаДома`}</title>

      <div className="container">
        <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: animal.name }]} />

        <div className={styles.layout}>
          <div className={styles.photoColumn}>
            <Card className={styles.photoCard}>
              <AnimalImage
                animal={animal}
                className={styles.photo}
                alt={`${animal.name} — ${animal.breed.toLowerCase()}`}
                width="900"
                height="720"
                fetchPriority="high"
              />
            </Card>

            <div className={styles.photoNote}>
              <HeartHandshake aria-hidden="true" />
              <p>
                Первое знакомство проходит в приюте или на передержке. Мы поможем всё
                организовать и ответим на вопросы.
              </p>
            </div>
          </div>

          <div className={styles.info}>
            <div className={styles.badges}>
              <span className={styles.badge}>
                <SpeciesIcon aria-hidden="true" />
                {speciesLabel}
              </span>
              <span className={`${styles.badge} ${styles.badgeAccent}`}>
                <SexIcon aria-hidden="true" />
                {sexLabel}
              </span>
            </div>

            <h1 className={styles.name}>{animal.name}</h1>

            {/*
              Куратор — человек, а не отдел приюта. Ладонь + имя ведут
              на страницу кураторов, где о нём можно прочитать подробнее.
            */}
            <Link
              to={`/curators#${curator.id}`}
              className={styles.curatorLink}
              aria-label={`Куратор ${curator.name}. Открыть страницу кураторов`}
            >
              <CuratorMark curator={curator} />
              <ArrowRight className={styles.curatorLinkArrow} aria-hidden="true" />
            </Link>

            <dl className={styles.facts}>
              {facts.map((fact) => (
                <div key={fact.label} className={styles.fact}>
                  <dt className={styles.factLabel}>{fact.label}</dt>
                  <dd className={styles.factValue}>{fact.value}</dd>
                </div>
              ))}
            </dl>

            <p className={styles.published}>
              <CalendarDays aria-hidden="true" />
              Объявление опубликовано {formatDate(animal.createdAt)}
            </p>

            <div className={styles.mapAction}>
              <Button
                as={Link}
                to={`/map?animal=${animal.id}`}
                variant="secondary"
                size="sm"
                leftIcon={MapPin}
              >
                Смотреть на карте
              </Button>
            </div>

            <section className={styles.block} aria-labelledby="about-title">
              <h2 id="about-title" className={styles.blockTitle}>
                О питомце
              </h2>
              <p className={styles.description}>{animal.description}</p>
            </section>

            {traits.length > 0 && (
              <section className={styles.block} aria-labelledby="traits-title">
                <h2 id="traits-title" className={styles.blockTitle}>
                  Характер
                </h2>
                <ul className={styles.traits}>
                  {traits.map((trait) => (
                    <li key={trait} className={styles.trait}>
                      {trait}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <Card className={styles.contactCard} style={curatorThemeStyle(curator)}>
              <p className={styles.contactKicker}>Знакомство</p>
              <h2 className={styles.contactTitle}>Хотите познакомиться?</h2>
              <p className={styles.contactText}>
                Напишите или позвоните куратору — {curator.name} расскажет о питомце
                подробнее и договорится об удобном времени встречи.
              </p>

              <div className={styles.curator}>
                <span className={styles.curatorAvatar} aria-hidden="true">
                  {getInitials(curator.name)}
                </span>
                <span>
                  <span className={styles.curatorName}>{curator.name}</span>
                  <span className={styles.curatorRole}>{curator.role}</span>
                </span>
              </div>

              <div className={styles.contactActions}>
                <Button
                  as="a"
                  href={curator.phoneHref}
                  variant="accent"
                  leftIcon={Phone}
                  aria-label={`Позвонить куратору ${curator.name}: ${curator.phoneLabel}`}
                >
                  {curator.phoneLabel}
                </Button>
                <Button
                  as="a"
                  href={mailtoHref}
                  variant="secondary"
                  leftIcon={Mail}
                >
                  Написать
                </Button>
              </div>
            </Card>
          </div>
        </div>

        {otherAnimals.length > 0 && (
          <section className={styles.more} aria-labelledby="more-title">
            <div className={styles.moreHead}>
              <div>
                <p className={styles.kicker}>Ещё ждут дом</p>
                <h2 id="more-title" className={styles.moreTitle}>
                  Другие подопечные
                </h2>
              </div>
              <Link to="/" className={styles.allLink}>
                Все питомцы
                <ArrowRight aria-hidden="true" />
              </Link>
            </div>

            <AnimalGrid animals={otherAnimals} />
          </section>
        )}
      </div>
    </div>
  );
}
