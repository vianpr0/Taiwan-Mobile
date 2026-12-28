import type { ToastMessage } from '../types/shop';
import { AlertCircleIcon, CheckCircleIcon, CloseIcon } from './Icons';
import styles from './ToastContainer.module.css';

export interface ToastContainerProps {
  toasts: readonly ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) {
    return null;
  }

  return (
    <div
      className={styles.container}
      aria-live="polite"
      aria-atomic="false"
      aria-label="系統通知"
    >
      {toasts.map((toast) => {
        const isError = toast.variant === 'error';
        const Icon = toast.variant === 'success' ? CheckCircleIcon : AlertCircleIcon;

        return (
          <div
            key={toast.id}
            className={`${styles.toast} ${styles[toast.variant]}`}
            role={isError ? 'alert' : 'status'}
          >
            <Icon className={styles.icon} width={18} height={18} />
            <p className={styles.message}>{toast.message}</p>
            <button
              type="button"
              className={styles.closeButton}
              onClick={() => onDismiss(toast.id)}
              aria-label="關閉通知"
            >
              <CloseIcon width={15} height={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

