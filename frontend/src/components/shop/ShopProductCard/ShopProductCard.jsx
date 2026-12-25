import { Plus } from 'lucide-react';
import { Button, Card } from '@/components/ui';
import { ShopIcon } from '@/components/shop/ShopIcon/ShopIcon';
import { SHOP_CATEGORY_LABELS } from '@/data/shopCategories';
import { formatRub } from '@/utils/formatRub';
import { cn } from '@/utils/cn';
import styles from './ShopProductCard.module.css';

/**
 * Карточка товара или услуги мини-магазина «Помогите нам».
 * inCartCount показывает, сколько штук уже лежит в корзине.
 */
export function ShopProductCard({ product, inCartCount = 0, onAdd, className }) {
  const categoryLabel = SHOP_CATEGORY_LABELS[product.category] ?? 'Помощь';

  return (
    <Card as="article" className={cn(styles.card, className)}>
      <div className={styles.top}>
        <span className={styles.icon} data-category={product.category} aria-hidden="true">
          <ShopIcon name={product.icon} />
        </span>

        <div className={styles.topMeta}>
          <span className={styles.category}>{categoryLabel}</span>
          {inCartCount > 0 && (
            <span className={styles.inCart}>В корзине: {inCartCount}</span>
          )}
        </div>
      </div>

      <h3 className={styles.title}>{product.title}</h3>

      {product.forWhom && <p className={styles.forWhom}>{product.forWhom}</p>}

      <p className={styles.description}>{product.description}</p>

      <div className={styles.footer}>
        <div className={styles.priceWrap}>
          <span className={styles.price}>{formatRub(product.price)}</span>
          <span className={styles.unit}>{product.unit}</span>
        </div>

        <Button
          type="button"
          size="sm"
          leftIcon={Plus}
          onClick={() => onAdd(product)}
          aria-label={`Добавить «${product.title}» в корзину`}
        >
          В корзину
        </Button>
      </div>
    </Card>
  );
}
