import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ArrowRight, Hand, PawPrint } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs/Breadcrumbs';
import { Button, Card, CuratorMark } from '@/components/ui';
import { useCurators } from '@/hooks/useCurators';
import { curatorThemeStyle } from '@/utils/curatorTheme';
import { withBasePath } from '@/utils/withBasePath';
import { pluralize } from '@/utils/formatAge';
import styles from './CuratorsPage.module.css';

const HERO_TILTS = [-7, 2, 8];

export function CuratorsPage() {
  const { curators } = useCurators();
  const animals = useSelector((state) => state.animals.animals);
  const animalsWord = pluralize(animals.length, 'подопечный', 'подопечных', 'подопечных');

  return (
    <div className={styles.page}>
      <title>Кураторы — ЛапаДома</title>

      <div className="container">
        <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: 'Кураторы' }]} />

        <section className={styles.hero} aria-labelledby="curators-title">
          <div className={styles.heroContent}>
            <p className={styles.kicker}>Люди приюта</p>
            <h1 id="curators-title" className={styles.title}>
              За каждым питомцем — <span className={styles.titleAccent}>человек</span>
            </h1>
            <p className={styles.lead}>
              Марина, Надежда и Сергей — кураторы «ЛапаДома». Они знают характеры своих
              подопечных, отвечают на вопросы и помогают будущим хозяевам. Выберите
              куратора и посмотрите, кто у него на попечении.
            </p>

            <dl className={styles.heroFacts}>
              <div>
                <dt>{curators.length}</dt>
                <dd>{pluralize(curators.length, 'куратор', 'куратора', 'кураторов')}</dd>
              </div>
              <div>
                <dt>{animals.length}</dt>
                <dd>{animalsWord}</dd>
              </div>
            </dl>
          </div>

          <div className={styles.heroArt} aria-hidden="true">
            {curators.map((curator, index) => (
              <span
                key={curator.id}
                className={styles.heroHand}
                style={{
                  ...curatorThemeStyle(curator),
                  '--tilt': `${HERO_TILTS[index] ?? 0}deg`,
                }}
              >
                <Hand />
                <span>{curator.name}</span>
              </span>
            ))}
          </div>
        </section>

        <section className={styles.listSection} aria-label="Кураторы приюта">
          <div className={styles.grid}>
            {curators.map((curator) => {
              const count = animals.filter((animal) => animal.curatorId === curator.id).length;
              const countWord = pluralize(count, 'питомец', 'питомца', 'питомцев');

              return (
                <Card
                  as="article"
                  key={curator.id}
                  id={curator.id}
                  className={styles.card}
                  style={curatorThemeStyle(curator)}
                >
                  <div className={styles.portraitWrap}>
                    <img
                      className={styles.portrait}
                      src={withBasePath(curator.image)}
                      alt={`Куратор ${curator.name}`}
                      width="900"
                      height="720"
                      loading="lazy"
                      decoding="async"
                    />
                    <CuratorMark
                      curator={curator}
                      variant="icon"
                      className={styles.handOverlay}
                    />
                  </div>

                  <div className={styles.cardBody}>
                    <div className={styles.metaRow}>
                      <p className={styles.role}>{curator.role}</p>
                      <span className={styles.experience}>{curator.experience}</span>
                    </div>

                    <h2 className={styles.name}>{curator.name}</h2>
                    <p className={styles.bio}>{curator.bio}</p>

                    <blockquote className={styles.quote}>
                      «{curator.quote}»
                    </blockquote>

                    <div className={styles.cardFooter}>
                      <span className={styles.count}>
                        <PawPrint aria-hidden="true" />
                        {count} {countWord}
                      </span>
                      <Button
                        as={Link}
                        to={`/?curator=${curator.id}`}
                        variant="secondary"
                        size="sm"
                        rightIcon={ArrowRight}
                      >
                        Питомцы
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>

        <Card className={styles.note}>
          <span className={styles.noteIcon} aria-hidden="true">
            <Hand />
          </span>
          <div>
            <h2 className={styles.noteTitle}>Куратор — это человек, который рядом</h2>
            <p className={styles.noteText}>
              Куратор не просто «ведёт карточку»: он знает привычки питомца, помогает
              подготовить дом к переезду и остаётся на связи после того, как животное
              обрело семью. Если сомневаетесь, с кем поговорить, — выберите куратора
              и напишите ему.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
