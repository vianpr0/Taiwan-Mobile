import { useToastStore } from '../store/useToastStore';

export function useToast() {
  const toasts = useToastStore((state) => state.toasts);
  const showToast = useToastStore((state) => state.showToast);
  const dismissToast = useToastStore((state) => state.dismissToast);
  const clearToasts = useToastStore((state) => state.clearToasts);

  return {
    toasts,
    showToast,
    dismissToast,
    clearToasts,
  };
}

