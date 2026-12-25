import { useNavigate } from 'react-router-dom';
import { AnimalEditorLayout } from '@/components/animals/AnimalEditorLayout/AnimalEditorLayout';
import { AnimalForm } from '@/components/animals/AnimalForm/AnimalForm';
import { useAnimals } from '@/hooks/useAnimals';

export function AddAnimalPage() {
  const navigate = useNavigate();
  const { addAnimal } = useAnimals();

  const handleCreate = async (animalData) => {
    // addAnimal сам добавит ownerId текущего пользователя и положит питомца в стор.
    await addAnimal(animalData);
    navigate('/account', {
      replace: true,
      state: { notice: 'Объявление опубликовано. Оно уже появилось на главной странице.' },
    });
  };

  return (
    <>
      <title>Добавить питомца — ЛапаДома</title>

      <AnimalEditorLayout
        breadcrumbs={[
          { label: 'Главная', to: '/' },
          { label: 'Личный кабинет', to: '/account' },
          { label: 'Новое объявление' },
        ]}
        kicker="Новое объявление"
        title="Расскажите о питомце"
        lead="Заполните анкету — после публикации она появится на главной странице и в вашем личном кабинете. Поля со звёздочкой обязательны."
      >
        <AnimalForm
          submitLabel="Опубликовать объявление"
          loadingLabel="Публикуем…"
          onSubmit={handleCreate}
        />
      </AnimalEditorLayout>
    </>
  );
}
