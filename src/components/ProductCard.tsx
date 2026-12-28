import { useState, type ChangeEvent } from 'react';
import type { Product } from '../types/shop';
import { formatCurrency } from '../utils/formatCurrency';
import {
  createProductPlaceholderDataUri,
  resolveProductImage,
} from '../utils/imagePlaceholder';
import {
  MAX_QUANTITY,
  MIN_QUANTITY,
  normalizeQuantity,
  parseQuantityInput,
} from '../utils/quantity';
import { CartIcon, MinusIcon, PlusIcon } from './Icons';
import styles from './ProductCard.module.css';

export interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product, quantity: number) => void;
}

const INVALID_QTY_MESSAGE = `請輸入 ${MIN_QUANTITY}–${MAX_QUANTITY} 的整數`;

function validateQuantityDraft(raw: string): string | null {
  const parsed = parseQuantityInput(raw);
  if (parsed === null || parsed < MIN_QUANTITY || parsed > MAX_QUANTITY) {
    return INVALID_QTY_MESSAGE;
  }

  return null;
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const [qtyInput, setQtyInput] = useState('1');
  const [qtyError, setQtyError] = useState<string | null>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const resolvedSrc = resolveProductImage(product);
  const imageSrc =
    failedSrc === resolvedSrc
      ? createProductPlaceholderDataUri(product.name)
      : resolvedSrc;

  const parsedQty = parseQuantityInput(qtyInput);
  const isValidQty =
    parsedQty !== null && parsedQty >= MIN_QUANTITY && parsedQty <= MAX_QUANTITY;

  const inputId = `product-qty-${product.id}`;
  const errorId = `product-qty-error-${product.id}`;

  const handleQuantityChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.value;
    setQtyInput(nextValue);
    setQtyError(validateQuantityDraft(nextValue));
  };

  const handleAdjustQuantity = (delta: number) => {
    const base = normalizeQuantity(qtyInput, {
      min: MIN_QUANTITY,
      max: MAX_QUANTITY,
      fallback: MIN_QUANTITY,
    });
    const next = Math.min(Math.max(base + delta, MIN_QUANTITY), MAX_QUANTITY);
    setQtyInput(String(next));
    setQtyError(null);
  };

  const handleAddClick = () => {
    const validationError = validateQuantityDraft(qtyInput);
    if (validationError || parsedQty === null) {
      setQtyError(validationError ?? INVALID_QTY_MESSAGE);
      return;
    }

    onAddToCart(product, parsedQty);
    setQtyInput('1');
    setQtyError(null);
  };

  return (
    <article className={styles.card}>
      <div className={styles.imageWrap}>
        <img
          src={imageSrc}
          alt={product.name}
          className={styles.image}
          loading="lazy"
          onError={() => {
            setFailedSrc(resolvedSrc);
          }}
        />
      </div>

      <h3 className={styles.title}>{product.name}</h3>
      <p className={styles.price}>{formatCurrency(product.price)}</p>

      <div className={styles.controls}>
        <div className={styles.quantityRow}>
          <label htmlFor={inputId} className={styles.quantityLabel}>
            數量
          </label>
          <div className={styles.stepper}>
            <button
              type="button"
              className={styles.stepButton}
              onClick={() => handleAdjustQuantity(-1)}
              disabled={isValidQty && parsedQty <= MIN_QUANTITY}
              aria-label={`減少 ${product.name} 加入數量`}
            >
              <MinusIcon width={14} height={14} />
            </button>
            <input
              id={inputId}
              type="number"
              inputMode="numeric"
              min={MIN_QUANTITY}
              max={MAX_QUANTITY}
              step={1}
              className={styles.quantityInput}
              value={qtyInput}
              onChange={handleQuantityChange}
              aria-label={`${product.name} 欲加入數量`}
              aria-invalid={qtyError !== null}
              aria-describedby={qtyError ? errorId : undefined}
            />
            <button
              type="button"
              className={styles.stepButton}
              onClick={() => handleAdjustQuantity(1)}
              disabled={isValidQty && parsedQty >= MAX_QUANTITY}
              aria-label={`增加 ${product.name} 加入數量`}
            >
              <PlusIcon width={14} height={14} />
            </button>
          </div>
        </div>

        {qtyError && (
          <p id={errorId} className={styles.errorText} role="alert">
            {qtyError}
          </p>
        )}

        <button
          type="button"
          className={styles.addButton}
          onClick={handleAddClick}
          disabled={!isValidQty}
        >
          <CartIcon width={16} height={16} />
          <span>加入購物車</span>
        </button>
      </div>
    </article>
  );
}

