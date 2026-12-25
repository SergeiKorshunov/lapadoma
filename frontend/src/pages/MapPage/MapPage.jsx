import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Cat, Dog, ExternalLink, MapPin, X } from 'lucide-react';
import { AnimalImage, Breadcrumbs, Card } from '@/components/ui';
import { YandexMap } from '@/components/map/YandexMap/YandexMap';
import { useAnimals } from '@/hooks/useAnimals';
import { useExternalListings } from '@/hooks/useExternalListings';
import { CITIES, MAP_LOCATIONS, SPECIES_LABELS } from '@/data/reference';
import { cn } from '@/utils/cn';
import { pluralize } from '@/utils/formatAge';
import styles from './MapPage.module.css';

const YANDEX_API_KEY = import.meta.env.VITE_YANDEX_MAPS_API_KEY;

function getCityCenter(city) {
  if (!city) return null;
  if (MAP_LOCATIONS[city]) return MAP_LOCATIONS[city];

  // Если Авито вернул длинное название вроде «Симферополь, район ...»,
  // ставим метку в центр основного города.
  const cityName = CITIES.find((name) => city.includes(name));
  return cityName ? MAP_LOCATIONS[cityName] : null;
}

function MapListItem({ item, highlighted }) {
  const SpeciesIcon = item.species === 'dog' ? Dog : Cat;
  const speciesLabel = SPECIES_LABELS[item.species] ?? 'Питомец';
  const imageAnimal = { image: item.image, species: item.species };

  const content = (
    <>
      <AnimalImage
        animal={imageAnimal}
        className={styles.photo}
        alt={`${item.name} — ${speciesLabel.toLowerCase()}`}
        width="80"
        height="80"
        loading="lazy"
      />
      <span className={styles.itemText}>
        <span className={styles.itemName}>{item.name}</span>
        <span className={styles.itemSpecies}>
          <SpeciesIcon className={styles.speciesIcon} aria-hidden="true" />
          {speciesLabel}
        </span>
      </span>
    </>
  );

  return (
    <li className={cn(styles.item, highlighted && styles.itemHighlighted)}>
      {item.source === 'shelter' ? (
        <Link to={item.to} className={styles.itemMain}>
          {content}
        </Link>
      ) : (
        <a
          href={item.externalUrl}
          className={styles.itemMain}
          target="_blank"
          rel="noopener noreferrer"
        >
          {content}
        </a>
      )}

      {item.source === 'avito' && item.sellerUrl && (
        <a
          href={item.sellerUrl}
          className={styles.sellerLink}
          target="_blank"
          rel="noopener noreferrer"
        >
          <ExternalLink aria-hidden="true" />
          Профиль продавца
        </a>
      )}
    </li>
  );
}

function CityPanel({ group, highlightedAnimalId, onClose }) {
  const items = useMemo(() => {
    if (!highlightedAnimalId) return group.items;
    return [...group.items].sort((a, b) => {
      const aSelected = a.source === 'shelter' && a.id === highlightedAnimalId;
      const bSelected = b.source === 'shelter' && b.id === highlightedAnimalId;
      return Number(bSelected) - Number(aSelected);
    });
  }, [group.items, highlightedAnimalId]);

  return (
    <aside className={styles.panel} aria-label={`Питомцы и объявления в ${group.city}`}>
      <div className={styles.panelHead}>
        <div>
          <p className={styles.panelKicker}>Город</p>
          <h2 className={styles.panelTitle}>{group.city}</h2>
          <p className={styles.panelCount}>
            {group.items.length}{' '}
            {pluralize(group.items.length, 'карточка', 'карточки', 'карточек')}
          </p>
        </div>
        <button
          type="button"
          className={styles.closeButton}
          onClick={onClose}
          aria-label="Закрыть список"
        >
          <X aria-hidden="true" />
        </button>
      </div>

      <ul className={styles.list}>
        {items.map((item) => (
          <MapListItem
            key={item.key}
            item={item}
            highlighted={item.source === 'shelter' && item.id === highlightedAnimalId}
          />
        ))}
      </ul>
    </aside>
  );
}

/**
 * Страница карты: все животные приюта и активные объявления Авито
 * сгруппированы по городам. По клику на маркер открывается список.
 */
export function MapPage() {
  const [searchParams] = useSearchParams();
  const highlightedAnimalId = searchParams.get('animal');
  const { animals } = useAnimals();
  const { listings } = useExternalListings();
  const [selectedCity, setSelectedCity] = useState(null);

  const items = useMemo(
    () => [
      ...animals.map((animal) => ({
        key: `animal-${animal.id}`,
        id: animal.id,
        name: animal.name,
        species: animal.species,
        image: animal.image,
        city: animal.city,
        source: 'shelter',
        to: `/animals/${animal.id}`,
        externalUrl: null,
        sellerUrl: null,
      })),
      ...listings.map((listing) => ({
        key: `avito-${listing.id}`,
        id: listing.id,
        name: listing.title,
        species: listing.species,
        image: listing.image,
        city: listing.city,
        source: 'avito',
        to: null,
        externalUrl: listing.url,
        sellerUrl: listing.sellerProfileUrl,
      })),
    ],
    [animals, listings],
  );

  const markers = useMemo(() => {
    const groups = new Map();

    for (const item of items) {
      const coords = getCityCenter(item.city);
      if (!coords) continue;

      if (!groups.has(item.city)) {
        groups.set(item.city, { city: item.city, coords, items: [] });
      }
      groups.get(item.city).items.push(item);
    }

    return [...groups.values()]
      .map((group) => ({ ...group, total: group.items.length }))
      .sort((a, b) => a.city.localeCompare(b.city, 'ru'));
  }, [items]);

  useEffect(() => {
    if (!highlightedAnimalId) return;

    const animal = items.find(
      (item) => item.source === 'shelter' && item.id === highlightedAnimalId,
    );
    if (animal) setSelectedCity(animal.city);
  }, [highlightedAnimalId, items]);

  const selectedGroup = markers.find((group) => group.city === selectedCity) ?? null;

  return (
    <div className={styles.page}>
      <title>Карта питомцев и объявлений — ЛапаДома</title>

      <div className="container">
        <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: 'Карта' }]} />

        <section className={styles.intro} aria-labelledby="map-title">
          <p className={styles.kicker}>Карта Крыма</p>
          <h1 id="map-title" className={styles.title}>
            Питомцы <span className={styles.titleAccent}>на карте</span>
          </h1>
          <p className={styles.lead}>
            Нажмите на маркер города, чтобы увидеть животных приюта и объявления с Авито.
            Метка стоит в центре города, поэтому она показывает город, а не точный адрес.
          </p>
        </section>

        {!YANDEX_API_KEY ? (
          <Card className={styles.notice}>
            <MapPin className={styles.noticeIcon} aria-hidden="true" />
            <div>
              <h2 className={styles.noticeTitle}>Карта не подключена</h2>
              <p className={styles.noticeText}>
                Добавьте ключ JavaScript API Яндекс.Карт в <code>frontend/.env</code> —
                переменную <code>VITE_YANDEX_MAPS_API_KEY</code> — и перезапустите Vite.
              </p>
            </div>
          </Card>
        ) : (
          <section className={styles.mapSection} aria-label="Карта питомцев и объявлений">
            <div className={styles.mapShell}>
              <YandexMap
                markers={markers}
                selectedCity={selectedCity}
                onSelectCity={setSelectedCity}
                apiKey={YANDEX_API_KEY}
              />

              {selectedGroup && (
                <CityPanel
                  group={selectedGroup}
                  highlightedAnimalId={highlightedAnimalId}
                  onClose={() => setSelectedCity(null)}
                />
              )}
            </div>

            <p className={styles.mapNote}>
              <MapPin aria-hidden="true" />
              Маркеры показывают количество карточек в городе. Внутри списка — животные
              приюта и объявления Авито.
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
