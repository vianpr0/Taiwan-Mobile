import { AlertCircleIcon, PackageIcon, RefreshIcon } from './Icons';
import styles from './CatalogStates.module.css';

const SKELETON_KEYS = [1, 2, 3, 4, 5, 6, 7, 8];

export function LoadingState() {
  return (
    <section
      className={styles.gridSkeleton}
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="正在載入商品"
    >
      <span className="sr-only">商品載入中，請稍候...</span>
      {SKELETON_KEYS.map((key) => (
        <div key={key} className={styles.cardSkeleton} aria-hidden="true">
          <div className={`${styles.shimmer} ${styles.imageSkeleton}`} />
          <div className={`${styles.shimmer} ${styles.titleSkeleton}`} />
          <div className={`${styles.shimmer} ${styles.priceSkeleton}`} />
          <div className={`${styles.shimmer} ${styles.controlSkeleton}`} />
          <div className={`${styles.shimmer} ${styles.buttonSkeleton}`} />
        </div>
      ))}
    </section>
  );
}

export interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <section
      className={`${styles.stateBox} ${styles.errorBox}`}
      role="alert"
      aria-live="assertive"
    >
      <AlertCircleIcon className={styles.errorIcon} width={36} height={36} />
      <h2 className={styles.heading}>載入商品失敗</h2>
      <p className={styles.description}>{message}</p>
      <button
        type="button"
        className={`${styles.actionButton} ${styles.dangerAction}`}
        onClick={onRetry}
      >
        <RefreshIcon width={16} height={16} />
        <span>重新載入</span>
      </button>
    </section>
  );
}

export interface EmptyStateProps {
  query: string;
  isFiltering: boolean;
  onResetSearch: () => void;
}

export function EmptyState({
  query,
  isFiltering,
  onResetSearch,
}: EmptyStateProps) {
  const trimmedQuery = query.trim();

  return (
    <section className={styles.stateBox} role="status" aria-live="polite">
      <PackageIcon className={styles.icon} width={36} height={36} />
      <h2 className={styles.heading}>
        {isFiltering ? '找不到符合條件的商品' : '目前沒有可顯示的商品'}
      </h2>
      <p className={styles.description}>
        {isFiltering
          ? `沒有與「${trimmedQuery}」相符的商品，請嘗試其他關鍵字或清除搜尋條件。`
          : '請稍後重新整理頁面。'}
      </p>
      {isFiltering && (
        <button
          type="button"
          className={styles.actionButton}
          onClick={onResetSearch}
        >
          清除搜尋條件
        </button>
      )}
    </section>
  );
}

