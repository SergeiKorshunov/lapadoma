import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  CreditCard,
  Info,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { Button, Input } from '@/components/ui';
import { ShopIcon } from '@/components/shop/ShopIcon/ShopIcon';
import { createShopOrder } from '@/api/shelterApi';
import { useAuth } from '@/hooks/useAuth';
import { useCartStore } from '@/store/useCartStore';
import {
  DEMO_CARD,
  formatCardNumber,
  formatCvc,
  formatExpiry,
  getCardLast4,
  isValidCardNumber,
  isValidCvc,
  isValidExpiry,
} from '@/utils/paymentCard';
import { formatRub } from '@/utils/formatRub';
import { pluralize } from '@/utils/formatAge';
import styles from './ShopCartDialog.module.css';

const INITIAL_FORM = {
  name: '',
  contact: '',
  comment: '',
  cardNumber: '',
  expiry: '',
  cvc: '',
  holder: '',
};

const SERVER_FIELDS = new Set(['name', 'contact', 'comment', 'cardNumber']);

function validateCheckout(form) {
  const errors = {};

  if (form.name.trim().length < 2) {
    errors.name = 'Укажите имя — минимум 2 символа';
  }
  if (form.contact.trim().length < 5) {
    errors.contact = 'Укажите телефон или email для связи';
  }
  if (form.holder.trim().length < 2) {
    errors.holder = 'Укажите имя на карте';
  }
  if (!isValidCardNumber(form.cardNumber)) {
    errors.cardNumber = 'Проверьте номер карты — нужны 16 цифр';
  }
  if (!isValidExpiry(form.expiry)) {
    errors.expiry = 'Укажите срок в формате ММ/ГГ';
  }
  if (!isValidCvc(form.cvc)) {
    errors.cvc = 'CVC состоит из 3 цифр';
  }

  return errors;
}

/**
 * Модальная корзина мини-магазина «Помогите нам».
 *
 * Один диалог проходит три шага: корзина → контакт и карта → подтверждение.
 * Оплата в проекте демонстрационная. Номер карты, срок и CVC проверяются
 * в браузере и никуда не отправляются; API получает только last4.
 */
export function ShopCartDialog({ open, onClose, paymentMode = 'demo' }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const formId = useId().replace(/:/g, '');
  const { user, isAuthenticated } = useAuth();

  const items = useCartStore((state) => state.items);
  const increase = useCartStore((state) => state.increase);
  const decrease = useCartStore((state) => state.decrease);
  const removeItem = useCartStore((state) => state.removeItem);
  const clear = useCartStore((state) => state.clear);

  const [step, setStep] = useState('cart');
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [order, setOrder] = useState(null);
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const positionsLabel = `${count} ${pluralize(count, 'позиция', 'позиции', 'позиций')}`;
  const isSuccess = step === 'success';
  const isCheckout = step === 'checkout';
  const HeaderIcon = isSuccess ? Check : isCheckout ? CreditCard : ShoppingBag;
  const kicker = isSuccess ? 'Готово' : isCheckout ? 'Шаг 2 из 2' : 'Мини-магазин помощи';
  const heading = isSuccess
    ? 'Спасибо за помощь!'
    : isCheckout
      ? 'Оплата картой'
      : 'Корзина помощи';

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // При закрытии сбрасываем шаг и данные карты, чтобы они не оставались в памяти.
  useEffect(() => {
    if (open) return;

    setStep('cart');
    setOrder(null);
    setErrors({});
    setSubmitError('');
    setIsSubmitting(false);
    setForm(INITIAL_FORM);
  }, [open]);

  const handleClose = () => {
    if (isSubmitting) return;
    onClose?.();
  };

  const goToCheckout = () => {
    if (items.length === 0) return;

    setForm((current) => ({
      ...current,
      name: current.name || user?.name || '',
      contact: current.contact || user?.email || '',
    }));
    setErrors({});
    setSubmitError('');
    setStep('checkout');
  };

  const goBack = () => {
    if (isSubmitting) return;

    setForm((current) => ({
      ...current,
      cardNumber: '',
      expiry: '',
      cvc: '',
      holder: '',
    }));
    setErrors({});
    setSubmitError('');
    setStep('cart');
  };

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    let nextValue = value;

    if (name === 'cardNumber') nextValue = formatCardNumber(value);
    if (name === 'expiry') nextValue = formatExpiry(value);
    if (name === 'cvc') nextValue = formatCvc(value);

    setForm((current) => ({ ...current, [name]: nextValue }));
    if (errors[name]) {
      setErrors((current) => ({ ...current, [name]: undefined }));
    }
    setSubmitError('');
  };

  const fillDemoCard = () => {
    setForm((current) => ({
      ...current,
      cardNumber: DEMO_CARD.number,
      expiry: DEMO_CARD.expiry,
      cvc: DEMO_CARD.cvc,
      holder: current.holder || DEMO_CARD.holder,
    }));
    setErrors((current) => ({
      ...current,
      cardNumber: undefined,
      expiry: undefined,
      cvc: undefined,
      holder: undefined,
    }));
    setSubmitError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    const nextErrors = validateCheckout(form);
    setErrors(nextErrors);
    setSubmitError('');
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);

    try {
      const createdOrder = await createShopOrder({
        items: items.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
        })),
        customer: {
          name: form.name.trim(),
          contact: form.contact.trim(),
          comment: form.comment.trim(),
        },
        payment: {
          method: 'card',
          last4: getCardLast4(form.cardNumber),
        },
      });

      setOrder(createdOrder);
      clear();
      setForm(INITIAL_FORM);
      setStep('success');
    } catch (error) {
      if (error?.field && SERVER_FIELDS.has(error.field)) {
        setErrors((current) => ({ ...current, [error.field]: error.message }));
      } else {
        setSubmitError(
          error?.message || 'Не удалось оформить заказ. Попробуйте ещё раз.',
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDialogClick = (event) => {
    if (event.target === event.currentTarget) handleClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        handleClose();
      }}
      onClick={handleDialogClick}
    >
      <div className={styles.inner}>
        <header className={styles.header}>
          <span className={styles.headerIcon} aria-hidden="true">
            <HeaderIcon />
          </span>
          <div className={styles.headerText}>
            <p className={styles.kicker}>{kicker}</p>
            <h2 id={titleId} className={styles.title}>
              {heading}
            </h2>
          </div>
          <button
            type="button"
            className={styles.close}
            onClick={handleClose}
            disabled={isSubmitting}
            aria-label="Закрыть корзину"
          >
            <X aria-hidden="true" />
          </button>
        </header>

        {step === 'cart' && items.length === 0 && (
          <div className={styles.body}>
            <div className={styles.empty}>
              <span className={styles.emptyIcon} aria-hidden="true">
                <ShoppingBag />
              </span>
              <h3>Корзина пока пуста</h3>
              <p>
                Выберите корм, передержку или лечение — и добавьте нужные позиции
                в корзину.
              </p>
              <Button type="button" variant="secondary" onClick={handleClose}>
                Выбрать помощь
              </Button>
            </div>
          </div>
        )}

        {step === 'cart' && items.length > 0 && (
          <>
            <div className={styles.body}>
              <ul className={styles.items} aria-label="Позиции в корзине">
                {items.map((item) => (
                  <li key={item.id} className={styles.item}>
                    <div className={styles.itemMain}>
                      <span className={styles.itemIcon} aria-hidden="true">
                        <ShopIcon name={item.icon} />
                      </span>
                      <div className={styles.itemInfo}>
                        <h3 className={styles.itemTitle}>{item.title}</h3>
                        <p className={styles.itemMeta}>
                          {[item.forWhom, item.unit].filter(Boolean).join(' · ')}
                        </p>
                      </div>
                    </div>

                    <div className={styles.itemControls}>
                      <div
                        className={styles.quantity}
                        role="group"
                        aria-label={`Количество: ${item.title}`}
                      >
                        <button
                          type="button"
                          onClick={() => decrease(item.id)}
                          disabled={item.quantity <= 1}
                          aria-label="Уменьшить количество"
                        >
                          <Minus aria-hidden="true" />
                        </button>
                        <span aria-live="polite">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => increase(item.id)}
                          disabled={item.quantity >= 99}
                          aria-label="Увеличить количество"
                        >
                          <Plus aria-hidden="true" />
                        </button>
                      </div>

                      <span className={styles.itemTotal}>
                        {formatRub(item.price * item.quantity)}
                      </span>

                      <button
                        type="button"
                        className={styles.remove}
                        onClick={() => removeItem(item.id)}
                        aria-label={`Удалить «${item.title}» из корзины`}
                      >
                        <Trash2 aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <div className={styles.totalRow}>
                <span>Итого</span>
                <strong>{formatRub(total)}</strong>
              </div>
            </div>

            <footer className={styles.footer}>
              <p className={styles.footerNote}>
                {paymentMode === 'demo'
                  ? 'Демо-оплата: деньги не списываются.'
                  : 'Оплата проходит через защищённое соединение.'}
              </p>
              <Button
                type="button"
                leftIcon={CreditCard}
                onClick={goToCheckout}
              >
                Перейти к оплате
              </Button>
            </footer>
          </>
        )}

        {isCheckout && (
          <>
            <div className={styles.body}>
              <div className={styles.checkoutSummary}>
                <span>{positionsLabel}</span>
                <strong>{formatRub(total)}</strong>
              </div>

              {isAuthenticated ? (
                <p className={styles.accountNotice}>
                  <Check aria-hidden="true" />
                  Заказ сохранится в личном кабинете, в разделе «Мои заказы».
                </p>
              ) : (
                <p className={styles.guestNotice}>
                  <Info aria-hidden="true" />
                  <span>
                    Вы не вошли в аккаунт. Заказ можно оформить, но он не появится
                    в «Моих заказах».{' '}
                    <Link
                      to="/login"
                      state={{ from: { pathname: '/help', search: '' } }}
                      onClick={handleClose}
                    >
                      Войти
                    </Link>
                  </span>
                </p>
              )}

              <form
                id={formId}
                className={styles.form}
                onSubmit={handleSubmit}
                noValidate
              >
                <section className={styles.block} aria-labelledby={`${formId}-contact`}>
                  <h3 id={`${formId}-contact`} className={styles.blockTitle}>
                    Контакт для связи
                  </h3>

                  <Input
                    label="Имя"
                    name="name"
                    value={form.name}
                    onChange={handleFieldChange}
                    error={errors.name}
                    placeholder="Как к вам обращаться"
                    autoComplete="name"
                    disabled={isSubmitting}
                  />

                  <Input
                    label="Телефон или email"
                    name="contact"
                    value={form.contact}
                    onChange={handleFieldChange}
                    error={errors.contact}
                    placeholder="+7 999 000-00-00 или name@example.com"
                    autoComplete="email"
                    disabled={isSubmitting}
                  />

                  <Input
                    as="textarea"
                    rows={2}
                    label="Комментарий"
                    name="comment"
                    value={form.comment}
                    onChange={handleFieldChange}
                    error={errors.comment}
                    placeholder="Необязательно: для какого питомца помощь или ваши пожелания"
                    maxLength={500}
                    disabled={isSubmitting}
                  />
                </section>

                <section className={styles.block} aria-labelledby={`${formId}-card`}>
                  <h3 id={`${formId}-card`} className={styles.blockTitle}>
                    Оплата картой
                  </h3>

                  {paymentMode === 'demo' && (
                    <div className={styles.demoNotice} role="note">
                      <Info aria-hidden="true" />
                      <div>
                        <strong>Демо-режим.</strong> Деньги не списываются, данные
                        карты не отправляются на сервер. Для проверки: карта{' '}
                        <code>{DEMO_CARD.number}</code>, срок{' '}
                        <code>{DEMO_CARD.expiry}</code>, CVC <code>{DEMO_CARD.cvc}</code>.
                      </div>
                    </div>
                  )}

                  <Input
                    label="Номер карты"
                    name="cardNumber"
                    value={form.cardNumber}
                    onChange={handleFieldChange}
                    error={errors.cardNumber}
                    icon={CreditCard}
                    placeholder="0000 0000 0000 0000"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={19}
                    disabled={isSubmitting}
                  />

                  <div className={styles.cardRow}>
                    <Input
                      label="Срок"
                      name="expiry"
                      value={form.expiry}
                      onChange={handleFieldChange}
                      error={errors.expiry}
                      placeholder="ММ/ГГ"
                      inputMode="numeric"
                      autoComplete="off"
                      maxLength={5}
                      disabled={isSubmitting}
                    />

                    <Input
                      label="CVC"
                      name="cvc"
                      value={form.cvc}
                      onChange={handleFieldChange}
                      error={errors.cvc}
                      placeholder="123"
                      inputMode="numeric"
                      autoComplete="off"
                      maxLength={3}
                      hint="3 цифры на обороте"
                      disabled={isSubmitting}
                    />
                  </div>

                  <Input
                    label="Имя на карте"
                    name="holder"
                    value={form.holder}
                    onChange={handleFieldChange}
                    error={errors.holder}
                    placeholder="IVAN PETROV"
                    autoComplete="off"
                    disabled={isSubmitting}
                  />

                  {paymentMode === 'demo' && (
                    <button
                      type="button"
                      className={styles.demoFill}
                      onClick={fillDemoCard}
                      disabled={isSubmitting}
                    >
                      Подставить тестовую карту
                    </button>
                  )}
                </section>
              </form>

              <p className={styles.secure}>
                <Lock aria-hidden="true" />
                Номер карты, срок и CVC проверяются только в браузере. На сервер
                сохраняются последние 4 цифры.
              </p>

              {submitError && (
                <p className={styles.error} role="alert">
                  {submitError}
                </p>
              )}
            </div>

            <footer className={styles.footer}>
              <Button
                type="button"
                variant="secondary"
                leftIcon={ArrowLeft}
                onClick={goBack}
                disabled={isSubmitting}
              >
                Назад
              </Button>

              <Button
                type="submit"
                form={formId}
                leftIcon={Lock}
                isLoading={isSubmitting}
                loadingLabel="Обрабатываем…"
              >
                Оплатить {formatRub(total)}
              </Button>
            </footer>
          </>
        )}

        {isSuccess && (
          <>
            <div className={styles.body}>
              <div className={styles.success}>
                <span className={styles.successIcon} aria-hidden="true">
                  <Check />
                </span>
                <h3>Помощь оформлена</h3>
                <p>
                  Заказ <strong>№ {order?.number}</strong> на сумму{' '}
                  <strong>{formatRub(order?.total ?? total)}</strong> принят.
                </p>
                <p className={styles.successNote}>
                  Мы свяжемся с вами по указанному контакту, чтобы уточнить детали.
                </p>
                {order?.belongsToAccount ? (
                  <p className={styles.successAccount}>
                    Заказ сохранён в личном кабинете — раздел «Мои заказы».
                  </p>
                ) : (
                  <p className={styles.successGuest}>
                    Заказ оформлен без привязки к аккаунту. Его видит администратор.
                  </p>
                )}
                {(order?.payment?.mode ?? paymentMode) === 'demo' && (
                  <p className={styles.demoSmall}>
                    Оплата прошла в демонстрационном режиме — деньги не списаны.
                  </p>
                )}
              </div>
            </div>

            <footer className={styles.footer}>
              <Button type="button" onClick={handleClose}>
                Готово
              </Button>
            </footer>
          </>
        )}
      </div>
    </dialog>
  );
}
