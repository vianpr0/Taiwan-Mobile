export interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  stock?: number;
  category?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error';

export type ToastVariant = 'success' | 'info' | 'error';

export interface ToastMessage {
  id: string;
  message: string;
  variant: ToastVariant;
  durationMs: number;
}

export interface CheckoutResult {
  orderId: string;
  totalQuantity: number;
  totalPrice: number;
  submittedAt: string;
}

export type QuantityUpdateResult =
  | { status: 'updated'; quantity: number }
  | { status: 'confirm-remove'; quantity: number }
  | { status: 'invalid'; quantity: number }
  | { status: 'noop'; quantity: number };

