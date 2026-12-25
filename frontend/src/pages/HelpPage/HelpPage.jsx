import { useMemo, useState } from 'react';
import {
  ArrowDown,
  HeartHandshake,
  Info,
  Package,
  PawPrint,
  ShoppingBag,
} from 'lucide-react';
import { Breadcrumbs, Button, Card, ErrorState, Loader } from '@/components/ui';
import { ShopCartDialog } from '@/components/shop/ShopCartDialog/ShopCartDialog';
import { ShopProductCard } from '@/components/shop/ShopProductCard/ShopProductCard';
import { SHOP_CATEGORY_OPTIONS } from '@/data/shopCategories';
import { useShopProducts } from '@/hooks/useShopProducts';
import { useCartStore } from '@/store/useCartStore';
import { formatRub } from '@/utils/formatRub';
import { pluralize } from '@/utils/formatAge';
import styles from './HelpPage.module.css';

export function HelpPage() {
  const { products, paymentMode, status, error, refetch } = useShopProducts();
  const [activeCategory, setActiveCategory] = useState('all');
  const [isCartOpen, setIsCartOpen] = useState(false);

  const items = useCartStore((state) => state.items);
  const addItem = useCartStore((state) => state.addItem);

  const availableCategories = useMemo(() => {
    const counts = new Map();

    for (const product of products) {
      counts.set(product.category, (counts.get(product.category) ?? 0) + 1);
    }

    return SHOP_CATEGORY_OPTIONS.filter(
      (option) => option.value === 'all' || counts.has(option.value),
    ).map((option) => ({
      ...option,
      count: option.value === 'all' ? products.length : counts.get(option.value) ?? 0,
    }));
  }, [products]);

  const visibleProducts = useMemo(
    () =>
      activeCategory === 'all'
        ? products
        : products.filter((product) => product.category === activeCategory),
    [activeCategory, products],
  );

  const cartCounts = useMemo(() => {
    const counts = new Map();
    for (const item of items) {
      counts.set(item.id, item.quantity);
    }
    return counts;
  }, [items]);

  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const productsLabel = `${products.length} ${pluralize(
    products.length,
    'позиция',
    'позиции',
    'позиций',
  )}`;

  const isLoading = status === 'idle' || status === 'loading';
  const isReady = status === 'ready';

  return (
    <div className={styles.page}>
      <title>Помогите нам — ЛапаДома</title>

      <div className="container">
        <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: 'Помогите нам' }]} />

        <section className={styles.hero} aria-labelledby="help-title">
          <div className={styles.heroContent}>
            <p className={styles.kicker}>Мини-магазин помощи</p>
            <h1 id="help-title" className={styles.title}>
              Помогите нам <span className={styles.titleAccent}>делом</span>
            </h1>
            <p className={styles.lead}>
              В приюте каждый день нужны корм, передержка и лечение. Выберите,
              что оплатить для наших подопечных, — это не доставка, а конкретная
              помощь кошкам и собакам, которые ждут дом.
            </p>

            <div className={styles.heroActions}>
              <Button
                as="a"
                href="#shop-catalog"
                variant="accent"
                size="lg"
                rightIcon={ArrowDown}
              >
                Выбрать помощь
              </Button>
            </div>

            <ul className={styles.heroPoints}>
              <li>
                <PawPrint aria-hidden="true" />
                Для кошек и собак
              </li>
              <li>
                <ShoppingBag aria-hidden="true" />
                {isReady ? productsLabel : 'Корм, передержка и лечение'}
              </li>
              <li>
                <HeartHandshake aria-hidden="true" />
                Помощь приюту
              </li>
            </ul>
          </div>

          <aside className={styles.heroPanel} aria-labelledby="how-it-works">
            <span className={styles.heroPanelIcon} aria-hidden="true">
              <HeartHandshake />
            </span>
            <p className={styles.panelKicker}>Как это работает</p>
            <h2 id="how-it-works" className={styles.panelTitle}>
              Вы выбираете — мы делаем
            </h2>

            <ol className={styles.steps}>
              <li>
                <span className={styles.stepNumber}>1</span>
                <p>Выбираете корм, передержку или лечение из списка ниже.</p>
              </li>
              <li>
                <span className={styles.stepNumber}>2</span>
                <p>Оплачиваете картой — в учебной версии это демо-оплата.</p>
              </li>
              <li>
                <span className={styles.stepNumber}>3</span>
                <p>Приют закупает необходимое и связывается с вами.</p>
              </li>
            </ol>

            <p className={styles.demoFlag}>
              <Info aria-hidden="true" />
              Демо-оплата: деньги пока не списываются.
            </p>
          </aside>
        </section>

        <aside className={styles.notice}>
          <span className={styles.noticeIcon} aria-hidden="true">
            <Info />
          </span>
          <p>
            <strong>Это не магазин с доставкой.</strong> Вы оплачиваете помощь
            приюту: корм, передержку, стерилизацию или лечение. После заказа мы
            свяжемся с вами по указанному контакту и расскажем, как всё прошло.
          </p>
        </aside>

        <section
          id="shop-catalog"
          className={styles.catalog}
          aria-labelledby="shop-title"
        >
          <div className={styles.catalogHead}>
            <div>
              <p className={styles.kicker}>Что можно оплатить</p>
              <h2 id="shop-title" className={styles.sectionTitle}>
                Помощь по направлениям
              </h2>
            </div>
            <p className={styles.catalogDescription}>
              Цены — это ориентир стоимости помощи. Выберите нужное количество:
              одна позиция может помочь сразу нескольким питомцам.
            </p>
          </div>

          {isReady && (
            <div className={styles.filters} role="group" aria-label="Категории помощи">
              {availableCategories.map((option) => {
                const isActive = activeCategory === option.value;

                return (
                  <button
                    key={option.value}
                    type="button"
                    className={`${styles.filter} ${isActive ? styles.filterActive : ''}`}
                    aria-pressed={isActive}
                    onClick={() => setActiveCategory(option.value)}
                  >
                    {option.label}
                    <span className={styles.filterCount}>{option.count}</span>
                  </button>
                );
              })}
            </div>
          )}

          {isLoading && <Loader size="lg" fullPage label="Собираем список помощи…" />}

          {status === 'error' && (
            <ErrorState
              title="Не удалось загрузить товары"
              message={error}
              onRetry={refetch}
            />
          )}

          {isReady && visibleProducts.length === 0 && (
            <Card className={styles.empty}>
              <span className={styles.emptyIcon} aria-hidden="true">
                <Package />
              </span>
              <h3>Здесь пока ничего нет</h3>
              <p>Попробуйте выбрать другую категорию помощи.</p>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setActiveCategory('all')}
              >
                Показать всё
              </Button>
            </Card>
          )}

          {isReady && visibleProducts.length > 0 && (
            <div className={styles.grid}>
              {visibleProducts.map((product) => (
                <ShopProductCard
                  key={product.id}
                  product={product}
                  inCartCount={cartCounts.get(product.id) ?? 0}
                  onAdd={addItem}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      <button
        type="button"
        className={styles.cartDock}
        onClick={() => setIsCartOpen(true)}
        aria-label={`Открыть корзину помощи${cartCount > 0 ? `, позиций: ${cartCount}` : ''}`}
      >
        <span className={styles.cartDockIcon} aria-hidden="true">
          <ShoppingBag />
        </span>
        <span className={styles.cartDockText}>
          <span className={styles.cartDockLabel}>Корзина помощи</span>
          <span className={styles.cartDockValue}>
            {cartCount > 0 ? formatRub(cartTotal) : 'пока пусто'}
          </span>
        </span>
        {cartCount > 0 && <span className={styles.cartBadge}>{cartCount}</span>}
      </button>

      <ShopCartDialog
        open={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        paymentMode={paymentMode}
      />
    </div>
  );
}
