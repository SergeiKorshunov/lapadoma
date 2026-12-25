import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Lock } from 'lucide-react';
import { AnimalEditorLayout } from '@/components/animals/AnimalEditorLayout/AnimalEditorLayout';
import { AnimalForm } from '@/components/animals/AnimalForm/AnimalForm';
import { Button, Card } from '@/components/ui';
import { NotFoundPage } from '@/pages/NotFoundPage/NotFoundPage';
import { useAnimals } from '@/hooks/useAnimals';
import { useAuth } from '@/hooks/useAuth';
import styles from './EditAnimalPage.module.css';

/**
 * Превращает объект животного в значения формы.
 * Характер (массив) показываем строкой через запятую — так его удобнее править.
 */
function toFormValues(animal) {
  return {
    name: animal.name,
    species: animal.species,
    breed: animal.breed,
    sex: animal.sex,
    ageMonths: animal.ageMonths,
    city: animal.city,
    curatorId: animal.curatorId,
    image: animal.image ?? '',
    description: animal.description ?? '',
    traits: Array.isArray(animal.traits) ? animal.traits.join(', ') : '',
    vaccinated: Boolean(animal.vaccinated),
    sterilized: Boolean(animal.sterilized),
  };
}

export function EditAnimalPage() {
  const { animalId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { animals, updateAnimal } = useAnimals();

  const animal = animals.find((item) => item.id === animalId);

  if (!animal) {
    return (
      <NotFoundPage
        title="Объявление не найдено"
        description="Возможно, его уже удалили. Вернитесь в личный кабинет или посмотрите других питомцев."
      />
    );
  }

  // Защита на уровне интерфейса. Настоящую проверку прав дополнительно
  // выполняет сервер: он проверяет владельца и возвращает 403.
  if (animal.ownerId !== user?.id) {
    return (
      <>
        <title>Доступ ограничен — ЛапаДома</title>
        <div className={styles.page}>
          <div className="container">
            <Card className={styles.denied}>
              <span className={styles.deniedIcon} aria-hidden="true">
                <Lock />
              </span>
              <h1 className={styles.deniedTitle}>Это не ваше объявление</h1>
              <p className={styles.deniedText}>
                Редактировать и удалять можно только собственные публикации. Если вы
                считаете, что произошла ошибка, напишите куратору приюта.
              </p>
              <Button as={Link} to="/account" leftIcon={ArrowLeft}>
                Вернуться в личный кабинет
              </Button>
            </Card>
          </div>
        </div>
      </>
    );
  }

  const handleUpdate = async (animalData) => {
    await updateAnimal(animal.id, animalData);
    navigate('/account', {
      replace: true,
      state: { notice: 'Изменения сохранены.' },
    });
  };

  return (
    <>
      <title>{`Редактирование: ${animal.name} — ЛапаДома`}</title>

      <AnimalEditorLayout
        breadcrumbs={[
          { label: 'Главная', to: '/' },
          { label: 'Личный кабинет', to: '/account' },
          { label: 'Редактирование' },
        ]}
        kicker="Редактирование объявления"
        title="Изменить анкету питомца"
        lead="Обновите информацию — изменения сразу появятся на главной странице и в вашем личном кабинете."
      >
        {/*
          key={animal.id} гарантирует, что при переходе с одного объявления
          на другое форма заново инициализируется значениями нужного питомца.
        */}
        <AnimalForm
          key={animal.id}
          initialValues={toFormValues(animal)}
          submitLabel="Сохранить изменения"
          loadingLabel="Сохраняем…"
          onSubmit={handleUpdate}
        />
      </AnimalEditorLayout>
    </>
  );
}
