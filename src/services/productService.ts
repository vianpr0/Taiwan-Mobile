import { PRODUCTS } from '../data/products';
import type { CartItem, CheckoutResult, Product } from '../types/shop';
import { parseQuantityInput } from '../utils/quantity';

export interface RequestOptions {
  signal?: AbortSignal;
  delayMs?: number;
  shouldFail?: boolean;
}

function createAbortError(): DOMException {
  return new DOMException('Request was aborted.', 'AbortError');
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

function waitWithSignal(ms: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) {
    return Promise.reject(createAbortError());
  }

  return new Promise<void>((resolve, reject) => {
    const timerId = window.setTimeout(() => {
      cleanup();
      resolve();
    }, ms);

    const handleAbort = () => {
      window.clearTimeout(timerId);
      cleanup();
      reject(createAbortError());
    };

    const cleanup = () => {
      signal?.removeEventListener('abort', handleAbort);
    };

    signal?.addEventListener('abort', handleAbort, { once: true });
  });
}

export async function fetchProducts(
  options: RequestOptions = {},
): Promise<Product[]> {
  const { signal, delayMs = 600, shouldFail = false } = options;

  await waitWithSignal(delayMs, signal);

  if (shouldFail) {
    throw new Error('無法載入商品資料，請稍後再試。');
  }

  return PRODUCTS.map((product) => ({ ...product }));
}

export async function submitCheckout(
  items: readonly CartItem[],
  options: RequestOptions = {},
): Promise<CheckoutResult> {
  const { signal, delayMs = 900, shouldFail = false } = options;

  if (items.length === 0) {
    throw new Error('購物車是空的，無法結帳。');
  }

  let totalQuantity = 0;
  let totalPrice = 0;

  for (const item of items) {
    const validQuantity = parseQuantityInput(item.quantity);
    if (validQuantity === null || validQuantity <= 0) {
      throw new Error(`商品「${item.product.name}」的數量不正確。`);
    }

    totalQuantity += validQuantity;
    totalPrice += item.product.price * validQuantity;
  }

  await waitWithSignal(delayMs, signal);

  if (shouldFail) {
    throw new Error('結帳失敗，請檢查網路連線後重試。');
  }

  return {
    orderId: `ORD-${Date.now().toString(36).toUpperCase()}`,
    totalQuantity,
    totalPrice,
    submittedAt: new Date().toISOString(),
  };
}

