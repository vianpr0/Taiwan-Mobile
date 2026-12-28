import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { CartItem, Product, QuantityUpdateResult } from '../types/shop';
import {
  computeNextQuantity,
  MAX_QUANTITY,
  MIN_QUANTITY,
  normalizeQuantity,
  normalizeStep,
  parseQuantityInput,
} from '../utils/quantity';

interface CartStoreState {
  items: CartItem[];
  isOpen: boolean;
  selectedStep: number;
  addToCart: (product: Product, quantity?: number) => number;
  updateQuantity: (productId: number, delta: unknown) => QuantityUpdateResult;
  setQuantity: (productId: number, rawQuantity: unknown) => QuantityUpdateResult;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
  setSelectedStep: (rawStep: unknown) => void;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
}

const CART_STORAGE_KEY = 'taiwan-shop-cart-v1';

function isValidProduct(value: unknown): value is Product {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'number' &&
    Number.isFinite(candidate.id) &&
    typeof candidate.name === 'string' &&
    typeof candidate.price === 'number' &&
    Number.isFinite(candidate.price) &&
    candidate.price >= 0 &&
    typeof candidate.image === 'string'
  );
}

function sanitizePersistedItems(rawItems: unknown): CartItem[] {
  if (!Array.isArray(rawItems)) {
    return [];
  }

  const byProductId = new Map<number, CartItem>();

  for (const entry of rawItems) {
    if (typeof entry !== 'object' || entry === null) {
      continue;
    }

    const candidate = entry as { product?: unknown; quantity?: unknown };
    if (!isValidProduct(candidate.product)) {
      continue;
    }

    const safeQuantity = normalizeQuantity(candidate.quantity, {
      min: MIN_QUANTITY,
      max: MAX_QUANTITY,
      fallback: MIN_QUANTITY,
    });

    const existing = byProductId.get(candidate.product.id);
    if (existing) {
      byProductId.set(candidate.product.id, {
        product: candidate.product,
        quantity: Math.min(existing.quantity + safeQuantity, MAX_QUANTITY),
      });
    } else {
      byProductId.set(candidate.product.id, {
        product: { ...candidate.product },
        quantity: safeQuantity,
      });
    }
  }

  return Array.from(byProductId.values());
}

export const useCartStore = create<CartStoreState>()(
  persist(
    (set) => ({
      items: [],
      isOpen: false,
      selectedStep: 1,

      addToCart: (product, quantity = 1) => {
        const amountToAdd = normalizeQuantity(quantity, {
          min: MIN_QUANTITY,
          max: MAX_QUANTITY,
          fallback: MIN_QUANTITY,
        });

        let addedQuantity = 0;

        set((state) => {
          const existingIndex = state.items.findIndex(
            (item) => item.product.id === product.id,
          );

          if (existingIndex === -1) {
            addedQuantity = amountToAdd;
            return {
              items: [...state.items, { product: { ...product }, quantity: amountToAdd }],
            };
          }

          const currentItem = state.items[existingIndex];
          const nextQuantity = Math.min(currentItem.quantity + amountToAdd, MAX_QUANTITY);
          addedQuantity = nextQuantity - currentItem.quantity;

          if (addedQuantity === 0) {
            return state;
          }

          return {
            items: state.items.map((item, index) =>
              index === existingIndex ? { ...item, quantity: nextQuantity } : item,
            ),
          };
        });

        return addedQuantity;
      },

      updateQuantity: (productId, delta) => {
        let result: QuantityUpdateResult = { status: 'noop', quantity: 0 };

        set((state) => {
          const index = state.items.findIndex((item) => item.product.id === productId);
          if (index === -1) {
            return state;
          }

          const currentItem = state.items[index];
          const parsedDelta = parseQuantityInput(delta);

          if (parsedDelta === null) {
            result = { status: 'invalid', quantity: currentItem.quantity };
            return state;
          }

          const { nextQuantity, shouldConfirmRemove } = computeNextQuantity(
            currentItem.quantity,
            parsedDelta,
            MAX_QUANTITY,
          );

          if (shouldConfirmRemove) {
            result = { status: 'confirm-remove', quantity: currentItem.quantity };
            return state;
          }

          if (nextQuantity === currentItem.quantity) {
            result = { status: 'noop', quantity: currentItem.quantity };
            return state;
          }

          result = { status: 'updated', quantity: nextQuantity };
          return {
            items: state.items.map((item, itemIndex) =>
              itemIndex === index ? { ...item, quantity: nextQuantity } : item,
            ),
          };
        });

        return result;
      },

      setQuantity: (productId, rawQuantity) => {
        let result: QuantityUpdateResult = { status: 'noop', quantity: 0 };

        set((state) => {
          const index = state.items.findIndex((item) => item.product.id === productId);
          if (index === -1) {
            return state;
          }

          const currentItem = state.items[index];
          const parsedQuantity = parseQuantityInput(rawQuantity);

          if (parsedQuantity === null) {
            result = { status: 'invalid', quantity: currentItem.quantity };
            return state;
          }

          if (parsedQuantity <= 0) {
            result = { status: 'confirm-remove', quantity: currentItem.quantity };
            return state;
          }

          const nextQuantity = Math.min(parsedQuantity, MAX_QUANTITY);
          if (nextQuantity === currentItem.quantity) {
            result = { status: 'noop', quantity: currentItem.quantity };
            return state;
          }

          result = { status: 'updated', quantity: nextQuantity };
          return {
            items: state.items.map((item, itemIndex) =>
              itemIndex === index ? { ...item, quantity: nextQuantity } : item,
            ),
          };
        });

        return result;
      },

      removeFromCart: (productId) => {
        set((state) => ({
          items: state.items.filter((item) => item.product.id !== productId),
        }));
      },

      clearCart: () => {
        set({ items: [] });
      },

      setSelectedStep: (rawStep) => {
        set({ selectedStep: normalizeStep(rawStep) });
      },

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),
    }),
    {
      name: CART_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as { items?: unknown } | undefined;
        return {
          ...currentState,
          items: sanitizePersistedItems(persisted?.items),
        };
      },
    },
  ),
);

export function selectTotalQuantity(state: Pick<CartStoreState, 'items'>): number {
  return state.items.reduce((sum, item) => sum + item.quantity, 0);
}

export function selectTotalItems(state: Pick<CartStoreState, 'items'>): number {
  return state.items.length;
}

export function selectTotalPrice(state: Pick<CartStoreState, 'items'>): number {
  return state.items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );
}

export function getItemSubtotal(item: CartItem): number {
  return item.product.price * item.quantity;
}

