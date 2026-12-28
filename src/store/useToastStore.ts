import { create } from 'zustand';
import type { ToastMessage, ToastVariant } from '../types/shop';

const DEFAULT_TOAST_DURATION_MS = 2800;
const MAX_VISIBLE_TOASTS = 4;

interface ToastStoreState {
  toasts: ToastMessage[];
  showToast: (
    message: string,
    variant?: ToastVariant,
    durationMs?: number,
  ) => string;
  dismissToast: (id: string) => void;
  clearToasts: () => void;
}

const toastTimers = new Map<string, number>();
let toastSequence = 0;

function createToastId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  toastSequence += 1;
  return `toast-${Date.now()}-${toastSequence}`;
}

function clearToastTimer(id: string): void {
  const timerId = toastTimers.get(id);
  if (timerId !== undefined) {
    window.clearTimeout(timerId);
    toastTimers.delete(id);
  }
}

export const useToastStore = create<ToastStoreState>()((set, get) => ({
  toasts: [],

  showToast: (
    message,
    variant = 'success',
    durationMs = DEFAULT_TOAST_DURATION_MS,
  ) => {
    const id = createToastId();
    const safeDuration = Number.isFinite(durationMs) && durationMs > 0
      ? durationMs
      : DEFAULT_TOAST_DURATION_MS;

    const nextToast: ToastMessage = {
      id,
      message,
      variant,
      durationMs: safeDuration,
    };

    set((state) => {
      const combined = [...state.toasts, nextToast];
      if (combined.length <= MAX_VISIBLE_TOASTS) {
        return { toasts: combined };
      }

      const overflowCount = combined.length - MAX_VISIBLE_TOASTS;
      const dropped = combined.slice(0, overflowCount);
      for (const toast of dropped) {
        clearToastTimer(toast.id);
      }

      return { toasts: combined.slice(overflowCount) };
    });

    const timerId = window.setTimeout(() => {
      get().dismissToast(id);
    }, safeDuration);
    toastTimers.set(id, timerId);

    return id;
  },

  dismissToast: (id) => {
    clearToastTimer(id);
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    }));
  },

  clearToasts: () => {
    for (const timerId of toastTimers.values()) {
      window.clearTimeout(timerId);
    }
    toastTimers.clear();
    set({ toasts: [] });
  },
}));

