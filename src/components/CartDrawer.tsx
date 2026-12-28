import { useEffect, useRef } from 'react';
import type { CartItem as CartItemData } from '../types/shop';
import { QUANTITY_STEPS } from '../utils/quantity';
import { CartItem } from './CartItem';
import { CartSummary } from './CartSummary';
import { CartIcon, CloseIcon } from './Icons';
import styles from './CartDrawer.module.css';

export interface CartDrawerProps {
  isOpen: boolean;
  items: readonly CartItemData[];
  totalItems: number;
  totalQuantity: number;
  totalPrice: number;
  selectedStep: number;
  isDialogOpen: boolean;
  isSubmitting: boolean;
  onClose: () => void;
  onSelectStep: (step: number) => void;
  onUpdateQuantity: (item: CartItemData, delta: number) => void;
  onSetQuantity: (item: CartItemData, nextQuantity: number) => void;
  onRequestRemove: (item: CartItemData) => void;
  onCheckout: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  totalItems,
  totalQuantity,
  totalPrice,
  selectedStep,
  isDialogOpen,
  isSubmitting,
  onClose,
  onSelectStep,
  onUpdateQuantity,
  onSetQuantity,
  onRequestRemove,
  onCheckout,
}: CartDrawerProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (isOpen && !wasOpenRef.current && !isDialogOpen) {
      closeButtonRef.current?.focus();
    }
    wasOpenRef.current = isOpen;
  }, [isOpen, isDialogOpen]);

  useEffect(() => {
    if (!isOpen || isDialogOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) {
        event.preventDefault();
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, isDialogOpen, isSubmitting, onClose]);

  const handleBackdropClick = () => {
    if (!isSubmitting) {
      onClose();
    }
  };

  return (
    <>
      <div
        className={`${styles.backdrop} ${isOpen ? styles.backdropOpen : ''}`}
        onClick={handleBackdropClick}
        aria-hidden="true"
      />

      <aside
        id="cart-drawer"
        className={`${styles.drawer} ${isOpen ? styles.drawerOpen : ''}`}
        aria-label="購物車側邊欄"
        aria-hidden={!isOpen}
      >
        <div className={styles.header}>
          <div className={styles.titleGroup}>
            <h2 className={styles.title}>購物車</h2>
            <span className={styles.countPill}>{totalQuantity}</span>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="關閉購物車"
          >
            <CloseIcon width={20} height={20} />
          </button>
        </div>

        {items.length > 0 && (
          <div className={styles.stepToolbar} role="group" aria-label="數量增減倍數">
            <span className={styles.stepLabel}>每次增減步進</span>
            <div className={styles.stepOptions}>
              {QUANTITY_STEPS.map((stepOption) => {
                const isActive = selectedStep === stepOption;
                return (
                  <button
                    key={stepOption}
                    type="button"
                    className={`${styles.stepChip} ${
                      isActive ? styles.stepChipActive : ''
                    }`}
                    onClick={() => onSelectStep(stepOption)}
                    disabled={isSubmitting}
                    aria-pressed={isActive}
                  >
                    ±{stepOption}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className={styles.body}>
          {items.length === 0 ? (
            <div className={styles.emptyState}>
              <CartIcon width={40} height={40} />
              <p className={styles.emptyTitle}>購物車目前是空的</p>
              <p className={styles.emptyText}>挑選喜歡的商品加入購物車吧！</p>
            </div>
          ) : (
            <div>
              {items.map((item) => (
                <CartItem
                  key={item.product.id}
                  item={item}
                  step={selectedStep}
                  disabled={isSubmitting}
                  onUpdateQuantity={onUpdateQuantity}
                  onSetQuantity={onSetQuantity}
                  onRequestRemove={onRequestRemove}
                />
              ))}
            </div>
          )}
        </div>

        <CartSummary
          totalItems={totalItems}
          totalQuantity={totalQuantity}
          totalPrice={totalPrice}
          isSubmitting={isSubmitting}
          onCheckout={onCheckout}
        />
      </aside>
    </>
  );
}

