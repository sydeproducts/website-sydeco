'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  CART_STORAGE_KEY,
  addCartItem,
  cartCount,
  cartKey,
  cartTotal,
  parseCart,
  removeCartItem,
  resolveCartLines,
  serializeCart,
  setCartQuantity,
  type CartItem,
  type CartLine,
} from '@/lib/cart';

interface CartContextValue {
  items: CartItem[];
  lines: CartLine[];
  count: number;
  total: number;
  /** False until localStorage has been read, so the UI never flashes an empty cart. */
  ready: boolean;
  add: (item: CartItem) => void;
  remove: (key: string) => void;
  setQuantity: (key: string, quantity: number) => void;
  clear: () => void;
  has: (key: string) => boolean;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setItems(parseCart(window.localStorage.getItem(CART_STORAGE_KEY)));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(CART_STORAGE_KEY, serializeCart(items));
  }, [items, ready]);

  // Keep tabs in sync: a second tab adding an item must not be overwritten.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== CART_STORAGE_KEY) return;
      setItems(parseCart(event.newValue));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const add = useCallback((item: CartItem) => setItems((current) => addCartItem(current, item)), []);
  const remove = useCallback((key: string) => setItems((current) => removeCartItem(current, key)), []);
  const setQuantity = useCallback(
    (key: string, quantity: number) => setItems((current) => setCartQuantity(current, key, quantity)),
    []
  );
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(() => {
    const lines = resolveCartLines(items);
    return {
      items,
      lines,
      count: cartCount(items),
      total: cartTotal(lines),
      ready,
      add,
      remove,
      setQuantity,
      clear,
      has: (key: string) => items.some((item) => cartKey(item) === key),
    };
  }, [items, ready, add, remove, setQuantity, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider');
  return context;
}
