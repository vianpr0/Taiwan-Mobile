import { useEffect, useId, useRef, type MouseEvent } from 'react';
import type { ConfirmDialogOptions } from '../hooks/useConfirmDialog';
import { AlertCircleIcon, CheckCircleIcon, CloseIcon } from './Icons';
import styles from './ConfirmDialog.module.css';

export interface ConfirmDialogProps {
  dialog: ConfirmDialogOptions | null;
  isSubmitting: boolean;
  error: string | null;
  onConfirm: () => void | Promise<boolean>;
  onCancel: () => void;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function ConfirmDialog({
  dialog,
  isSubmitting,
  error,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const cancelButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const isOpen = dialog !== null;

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    cancelButtonRef.current?.focus();

    return () => {
      if (previousFocusRef.current?.isConnected) {
        previousFocusRef.current.focus();
      }
      previousFocusRef.current = null;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (!isSubmitting) {
          event.preventDefault();
          onCancel();
        }
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        );
        if (focusable.length === 0) {
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;

        if (event.shiftKey && active === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && active === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, isSubmitting, onCancel]);

  if (!dialog) {
    return null;
  }

  const isDanger = dialog.variant === 'danger';
  const confirmLabel = dialog.confirmLabel ?? '確認';
  const cancelLabel = dialog.cancelLabel ?? '取消';
  const TitleIcon = isDanger ? AlertCircleIcon : CheckCircleIcon;

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget && !isSubmitting) {
      onCancel();
    }
  };

  return (
    <div className={styles.backdrop} onClick={handleBackdropClick}>
      <div
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
      >
        <div className={styles.header}>
          <div className={styles.titleWrap}>
            <TitleIcon
              className={isDanger ? styles.titleIconDanger : styles.titleIconDefault}
              width={22}
              height={22}
            />
            <h2 id={titleId} className={styles.title}>
              {dialog.title}
            </h2>
          </div>

          <button
            type="button"
            className={styles.closeButton}
            onClick={onCancel}
            disabled={isSubmitting}
            aria-label="關閉對話框"
          >
            <CloseIcon width={18} height={18} />
          </button>
        </div>

        <div className={styles.body}>
          <p id={descriptionId} className={styles.description}>
            {dialog.description}
          </p>

          {dialog.summaryRows && dialog.summaryRows.length > 0 && (
            <dl className={styles.summaryList}>
              {dialog.summaryRows.map((row) => (
                <div
                  key={row.label}
                  className={`${styles.summaryRow} ${
                    row.emphasize ? styles.summaryEmphasize : ''
                  }`}
                >
                  <dt className={styles.summaryLabel}>{row.label}</dt>
                  <dd className={styles.summaryValue}>{row.value}</dd>
                </div>
              ))}
            </dl>
          )}

          {error && (
            <div className={styles.errorAlert} role="alert">
              <AlertCircleIcon className={styles.errorIcon} width={17} height={17} />
              <span>{error}</span>
            </div>
          )}
        </div>

        <div className={styles.footer}>
          <button
            ref={cancelButtonRef}
            type="button"
            className={styles.cancelButton}
            onClick={onCancel}
            disabled={isSubmitting}
          >
            {cancelLabel}
          </button>

          <button
            type="button"
            className={`${styles.confirmButton} ${
              isDanger ? styles.confirmDanger : styles.confirmDefault
            }`}
            onClick={() => void onConfirm()}
            disabled={isSubmitting}
          >
            {isSubmitting && <span className={styles.spinner} aria-hidden="true" />}
            <span>{isSubmitting ? '處理中...' : confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

