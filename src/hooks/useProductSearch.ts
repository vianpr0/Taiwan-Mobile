import { useCallback, useMemo, useState } from 'react';
import type { Product } from '../types/shop';
import { useDebounce } from './useDebounce';

export interface ProductSearchResult {
  query: string;
  debouncedQuery: string;
  filteredProducts: Product[];
  resultCount: number;
  totalCount: number;
  isFiltering: boolean;
  isDebouncing: boolean;
  setQuery: (nextQuery: string) => void;
  clearQuery: () => void;
}

export function useProductSearch(
  products: readonly Product[],
  debounceMs = 280,
): ProductSearchResult {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, debounceMs);

  const normalizedQuery = query.trim().toLowerCase();
  const normalizedDebouncedQuery = debouncedQuery.trim().toLowerCase();

  const filteredProducts = useMemo(() => {
    if (!normalizedDebouncedQuery) {
      return [...products];
    }

    return products.filter((product) =>
      product.name.toLowerCase().includes(normalizedDebouncedQuery),
    );
  }, [products, normalizedDebouncedQuery]);

  const clearQuery = useCallback(() => {
    setQuery('');
  }, []);

  return {
    query,
    debouncedQuery,
    filteredProducts,
    resultCount: filteredProducts.length,
    totalCount: products.length,
    isFiltering: normalizedDebouncedQuery.length > 0,
    isDebouncing: normalizedQuery !== normalizedDebouncedQuery,
    setQuery,
    clearQuery,
  };
}

