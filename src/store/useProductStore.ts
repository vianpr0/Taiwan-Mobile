import { create } from 'zustand';
import { fetchProducts, isAbortError } from '../services/productService';
import type { AsyncStatus, Product } from '../types/shop';

export interface LoadProductsOptions {
  signal?: AbortSignal;
  force?: boolean;
  shouldFail?: boolean;
  delayMs?: number;
}

interface ProductStoreState {
  products: Product[];
  status: AsyncStatus;
  error: string | null;
  lastLoadedAt: number | null;
  loadProducts: (options?: LoadProductsOptions) => Promise<void>;
  resetError: () => void;
}

let activeRequestId = 0;
let activeSignal: AbortSignal | undefined;

export const useProductStore = create<ProductStoreState>()((set, get) => ({
  products: [],
  status: 'idle',
  error: null,
  lastLoadedAt: null,

  loadProducts: async (options = {}) => {
    const { signal, force = false, shouldFail = false, delayMs } = options;

    if (!force && get().status === 'loading' && !activeSignal?.aborted) {
      return;
    }

    const requestId = ++activeRequestId;
    activeSignal = signal;
    set({ status: 'loading', error: null });

    try {
      const products = await fetchProducts({ signal, shouldFail, delayMs });

      if (requestId !== activeRequestId) {
        return;
      }

      activeSignal = undefined;
      set({
        products,
        status: 'success',
        error: null,
        lastLoadedAt: Date.now(),
      });
    } catch (error) {
      if (requestId !== activeRequestId) {
        return;
      }

      activeSignal = undefined;

      if (isAbortError(error)) {
        set((state) => ({
          status: state.products.length > 0 ? 'success' : 'idle',
          error: null,
        }));
        return;
      }

      const message =
        error instanceof Error ? error.message : '載入商品時發生未知錯誤。';

      set({ status: 'error', error: message });
    }
  },

  resetError: () => {
    set((state) => ({
      error: null,
      status: state.status === 'error' ? 'idle' : state.status,
    }));
  },
}));

