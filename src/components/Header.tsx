import { CartIcon } from './Icons';
import styles from './Header.module.css';

export interface HeaderProps {
  totalQuantity: number;
  isCartOpen: boolean;
  onToggleCart: () => void;
}

export function Header({
  totalQuantity,
  isCartOpen,
  onToggleCart,
}: HeaderProps) {
  const ariaLabel = `開啟購物車，目前共 ${totalQuantity} 件商品`;

  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <h1 className={styles.title}>精品商店</h1>
        <p className={styles.subtitle}>精選質感 3C 配件與生活好物</p>
      </div>

      <button
        type="button"
        className={styles.cartButton}
        onClick={onToggleCart}
        aria-label={ariaLabel}
        aria-expanded={isCartOpen}
        aria-controls="cart-drawer"
      >
        <CartIcon />
        <span className={styles.cartLabel}>購物車</span>
        <span className={styles.cartBadge} data-testid="cart-badge">
          {totalQuantity}
        </span>
      </button>
    </header>
  );
}

