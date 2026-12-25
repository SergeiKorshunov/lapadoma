import { CreditCard, Package, UserRound } from 'lucide-react';
import { Card } from '@/components/ui';
import { formatDate } from '@/utils/formatDate';
import { formatRub } from '@/utils/formatRub';
import { cn } from '@/utils/cn';
import styles from './ShopOrderCard.module.css';

function getPaymentStatus(order) {
  const status = order.payment?.status;
  const mode = order.payment?.mode;

  if (status === 'paid') {
    return {
      label: mode === 'demo' ? 'Оплачен (демо)' : 'Оплачен',
      tone: 'paid',
    };
  }
  if (status === 'pending') return { label: 'Ожидает оплаты', tone: 'pending' };
  if (status === 'failed') return { label: 'Ошибка оплаты', tone: 'failed' };
  return { label: 'Статус не указан', tone: 'pending' };
}

/**
 * Карточка заказа для личного кабинета и админ-страницы.
 * showCustomer включает имя, контакт и комментарий покупателя (только админ).
 */
export function ShopOrderCard({ order, showCustomer = false, className }) {
  const status = getPaymentStatus(order);
  const items = Array.isArray(order.items) ? order.items : [];

  return (
    <Card as="article" className={cn(styles.card, className)}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <span className={styles.icon} aria-hidden="true">
            <Package />
          </span>
          <div>
            <p className={styles.label}>Заказ</p>
            <h3 className={styles.number}>№ {order.number}</h3>
          </div>
        </div>

        <div className={styles.meta}>
          <span className={styles.date}>{formatDate(order.createdAt)}</span>
          <span className={cn(styles.status, styles[status.tone])}>
            {status.label}
          </span>
        </div>
      </header>

      <ul className={styles.items} aria-label="Состав заказа">
        {items.map((item) => (
          <li key={`${order.id}-${item.productId}`}>
            <span className={styles.itemTitle}>
              <strong>{item.title}</strong> × {item.quantity}
            </span>
            <span className={styles.itemTotal}>{formatRub(item.lineTotal)}</span>
          </li>
        ))}
      </ul>

      {showCustomer && order.customer && (
        <div className={styles.customer}>
          <p className={styles.customerTitle}>
            <UserRound aria-hidden="true" />
            Покупатель
          </p>
          <p className={styles.customerName}>{order.customer.name}</p>
          <p className={styles.customerContact}>{order.customer.contact}</p>
          {order.customer.comment && (
            <p className={styles.comment}>«{order.customer.comment}»</p>
          )}
        </div>
      )}

      <footer className={styles.footer}>
        <span className={styles.payment}>
          <CreditCard aria-hidden="true" />
          {order.payment?.last4
            ? `Карта •••• ${order.payment.last4}`
            : 'Оплата картой'}
        </span>
        <strong className={styles.total}>{formatRub(order.total)}</strong>
      </footer>
    </Card>
  );
}
