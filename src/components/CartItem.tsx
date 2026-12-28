import { useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react';
import { getItemSubtotal } from '../store/useCartStore';
import type { CartItem as CartItemData } from '../types/shop';
import { formatCurrency } from '../utils/formatCurrency';
import {
  createProductPlaceholderDataUri,
  resolveProductImage,
} from '../utils/imagePlaceholder';
import {
  MAX_QUANTITY,
  MIN_QUANTITY,
  parseQuantityInput,
} from '../utils/quantity';
import { MinusIcon, PlusIcon, TrashIcon } from './Icons';
import styles from './CartItem.module.css';

export interface CartItemProps {
  item: CartItemData;
  step: number;
  disabled?: boolean;
  onUpdateQuantity: (item: CartItemData, delta: number) => void;
  onSetQuantity: (item: CartItemData, nextQuantity: number) => void;
  onRequestRemove: (item: CartItemData) => void;
}

export function CartItem({
  item,
  step,
  disabled = false,
  onUpdateQuantity,
  onSetQuantity,
  onRequestRemove,
}: CartItemProps) {
  const [editingDraft, setEditingDraft] = useState<string | null>(null);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const skipNextBlurRef = useRef(false);

  const resolvedSrc = resolveProductImage(item.product);
  const imageSrc =
    failedSrc === resolvedSrc
      ? createProductPlaceholderDataUri(item.product.name)
      : resolvedSrc;

  const displayValue = editingDraft ?? String(item.quantity);
  const inputId = `cart-qty-${item.product.id}`;
  const errorId = `cart-qty-error-${item.product.id}`;

  const commitDraft = (raw: string) => {
    const parsed = parseQuantityInput(raw);

    if (parsed === null) {
      setEditingDraft(null);
      setDraftError(null);
      return;
    }

    setEditingDraft(null);
    setDraftError(null);

    if (parsed !== item.quantity) {
      onSetQuantity(item, parsed);
    }
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextRaw = event.target.value;
    setEditingDraft(nextRaw);

    if (nextRaw.trim() === '') {
      setDraftError('請輸入整數數量');
      return;
    }

    const parsed = parseQuantityInput(nextRaw);
    if (parsed === null) {
      setDraftError('僅接受整數（例如 1、5、10）');
      return;
    }

    if (parsed > MAX_QUANTITY) {
      setDraftError(`單項數量上限為 ${MAX_QUANTITY} 件`);
      return;
    }

    setDraftError(null);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      skipNextBlurRef.current = true;
      commitDraft(displayValue);
      event.currentTarget.blur();
      return;
    }

    if (event.key === 'Escape') {
      event.stopPropagation();
      event.preventDefault();
      skipNextBlurRef.current = true;
      setEditingDraft(null);
      setDraftError(null);
      event.currentTarget.blur();
    }
  };

  const handleBlur = () => {
    if (skipNextBlurRef.current) {
      skipNextBlurRef.current = false;
      return;
    }

    commitDraft(displayValue);
  };

  const handleDecrement = () => {
    setEditingDraft(null);
    setDraftError(null);
    onUpdateQuantity(item, -step);
  };

  const handleIncrement = () => {
    setEditingDraft(null);
    setDraftError(null);
    onUpdateQuantity(item, step);
  };

  return (
    <article className={styles.item}>
      <div className={styles.thumbnailWrap}>
        <img
          src={imageSrc}
          alt={item.product.name}
          className={styles.thumbnail}
          onError={() => {
            setFailedSrc(resolvedSrc);
          }}
        />
      </div>

      <div className={styles.content}>
        <div className={styles.topRow}>
          <h3 className={styles.title}>{item.product.name}</h3>
          <button
            type="button"
            className={styles.removeButton}
            onClick={() => onRequestRemove(item)}
            disabled={disabled}
            aria-label={`移除 ${item.product.name}`}
          >
            <TrashIcon width={14} height={14} />
            <span>刪除</span>
          </button>
        </div>

        <div className={styles.priceRow}>
          <span className={styles.unitPrice}>
            單價：{formatCurrency(item.product.price)}
          </span>
          <span className={styles.subtotal}>
            小計：{formatCurrency(getItemSubtotal(item))}
          </span>
        </div>

        <div className={styles.controlsRow}>
          <div className={styles.stepper}>
            <button
              type="button"
              className={styles.stepButton}
              onClick={handleDecrement}
              disabled={disabled}
              aria-label={`減少 ${item.product.name} 數量 ${step}`}
            >
              <MinusIcon width={13} height={13} />
              {step > 1 && <span>{step}</span>}
            </button>

            <label htmlFor={inputId} className="sr-only">
              {item.product.name} 購物車數量
            </label>
            <input
              id={inputId}
              type="number"
              inputMode="numeric"
              min={0}
              max={MAX_QUANTITY}
              step={1}
              className={styles.quantityInput}
              value={displayValue}
              disabled={disabled}
              onChange={handleChange}
              onBlur={handleBlur}
              onKeyDown={handleKeyDown}
              aria-invalid={draftError !== null}
              aria-describedby={draftError ? errorId : undefined}
            />

            <button
              type="button"
              className={styles.stepButton}
              onClick={handleIncrement}
              disabled={disabled || item.quantity >= MAX_QUANTITY}
              aria-label={`增加 ${item.product.name} 數量 ${step}`}
            >
              <PlusIcon width={13} height={13} />
              {step > 1 && <span>{step}</span>}
            </button>
          </div>

          <span className={styles.stepHint}>
            範圍 {MIN_QUANTITY}–{MAX_QUANTITY}
          </span>
        </div>

        {draftError && (
          <p id={errorId} className={styles.errorText} role="alert">
            {draftError}
          </p>
        )}
      </div>
    </article>
  );
}
