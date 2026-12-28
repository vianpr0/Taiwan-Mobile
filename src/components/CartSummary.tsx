import { formatCurrency } from '../utils/formatCurrency';
import styles from './CartSummary.module.css';

export interface CartSummaryProps {
  totalItems: number;
  totalQuantity: number;
  totalPrice: number;
  isSubmitting?: boolean;
  onCheckout: () => void;
}

export function CartSummary({
  totalItems,
  totalQuantity,
  totalPrice,
  isSubmitting = false,
  onCheckout,
}: CartSummaryProps) {
  const isDisabled = totalQuantity === 0 || isSubmitting;

  return (
    <div className={styles.summary}>
      <dl className={styles.rows}>
        <div className={styles.row}>
          <dt className={styles.label}>商品種類</dt>
          <dd className={styles.value}>{totalItems} 種</dd>
        </div>

        <div className={styles.row}>
          <dt className={styles.label}>總數量</dt>
          <dd className={styles.value}>共 {totalQuantity} 件商品</dd>
        </div>

        <div className={`${styles.row} ${styles.totalRow}`}>
          <dt className={styles.totalLabel}>總計金額</dt>
          <dd className={styles.totalValue}>{formatCurrency(totalPrice)}</dd>
        </div>
      </dl>

      <button
        type="button"
        className={styles.checkoutButton}
        onClick={onCheckout}
        disabled={isDisabled}
      >
        {isSubmitting ? '結帳處理中...' : '結帳'}
      </button>
    </div>
  );
}

