import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Lock,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { Breadcrumbs, Button, Card, ErrorState, Loader } from '@/components/ui';
import { ShopOrderCard } from '@/components/shop/ShopOrderCard/ShopOrderCard';
import { useAdminOrders } from '@/hooks/useAdminOrders';
import { formatRub } from '@/utils/formatRub';
import { pluralize } from '@/utils/formatAge';
import styles from './AdminOrdersPage.module.css';

/**
 * Защищённая админ-страница: все заказы мини-магазина с контактами покупателей.
 * Доступ проверяется на клиенте (AdminRoute) и обязательно на сервере
 * (requireAuth + requireAdmin).
 */
export function AdminOrdersPage() {
  const { orders, status, error, refetch, isLoading, isReady } = useAdminOrders();

  const paidOrders = orders.filter((order) => order.payment?.status === 'paid');
  const ordersTotal = orders.reduce((sum, order) => sum + (order.total ?? 0), 0);
  const ordersLabel = `${orders.length} ${pluralize(
    orders.length,
    'заказ',
    'заказа',
    'заказов',
  )}`;

  return (
    <div className={styles.page}>
      <title>Админ-панель — заказы — ЛапаДома</title>

      <div className="container">
        <Breadcrumbs
          items={[
            { label: 'Главная', to: '/' },
            { label: 'Личный кабинет', to: '/account' },
            { label: 'Админ-панель' },
          ]}
        />

        <section className={styles.hero} aria-labelledby="admin-title">
          <div className={styles.heroContent}>
            <p className={styles.kicker}>
              <ShieldCheck aria-hidden="true" />
              Только для администраторов
            </p>
            <h1 id="admin-title" className={styles.title}>
              Все заказы помощи
            </h1>
            <p className={styles.lead}>
              Состав заказов, суммы, статусы оплаты и контакты покупателей
              мини-магазина «Помогите нам». Эта страница закрыта для обычных
              пользователей.
            </p>
          </div>

          <div className={styles.actions}>
            <Button
              type="button"
              variant="secondary"
              leftIcon={RefreshCw}
              onClick={refetch}
              disabled={status === 'loading'}
            >
              Обновить
            </Button>
            <Button as={Link} to="/account" variant="secondary" leftIcon={ArrowLeft}>
              В личный кабинет
            </Button>
          </div>
        </section>

        {isLoading && <Loader size="lg" fullPage label="Загружаем заказы…" />}

        {status === 'error' && (
          <ErrorState
            title="Не удалось загрузить заказы"
            message={error}
            onRetry={refetch}
          />
        )}

        {isReady && (
          <>
            <dl className={styles.stats} aria-label="Сводка по заказам">
              <div>
                <dt>{orders.length}</dt>
                <dd>{pluralize(orders.length, 'заказ', 'заказа', 'заказов')}</dd>
              </div>
              <div>
                <dt>{paidOrders.length}</dt>
                <dd>оплачено (демо)</dd>
              </div>
              <div>
                <dt>{formatRub(ordersTotal)}</dt>
                <dd>сумма заказов</dd>
              </div>
            </dl>

            {orders.length === 0 ? (
              <Card className={styles.empty}>
                <span className={styles.emptyIcon} aria-hidden="true">
                  <ShoppingBag />
                </span>
                <h2>Заказов пока нет</h2>
                <p>
                  Когда покупатели оформят помощь в мини-магазине, заказы
                  появятся здесь вместе с контактами и составом.
                </p>
                <Button as={Link} to="/help" variant="secondary" leftIcon={ShoppingBag}>
                  Открыть магазин
                </Button>
              </Card>
            ) : (
              <>
                <div className={styles.resultMeta} aria-live="polite">
                  <span>{ordersLabel}</span>
                  <span>
                    <Lock aria-hidden="true" />
                    Данные видны только администраторам
                  </span>
                </div>

                <div className={styles.orders}>
                  {orders.map((order) => (
                    <ShopOrderCard
                      key={order.id}
                      order={order}
                      showCustomer
                    />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
