import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  CircleCheck,
  Heart,
  PawPrint,
  Plus,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { AccountAnimalCard } from '@/components/animals/AccountAnimalCard/AccountAnimalCard';
import { ShopOrderCard } from '@/components/shop/ShopOrderCard/ShopOrderCard';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs/Breadcrumbs';
import { Button, Card, ConfirmDialog, ErrorState, Loader } from '@/components/ui';
import { SHELTER_CONTACT } from '@/data/reference';
import { useAnimals } from '@/hooks/useAnimals';
import { useAuth } from '@/hooks/useAuth';
import { useMyShopOrders } from '@/hooks/useMyShopOrders';
import { getInitials } from '@/utils/getInitials';
import { pluralize } from '@/utils/formatAge';
import styles from './AccountPage.module.css';

export function AccountPage() {
  const { user, isAdmin } = useAuth();
  const { animals, deleteAnimal } = useAnimals();
  const {
    orders,
    status: ordersStatus,
    error: ordersError,
    isLoading: isOrdersLoading,
    isReady: areOrdersReady,
    refetch: refetchOrders,
  } = useMyShopOrders();
  const location = useLocation();
  const navigate = useNavigate();

  // Уведомление приходит из AddAnimalPage / EditAnimalPage через location.state.
  const [notice, setNotice] = useState(location.state?.notice ?? '');
  const [animalToDelete, setAnimalToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  // Убираем notice из истории, чтобы оно не всплывало при обновлении страницы.
  // Само уведомление уже сохранено в локальном состоянии выше.
  useEffect(() => {
    if (location.state?.notice) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

  const myAnimals = animals.filter((animal) => animal.ownerId === user?.id);
  const citiesCount = new Set(animals.map((animal) => animal.city)).size;

  const listingsLabel = pluralize(
    myAnimals.length,
    'объявление',
    'объявления',
    'объявлений',
  );
  const citiesLabel = pluralize(citiesCount, 'город', 'города', 'городов');
  const animalsLabel = pluralize(
    animals.length,
    'подопечный',
    'подопечных',
    'подопечных',
  );

  const openDeleteDialog = (animal) => {
    setDeleteError('');
    setAnimalToDelete(animal);
  };

  const closeDeleteDialog = () => {
    if (isDeleting) return;
    setAnimalToDelete(null);
    setDeleteError('');
  };

  /** Удаление: закрываем окно только после успешного ответа API. */
  const handleDelete = async () => {
    if (!animalToDelete || isDeleting) return;

    setIsDeleting(true);
    setDeleteError('');

    try {
      await deleteAnimal(animalToDelete.id);
      setAnimalToDelete(null);
      setNotice('Объявление удалено. Питомец больше не отображается на главной.');
    } catch (error) {
      setDeleteError(
        error?.message || 'Не удалось удалить объявление. Попробуйте ещё раз.',
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className={styles.page}>
      <title>Личный кабинет — ЛапаДома</title>

      <div className="container">
        <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: 'Личный кабинет' }]} />

        {notice && (
          <div className={styles.notice} role="status">
            <CircleCheck aria-hidden="true" />
            <span>{notice}</span>
          </div>
        )}

        <section className={styles.hero} aria-labelledby="account-title">
          <div className={styles.heroMain}>
            <span className={styles.avatar} aria-hidden="true">
              {getInitials(user?.name)}
            </span>

            <div className={styles.heroText}>
              <p className={styles.kickerLight}>Личный кабинет</p>
              <h1 id="account-title" className={styles.title}>
                Здравствуйте, {user?.name}!
              </h1>
              <p className={styles.lead}>
                Спасибо, что помогаете питомцам находить дом. Здесь собраны ваши
                объявления и короткая памятка, что делать дальше.
              </p>
            </div>
          </div>

          <div className={styles.heroActions}>
            <Button
              as={Link}
              to="/account/animals/new"
              variant="accent"
              size="lg"
              leftIcon={Plus}
            >
              Добавить питомца
            </Button>
          </div>

          <dl className={styles.stats}>
            <div>
              <dt>{myAnimals.length}</dt>
              <dd>{listingsLabel} в кабинете</dd>
            </div>
            <div>
              <dt>{citiesCount}</dt>
              <dd>{citiesLabel} рядом</dd>
            </div>
            <div>
              <dt>{animals.length}</dt>
              <dd>{animalsLabel} приюта</dd>
            </div>
          </dl>
        </section>

        {isAdmin && (
          <aside className={styles.adminBar}>
            <span className={styles.adminIcon} aria-hidden="true">
              <ShieldCheck />
            </span>
            <div className={styles.adminText}>
              <p className={styles.adminKicker}>Доступ администратора</p>
              <p className={styles.adminTitle}>Все заказы магазина</p>
              <p className={styles.adminLead}>
                Состав, суммы, статусы и контакты покупателей в одном месте.
              </p>
            </div>
            <Button
              as={Link}
              to="/admin"
              variant="secondary"
              size="sm"
              rightIcon={ArrowUpRight}
            >
              Открыть
            </Button>
          </aside>
        )}

        <div className={styles.content}>
          <section className={styles.listings} aria-labelledby="my-listings-title">
            <div className={styles.sectionHead}>
              <div>
                <p className={styles.kicker}>Ваши публикации</p>
                <h2 id="my-listings-title" className={styles.sectionTitle}>
                  Мои объявления
                </h2>
              </div>
              <span
                className={styles.count}
                aria-label={`Количество объявлений: ${myAnimals.length}`}
              >
                {myAnimals.length}
              </span>
            </div>

            {myAnimals.length > 0 ? (
              <>
                <div className={styles.listingsList}>
                  {myAnimals.map((animal) => (
                    <AccountAnimalCard
                      key={animal.id}
                      animal={animal}
                      onDelete={openDeleteDialog}
                    />
                  ))}
                </div>
                <p className={styles.listNote}>
                  Объявления видны всем посетителям главной страницы. Нажмите на фото
                  или имя, чтобы открыть анкету питомца.
                </p>
              </>
            ) : (
              <Card className={styles.empty}>
                <span className={styles.emptyIcon} aria-hidden="true">
                  <PawPrint />
                </span>
                <h3>Здесь пока тихо</h3>
                <p>
                  У вас ещё нет объявлений. Расскажите о питомце, который ищет дом, —
                  мы поможем ему встретиться с семьёй.
                </p>
                <Button as={Link} to="/account/animals/new" leftIcon={Plus}>
                  Добавить питомца
                </Button>
              </Card>
            )}

            <section
              className={styles.ordersSection}
              aria-labelledby="my-orders-title"
            >
              <div className={styles.sectionHead}>
                <div>
                  <p className={styles.kicker}>История помощи</p>
                  <h2 id="my-orders-title" className={styles.sectionTitle}>
                    Мои заказы
                  </h2>
                </div>
                {areOrdersReady && (
                  <span
                    className={styles.count}
                    aria-label={`Количество заказов: ${orders.length}`}
                  >
                    {orders.length}
                  </span>
                )}
              </div>

              {isOrdersLoading && <Loader size="sm" label="Загружаем заказы…" />}

              {ordersStatus === 'error' && (
                <ErrorState
                  title="Не удалось загрузить заказы"
                  message={ordersError}
                  onRetry={refetchOrders}
                />
              )}

              {areOrdersReady && orders.length === 0 && (
                <Card className={styles.empty}>
                  <span className={styles.emptyIcon} aria-hidden="true">
                    <ShoppingBag />
                  </span>
                  <h3>Заказов пока нет</h3>
                  <p>
                    Оформите помощь в мини-магазине — заказ появится здесь, если
                    вы вошли в аккаунт перед оформлением.
                  </p>
                  <Button as={Link} to="/help" variant="secondary" leftIcon={ShoppingBag}>
                    Перейти в магазин
                  </Button>
                </Card>
              )}

              {areOrdersReady && orders.length > 0 && (
                <>
                  <div className={styles.ordersList}>
                    {orders.map((order) => (
                      <ShopOrderCard key={order.id} order={order} />
                    ))}
                  </div>
                  <p className={styles.listNote}>
                    Здесь отображаются заказы, оформленные после входа в аккаунт.
                    Гостевые заказы видит администратор.
                  </p>
                </>
              )}
            </section>
          </section>

          <aside className={styles.aside}>
            <Card className={styles.tips}>
              <p className={styles.asideKicker}>Памятка</p>
              <h2 className={styles.asideTitle}>Как помочь питомцу найти дом</h2>

              <ol className={styles.steps}>
                <li>
                  <span>1</span>
                  <div>
                    <strong>Расскажите историю</strong>
                    <p>Опишите характер, привычки и здоровье питомца.</p>
                  </div>
                </li>
                <li>
                  <span>2</span>
                  <div>
                    <strong>Добавьте фото</strong>
                    <p>Хороший кадр помогает заметить анкету среди других.</p>
                  </div>
                </li>
                <li>
                  <span>3</span>
                  <div>
                    <strong>Отвечайте быстро</strong>
                    <p>Договоритесь о знакомстве и будьте на связи.</p>
                  </div>
                </li>
              </ol>
            </Card>

            <Card className={styles.helpCard}>
              <span className={styles.helpIcon} aria-hidden="true">
                <Heart />
              </span>
              <h2>Нужна помощь с объявлением?</h2>
              <p>Напишите куратору приюта — подскажем, как лучше рассказать о питомце.</p>
              <Button
                as="a"
                href={`mailto:${SHELTER_CONTACT.email}`}
                variant="secondary"
                size="sm"
                rightIcon={ArrowUpRight}
              >
                Написать в приют
              </Button>
            </Card>
          </aside>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(animalToDelete)}
        title="Удалить объявление?"
        description={
          animalToDelete
            ? `Объявление «${animalToDelete.name}» исчезнет с главной страницы и из личного кабинета. Это действие нельзя отменить.`
            : ''
        }
        confirmLabel="Удалить"
        loadingLabel="Удаляем…"
        onConfirm={handleDelete}
        onCancel={closeDeleteDialog}
        isBusy={isDeleting}
        error={deleteError}
      />
    </div>
  );
}
