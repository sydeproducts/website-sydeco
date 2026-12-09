'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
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
  type CartItem,
  type CartLine,
} from '@/lib/cart';

interface CartContextValue {
  items: CartItem[];
  lines: CartLine[];
  count: number;
  total: number;
  /** Kept for compatibility; always true with useSyncExternalStore. */
  ready: boolean;
  add: (item: CartItem) => void;
  remove: (key: string) => void;
  clear: () => void;
  has: (key: string) => boolean;
}

const EMPTY_ITEMS: CartItem[] = [];
const CART_CHANGE_EVENT = 'sydeco-cart-change';

let cachedRaw: string | null | undefined;
let cachedItems: CartItem[] = EMPTY_ITEMS;
let storageWritable = true;

function safeGetItem(key: string): string | null | undefined {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return undefined;
  }
}

function safeSetItem(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function getServerSnapshot(): CartItem[] {
  return EMPTY_ITEMS;
}

function getSnapshot(): CartItem[] {
  if (typeof window === 'undefined') return EMPTY_ITEMS;
  const raw = safeGetItem(CART_STORAGE_KEY);
  if (raw === undefined) return cachedItems;
  if (!storageWritable && cachedRaw !== undefined) return cachedItems;
  if (raw === cachedRaw) return cachedItems;
  cachedRaw = raw;
  cachedItems = raw === null ? EMPTY_ITEMS : parseCart(raw);
  return cachedItems;
}

function subscribe(listener: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== CART_STORAGE_KEY) return;
    listener();
  };
  const onCartChange = () => listener();
  window.addEventListener('storage', onStorage);
  window.addEventListener(CART_CHANGE_EVENT, onCartChange);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(CART_CHANGE_EVENT, onCartChange);
  };
}

function writeCart(next: CartItem[]): void {
  const raw = serializeCart(next);
  cachedRaw = raw;
  cachedItems = next;
  if (typeof window !== 'undefined') {
    if (!safeSetItem(CART_STORAGE_KEY, raw)) {
      storageWritable = false;
    }
    window.dispatchEvent(new CustomEvent(CART_CHANGE_EVENT));
  }
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const add = useCallback((item: CartItem) => {
    writeCart(addCartItem(getSnapshot(), item));
  }, []);

  const remove = useCallback((key: string) => {
    writeCart(removeCartItem(getSnapshot(), key));
  }, []);

  const clear = useCallback(() => {
    writeCart(EMPTY_ITEMS);
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const lines = resolveCartLines(items);
    return {
      items,
      lines,
      count: cartCount(items),
      total: cartTotal(lines),
      ready: true,
      add,
      remove,
      clear,
      has: (key: string) => items.some((item) => cartKey(item) === key),
    };
  }, [items, add, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider');
  return context;
}
