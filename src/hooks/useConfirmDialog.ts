import { useCallback, useEffect, useRef, useState } from 'react';

export type ConfirmDialogVariant = 'default' | 'danger';

export interface ConfirmSummaryRow {
  label: string;
  value: string;
  emphasize?: boolean;
}

export interface ConfirmDialogOptions {
  title: string;
  description: string;
  summaryRows?: ConfirmSummaryRow[];
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: ConfirmDialogVariant;
  onConfirm: () => void | Promise<void>;
}

export interface UseConfirmDialogResult {
  dialog: ConfirmDialogOptions | null;
  isOpen: boolean;
  isSubmitting: boolean;
  error: string | null;
  openDialog: (options: ConfirmDialogOptions) => void;
  closeDialog: () => void;
  confirm: () => Promise<boolean>;
  clearError: () => void;
}

export function useConfirmDialog(): UseConfirmDialogResult {
  const [dialog, setDialog] = useState<ConfirmDialogOptions | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inFlightRef = useRef(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const openDialog = useCallback((options: ConfirmDialogOptions) => {
    if (inFlightRef.current) {
      return;
    }

    setError(null);
    setDialog(options);
  }, []);

  const closeDialog = useCallback(() => {
    if (inFlightRef.current) {
      return;
    }

    setError(null);
    setDialog(null);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const confirm = useCallback(async () => {
    if (!dialog || inFlightRef.current) {
      return false;
    }

    inFlightRef.current = true;
    setIsSubmitting(true);
    setError(null);

    try {
      await dialog.onConfirm();

      if (isMountedRef.current) {
        setDialog(null);
      }

      return true;
    } catch (confirmError) {
      if (isMountedRef.current) {
        setError(
          confirmError instanceof Error
            ? confirmError.message
            : '操作失敗，請稍後再試。',
        );
      }

      return false;
    } finally {
      inFlightRef.current = false;
      if (isMountedRef.current) {
        setIsSubmitting(false);
      }
    }
  }, [dialog]);

  return {
    dialog,
    isOpen: dialog !== null,
    isSubmitting,
    error,
    openDialog,
    closeDialog,
    confirm,
    clearError,
  };
}

