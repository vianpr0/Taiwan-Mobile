import type { KeyboardEvent } from 'react';
import { CloseIcon, SearchIcon } from './Icons';
import styles from './SearchBar.module.css';

export interface SearchBarProps {
  query: string;
  resultCount: number;
  totalCount: number;
  isFiltering: boolean;
  isDebouncing: boolean;
  disabled?: boolean;
  onChange: (nextQuery: string) => void;
  onClear: () => void;
}

export function SearchBar({
  query,
  resultCount,
  totalCount,
  isFiltering,
  isDebouncing,
  disabled = false,
  onChange,
  onClear,
}: SearchBarProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape' && query.length > 0) {
      event.preventDefault();
      onClear();
    }
  };

  return (
    <section className={styles.wrapper} aria-label="商品搜尋">
      <div className={styles.row}>
        <div className={styles.inputGroup}>
          <SearchIcon className={styles.searchIcon} width={18} height={18} />
          <label htmlFor="product-search-input" className="sr-only">
            搜尋商品名稱
          </label>
          <input
            id="product-search-input"
            type="search"
            className={styles.input}
            placeholder="搜尋商品名稱（例如：藍牙、鍵盤）..."
            value={query}
            disabled={disabled}
            autoComplete="off"
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={handleKeyDown}
          />
          {query.length > 0 && (
            <button
              type="button"
              className={styles.clearButton}
              onClick={onClear}
              aria-label="清除搜尋條件"
            >
              <CloseIcon width={16} height={16} />
            </button>
          )}
        </div>

        <p className={styles.meta} role="status" aria-live="polite">
          {isDebouncing ? (
            '搜尋中...'
          ) : isFiltering ? (
            <>
              找到 <span className={styles.metaStrong}>{resultCount}</span> /{' '}
              {totalCount} 項商品
            </>
          ) : (
            <>
              共 <span className={styles.metaStrong}>{totalCount}</span> 項商品
            </>
          )}
        </p>
      </div>
    </section>
  );
}

