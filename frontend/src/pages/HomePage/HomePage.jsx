import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, HeartHandshake, PawPrint, Plus, Sparkles } from 'lucide-react';
import { AnimalGrid } from '@/components/animals/AnimalGrid/AnimalGrid';
import { FilterBar } from '@/components/animals/FilterBar/FilterBar';
import { HeroSection } from '@/components/home/HeroSection/HeroSection';
import { CuratorsTeaser } from '@/components/home/CuratorsTeaser/CuratorsTeaser';
import { Button, Card, ErrorState, Loader, Pagination } from '@/components/ui';
import { PAGE_SIZE } from '@/data/reference';
import { useAnimalFilters } from '@/hooks/useAnimalFilters';
import { useAnimals } from '@/hooks/useAnimals';
import { useCurators } from '@/hooks/useCurators';
import { useExternalListings } from '@/hooks/useExternalListings';
import { pluralize } from '@/utils/formatAge';
import styles from './HomePage.module.css';

export function HomePage() {
  const { animals, status, error, refetch } = useAnimals();
  const { curators } = useCurators();
  const { listings: externalListings, isDemo: externalIsDemo } = useExternalListings();
  const {
    filters,
    page,
    totalPages,
    total,
    from,
    to,
    cities,
    paginatedAnimals,
    filterKey,
    applyFilters,
    resetFilters,
    setPage,
  } = useAnimalFilters(animals, curators, externalListings);

  const resultsTopRef = useRef(null);
  const lastScrollKeyRef = useRef(`${filterKey}|${page}`);

  /**
   * После применения фильтров или перехода на другую страницу пагинации
   * плавно подводим пользователя к началу результатов. При первом рендере
   * (и при двойном вызове эффектов в StrictMode) ничего не делаем.
   */
  useEffect(() => {
    const nextKey = `${filterKey}|${page}`;
    if (lastScrollKeyRef.current === nextKey) return;
    lastScrollKeyRef.current = nextKey;

    const node = resultsTopRef.current;
    if (!node) return;

    const top = node.getBoundingClientRect().top + window.scrollY - 96;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  }, [filterKey, page]);

  const petsCountLabel = `${total} ${pluralize(
    total,
    'питомец',
    'питомца',
    'питомцев',
  )}`;

  const sourceDescription =
    filters.source === 'avito'
      ? 'Это объявления других авторов с Авито. Мы показываем их, чтобы помочь питомцам найти дом; связь и условия уточняйте на Авито.'
      : filters.source === 'shelter'
        ? 'Наши подопечные привиты и готовы к переезду. Нажмите на карточку, чтобы узнать характер и историю.'
        : 'В каталоге — подопечные приюта и объявления с Авито. Карточки с пометкой «Из Авито» ведут на исходные объявления.';

  return (
    <>
      <title>ЛапаДома — приют для кошек и собак</title>

      <HeroSection />

      <div className={styles.filterWrap}>
        <div className="container">
          {/*
            key={filterKey} перемонтирует форму, когда меняется URL:
            так defaultValue снова совпадают с активными фильтрами
            (важно для кнопки «назад» и ссылок с /curators).
          */}
          <FilterBar
            key={filterKey}
            filters={filters}
            curators={curators}
            cities={cities}
            onApply={applyFilters}
            onReset={resetFilters}
          />
        </div>
      </div>

      <section id="animals" className={styles.listSection} aria-labelledby="animals-title">
        <div className="container">
          <div className={styles.resultsTop} ref={resultsTopRef}>
            <div className={styles.sectionHead}>
              <div>
                <p className={styles.kicker}>Ищут дом</p>
                <h2 id="animals-title" className={styles.sectionTitle}>
                  Питомцы, которые ищут дом
                </h2>
              </div>

              <div className={styles.sectionMeta}>
                <span className={styles.counter}>
                  <PawPrint aria-hidden="true" />
                  {petsCountLabel}
                </span>
                <p>{sourceDescription}</p>
                {externalIsDemo &&
                  externalListings.length > 0 &&
                  filters.source !== 'shelter' && (
                    <p className={styles.demoNote}>
                      Демо-режим: объявления Авито сейчас взяты из fixture-файла.
                    </p>
                  )}
              </div>
            </div>

            {status === 'ready' && (
              <div className={styles.resultsMeta} aria-live="polite">
                <span>
                  {total === 0
                    ? 'Ничего не найдено'
                    : `Показано ${from}–${to} из ${total}`}
                </span>{' '}
                <span>По {PAGE_SIZE} на странице</span>
              </div>
            )}
          </div>

          {status === 'loading' && <Loader size="lg" fullPage label="Ищем питомцев…" />}

          {status === 'error' && (
            <ErrorState
              title="Не удалось загрузить питомцев"
              message={error}
              onRetry={refetch}
            />
          )}

          {status === 'ready' && total === 0 && (
            <Card className={styles.empty}>
              <span className={styles.emptyIcon} aria-hidden="true">
                <PawPrint />
              </span>
              <h3>Никого не нашли</h3>
              <p>
                Попробуйте изменить фильтры — возможно, кто-то ждёт вас в другом городе
                или под другим возрастом.
              </p>
              <Button type="button" variant="secondary" onClick={resetFilters}>
                Сбросить фильтры
              </Button>
            </Card>
          )}

          {status === 'ready' && total > 0 && (
            <>
              <AnimalGrid animals={paginatedAnimals} />
              <Pagination
                page={page}
                totalPages={totalPages}
                onChange={setPage}
                className={styles.pagination}
              />
            </>
          )}
        </div>
      </section>

      <CuratorsTeaser />

      <section className={styles.missionSection} aria-labelledby="mission-title">
        <div className="container">
          <div className={styles.missionCard}>
            <div className={styles.missionContent}>
              <p className={styles.missionKicker}>
                <Sparkles aria-hidden="true" />
                Наша цель
              </p>
              <h2 id="mission-title" className={styles.missionTitle}>
                Чтобы слово «бездомный» осталось в прошлом.
              </h2>
              <p className={styles.missionText}>
                Мы бережно заботимся о каждом питомце, ищем ему семью и остаёмся на связи
                после переезда. Присоединяйтесь: иногда для большого чуда достаточно
                рассказать о собаке или кошке, которая ждёт именно вас.
              </p>

              <div className={styles.missionActions}>
                <Button as={Link} to="/account/animals/new" variant="accent" size="lg" leftIcon={Plus}>
                  Пристроить питомца
                </Button>
                <Button as="a" href="#animals" variant="secondary" size="lg" rightIcon={ArrowDown}>
                  Найти питомца
                </Button>
              </div>
            </div>

            <div className={styles.missionAside}>
              <span className={styles.quoteMark} aria-hidden="true">
                “
              </span>
              <blockquote className={styles.quote}>
                Мы не можем спасти всех, но для одного — станем всем миром.
              </blockquote>
              <p className={styles.quoteAuthor}>
                <HeartHandshake aria-hidden="true" />
                Команда приюта «ЛапаДома»
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
