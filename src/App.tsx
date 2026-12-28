import { useCallback, useEffect, useRef } from 'react';
import {
  CartDrawer,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Header,
  LoadingState,
  ProductGrid,
  SearchBar,
  ToastContainer,
} from './components';
import { useConfirmDialog, useProductSearch, useToast } from './hooks';
import { submitCheckout } from './services/productService';
import {
  getItemSubtotal,
  selectTotalItems,
  selectTotalPrice,
  selectTotalQuantity,
  useCartStore,
  useProductStore,
} from './store';
import type { CartItem, Product } from './types/shop';
import { formatCurrency } from './utils/formatCurrency';
import { MAX_QUANTITY } from './utils/quantity';
import styles from './App.module.css';

export function App() {
  const products = useProductStore((state) => state.products);
  const status = useProductStore((state) => state.status);
  const error = useProductStore((state) => state.error);
  const loadProducts = useProductStore((state) => state.loadProducts);

  const items = useCartStore((state) => state.items);
  const isCartOpen = useCartStore((state) => state.isOpen);
  const selectedStep = useCartStore((state) => state.selectedStep);
  const totalQuantity = useCartStore(selectTotalQuantity);
  const totalItems = useCartStore(selectTotalItems);
  const totalPrice = useCartStore(selectTotalPrice);
  const addToCart = useCartStore((state) => state.addToCart);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const removeFromCart = useCartStore((state) => state.removeFromCart);
  const clearCart = useCartStore((state) => state.clearCart);
  const setSelectedStep = useCartStore((state) => state.setSelectedStep);
  const closeCart = useCartStore((state) => state.closeCart);
  const toggleCart = useCartStore((state) => state.toggleCart);

  const { toasts, showToast, dismissToast } = useToast();
  const {
    dialog: activeDialog,
    isOpen: isDialogOpen,
    isSubmitting: isDialogSubmitting,
    error: dialogError,
    openDialog,
    closeDialog,
    confirm: confirmDialogAction,
  } = useConfirmDialog();
  const search = useProductSearch(products);

  const retryControllerRef = useRef<AbortController | null>(null);
  const checkoutControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void loadProducts({ signal: controller.signal });

    return () => {
      controller.abort();
      retryControllerRef.current?.abort();
      checkoutControllerRef.current?.abort();
    };
  }, [loadProducts]);

  useEffect(() => {
    if (!isCartOpen && !isDialogOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isCartOpen, isDialogOpen]);

  const handleRetry = useCallback(() => {
    retryControllerRef.current?.abort();
    const controller = new AbortController();
    retryControllerRef.current = controller;
    void loadProducts({ signal: controller.signal, force: true });
  }, [loadProducts]);

  const handleAddToCart = useCallback(
    (product: Product, quantity: number) => {
      const addedQuantity = addToCart(product, quantity);

      if (addedQuantity === 0) {
        showToast(
          `「${product.name}」已達單項數量上限（${MAX_QUANTITY} 件）`,
          'error',
        );
        return;
      }

      if (addedQuantity < quantity) {
        showToast(
          `已將「${product.name}」× ${addedQuantity} 加入購物車（已達上限 ${MAX_QUANTITY} 件）`,
          'info',
        );
        return;
      }

      showToast(
        `已將「${product.name}」× ${addedQuantity} 加入購物車`,
        'success',
      );
    },
    [addToCart, showToast],
  );

  const handleRequestRemove = useCallback(
    (item: CartItem) => {
      openDialog({
        title: '確認移除商品',
        description: `確定要從購物車移除「${item.product.name}」嗎？`,
        summaryRows: [
          { label: '目前數量', value: `${item.quantity} 件` },
          {
            label: '商品小計',
            value: formatCurrency(getItemSubtotal(item)),
            emphasize: true,
          },
        ],
        confirmLabel: '確認移除',
        cancelLabel: '保留商品',
        variant: 'danger',
        onConfirm: () => {
          removeFromCart(item.product.id);
          showToast(`已從購物車移除「${item.product.name}」`, 'info');
        },
      });
    },
    [openDialog, removeFromCart, showToast],
  );

  const handleUpdateQuantity = useCallback(
    (item: CartItem, delta: number) => {
      const result = updateQuantity(item.product.id, delta);

      if (result.status === 'confirm-remove') {
        handleRequestRemove(item);
        return;
      }

      if (result.status === 'invalid') {
        showToast('數量異動失敗，請輸入有效整數。', 'error');
        return;
      }

      if (result.status === 'noop' && delta > 0 && item.quantity >= MAX_QUANTITY) {
        showToast(`「${item.product.name}」已達單項數量上限（${MAX_QUANTITY} 件）`, 'info');
      }
    },
    [handleRequestRemove, showToast, updateQuantity],
  );

  const handleSetQuantity = useCallback(
    (item: CartItem, nextQuantity: number) => {
      const result = setQuantity(item.product.id, nextQuantity);

      if (result.status === 'confirm-remove') {
        handleRequestRemove(item);
        return;
      }

      if (result.status === 'invalid') {
        showToast('請輸入有效的整數數量。', 'error');
        return;
      }

      if (result.status === 'updated' && nextQuantity > MAX_QUANTITY) {
        showToast(
          `單項數量上限為 ${MAX_QUANTITY} 件，已自動調整為 ${result.quantity} 件`,
          'info',
        );
      }
    },
    [handleRequestRemove, setQuantity, showToast],
  );

  const handleCheckout = useCallback(() => {
    const currentItems = useCartStore.getState().items;
    if (currentItems.length === 0) {
      showToast('購物車是空的，無法結帳。', 'error');
      return;
    }

    const currentTotalItems = selectTotalItems({ items: currentItems });
    const currentTotalQuantity = selectTotalQuantity({ items: currentItems });
    const currentTotalPrice = selectTotalPrice({ items: currentItems });

    openDialog({
      title: '確認結帳',
      description: '請確認以下訂單摘要後送出結帳（模擬結帳流程，不會實際扣款）。',
      summaryRows: [
        { label: '商品種類', value: `${currentTotalItems} 種` },
        { label: '商品總數', value: `共 ${currentTotalQuantity} 件` },
        {
          label: '應付總額',
          value: formatCurrency(currentTotalPrice),
          emphasize: true,
        },
      ],
      confirmLabel: '確認結帳',
      cancelLabel: '返回購物車',
      variant: 'default',
      onConfirm: async () => {
        checkoutControllerRef.current?.abort();
        const controller = new AbortController();
        checkoutControllerRef.current = controller;

        const latestItems = useCartStore.getState().items;
        const result = await submitCheckout(latestItems, {
          signal: controller.signal,
        });

        clearCart();
        closeCart();
        showToast(
          `結帳成功！訂單編號：${result.orderId}（共 ${result.totalQuantity} 件）`,
          'success',
          4500,
        );
      },
    });
  }, [clearCart, closeCart, openDialog, showToast]);

  const isLoading = status === 'idle' || status === 'loading';

  return (
    <div className="app-container">
      <a href="#main-content" className="skip-link">
        跳至主要內容
      </a>

      <Header
        totalQuantity={totalQuantity}
        isCartOpen={isCartOpen}
        onToggleCart={toggleCart}
      />

      <main id="main-content" className={styles.main}>
        <SearchBar
          query={search.query}
          resultCount={search.resultCount}
          totalCount={search.totalCount}
          isFiltering={search.isFiltering}
          isDebouncing={search.isDebouncing}
          disabled={isLoading || status === 'error'}
          onChange={search.setQuery}
          onClear={search.clearQuery}
        />

        {isLoading && <LoadingState />}

        {status === 'error' && (
          <ErrorState
            message={error ?? '無法載入商品資料，請稍後再試。'}
            onRetry={handleRetry}
          />
        )}

        {status === 'success' && search.filteredProducts.length === 0 && (
          <EmptyState
            query={search.debouncedQuery}
            isFiltering={search.isFiltering}
            onResetSearch={search.clearQuery}
          />
        )}

        {status === 'success' && search.filteredProducts.length > 0 && (
          <ProductGrid
            products={search.filteredProducts}
            onAddToCart={handleAddToCart}
          />
        )}
      </main>

      <CartDrawer
        isOpen={isCartOpen}
        items={items}
        totalItems={totalItems}
        totalQuantity={totalQuantity}
        totalPrice={totalPrice}
        selectedStep={selectedStep}
        isDialogOpen={isDialogOpen}
        isSubmitting={isDialogSubmitting}
        onClose={closeCart}
        onSelectStep={setSelectedStep}
        onUpdateQuantity={handleUpdateQuantity}
        onSetQuantity={handleSetQuantity}
        onRequestRemove={handleRequestRemove}
        onCheckout={handleCheckout}
      />

      <ConfirmDialog
        dialog={activeDialog}
        isSubmitting={isDialogSubmitting}
        error={dialogError}
        onConfirm={confirmDialogAction}
        onCancel={closeDialog}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
