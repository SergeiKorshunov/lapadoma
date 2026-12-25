import { Check, Mail, Sparkles } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs/Breadcrumbs';
import { Button, Card } from '@/components/ui';
import { SHELTER_CONTACT } from '@/data/reference';
import styles from './AnimalEditorLayout.module.css';

const tips = [
  {
    title: 'Пара слов о характере',
    text: 'Расскажите, как питомец относится к людям, детям и другим животным.',
  },
  {
    title: 'Понятное фото',
    text: 'Лучше всего подойдёт кадр при дневном свете, где питомец виден целиком.',
  },
  {
    title: 'Честно о здоровье',
    text: 'Отметьте прививки и стерилизацию — так будущему хозяину проще решиться.',
  },
];

/**
 * Общий каркас страниц добавления и редактирования объявления:
 * хлебные крошки, заголовок, карточка формы и колонка с подсказками.
 * Саму форму передаём через children.
 */
export function AnimalEditorLayout({ breadcrumbs, kicker, title, lead, children }) {
  return (
    <div className={styles.page}>
      <div className="container">
        <Breadcrumbs items={breadcrumbs} />

        <header className={styles.head}>
          <p className={styles.kicker}>{kicker}</p>
          <h1 className={styles.title}>{title}</h1>
          <p className={styles.lead}>{lead}</p>
        </header>

        <div className={styles.layout}>
          <Card className={styles.formCard}>{children}</Card>

          <aside className={styles.aside} aria-label="Подсказки по заполнению">
            <Card className={styles.tips}>
              <span className={styles.tipsIcon} aria-hidden="true">
                <Sparkles />
              </span>
              <h2 className={styles.asideTitle}>Что поможет найти дом</h2>

              <ul className={styles.tipsList}>
                {tips.map((tip) => (
                  <li key={tip.title}>
                    <span className={styles.check} aria-hidden="true">
                      <Check />
                    </span>
                    <div>
                      <strong>{tip.title}</strong>
                      <p>{tip.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>

            <Card className={styles.helpCard}>
              <h2>Не получается заполнить?</h2>
              <p>Напишите куратору — поможем составить текст объявления и выбрать фото.</p>
              <Button
                as="a"
                href={`mailto:${SHELTER_CONTACT.email}`}
                variant="secondary"
                size="sm"
                leftIcon={Mail}
              >
                Написать куратору
              </Button>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  );
}
