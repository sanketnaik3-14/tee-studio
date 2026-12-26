"use client";

import * as React from "react";
import {
  FREE_SHIPPING_THRESHOLD_CENTS,
  STANDARD_SHIPPING_CENTS,
  type ShirtColorFamily,
  type SizeCode,
} from "@/lib/catalog-types";

export interface CartItem {
  key: string;
  productId: string;
  slug: string;
  title: string;
  priceCents: number;
  color: ShirtColorFamily;
  colorLabel: string;
  size: SizeCode;
  image: string;
  imageAlt: string;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  itemCount: number;
  subtotalCents: number;
  shippingCents: number;
  remainingForFreeShippingCents: number;
  freeShippingProgressPct: number;
  openCart: () => void;
  closeCart: () => void;
  setCartOpen: (open: boolean) => void;
  addItem: (item: Omit<CartItem, "key" | "quantity">, quantity?: number) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
}

const CART_STORAGE_KEY = "field-press-cart-v1";
const EMPTY_CART: CartItem[] = [];

const cartListeners = new Set<() => void>();
let cachedRawStorage: string | null | undefined = undefined;
let cachedParsedCart: CartItem[] = EMPTY_CART;

function notifyCartListeners() {
  cartListeners.forEach((listener) => listener());
}

function readCartSnapshot(): CartItem[] {
  if (typeof window === "undefined") {
    return EMPTY_CART;
  }
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (raw === cachedRawStorage) {
      return cachedParsedCart;
    }
    cachedRawStorage = raw;
    if (!raw) {
      cachedParsedCart = EMPTY_CART;
      return cachedParsedCart;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      cachedParsedCart = parsed as CartItem[];
      return cachedParsedCart;
    }
  } catch {
    // Ignore corrupted storage and fall back to empty bag
  }
  cachedParsedCart = EMPTY_CART;
  return cachedParsedCart;
}

function writeCartSnapshot(nextItems: CartItem[]) {
  cachedParsedCart = nextItems;
  if (typeof window !== "undefined") {
    try {
      const serialized = JSON.stringify(nextItems);
      cachedRawStorage = serialized;
      window.localStorage.setItem(CART_STORAGE_KEY, serialized);
    } catch {
      // Storage quota or private browsing mode — keep in-memory cache
    }
  }
  notifyCartListeners();
}

function subscribeCart(listener: () => void): () => void {
  cartListeners.add(listener);
  if (typeof window === "undefined") {
    return () => {
      cartListeners.delete(listener);
    };
  }
  const onStorage = (event: StorageEvent) => {
    if (event.key === CART_STORAGE_KEY || event.key === null) {
      cachedRawStorage = undefined;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    cartListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getServerCartSnapshot(): CartItem[] {
  return EMPTY_CART;
}

const CartContext = React.createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = React.useSyncExternalStore(
    subscribeCart,
    readCartSnapshot,
    getServerCartSnapshot
  );
  const [isOpen, setIsOpen] = React.useState(false);

  const itemCount = React.useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotalCents = React.useMemo(
    () => items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0),
    [items]
  );

  const shippingCents =
    subtotalCents === 0 || subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS
      ? 0
      : STANDARD_SHIPPING_CENTS;

  const remainingForFreeShippingCents = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_CENTS - subtotalCents
  );

  const freeShippingProgressPct = Math.min(
    100,
    Math.round((subtotalCents / FREE_SHIPPING_THRESHOLD_CENTS) * 100)
  );

  const openCart = React.useCallback(() => setIsOpen(true), []);
  const closeCart = React.useCallback(() => setIsOpen(false), []);

  const addItem = React.useCallback(
    (incoming: Omit<CartItem, "key" | "quantity">, quantity = 1) => {
      const current = readCartSnapshot();
      const key = `${incoming.productId}::${incoming.color}::${incoming.size}`;
      const existing = current.find((i) => i.key === key);
      const next = existing
        ? current.map((i) =>
            i.key === key ? { ...i, quantity: i.quantity + quantity } : i
          )
        : [...current, { ...incoming, key, quantity }];
      writeCartSnapshot(next);
      setIsOpen(true);
    },
    []
  );

  const updateQuantity = React.useCallback((key: string, quantity: number) => {
    const current = readCartSnapshot();
    const next =
      quantity <= 0
        ? current.filter((i) => i.key !== key)
        : current.map((i) => (i.key === key ? { ...i, quantity } : i));
    writeCartSnapshot(next);
  }, []);

  const removeItem = React.useCallback((key: string) => {
    const current = readCartSnapshot();
    writeCartSnapshot(current.filter((i) => i.key !== key));
  }, []);

  const value = React.useMemo<CartContextValue>(
    () => ({
      items,
      isOpen,
      itemCount,
      subtotalCents,
      shippingCents,
      remainingForFreeShippingCents,
      freeShippingProgressPct,
      openCart,
      closeCart,
      setCartOpen: setIsOpen,
      addItem,
      updateQuantity,
      removeItem,
    }),
    [
      items,
      isOpen,
      itemCount,
      subtotalCents,
      shippingCents,
      remainingForFreeShippingCents,
      freeShippingProgressPct,
      openCart,
      closeCart,
      addItem,
      updateQuantity,
      removeItem,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = React.useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
