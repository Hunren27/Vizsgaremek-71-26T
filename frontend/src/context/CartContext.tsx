import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { cartService, productService } from '../api';
import type { Cart, CartItem, OrderFormData, Receipt } from '../api/CartService';
import { HttpError } from '../api/http/HttpError';
import { ErrorAlert } from '../components/common/ErrorAlert';
import { useAuth } from './AuthContext';

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  busy: boolean;
  error: unknown;
  totalItems: number;
  totalPrice: number;
  shippingCost: number;
  grandTotal: number;
  openCart: () => void;
  closeCart: () => void;
  addItem: (product: CartItem['product'], quantity?: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  removeItem: (productId: number) => void;
  checkout: (input: OrderFormData) => Promise<Receipt | undefined>;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = 'webshop_cart_v1';
let guestFallback: CartItem[] | undefined;
const empty: Cart = { items: [], subtotal: 0, shipping: 0, total: 0, version: '' };

function guestItems(): CartItem[] {
  if (guestFallback) return guestFallback;
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(stored) ? stored.filter((item) =>
      Number.isInteger(item?.product?.id) && Number.isInteger(item.quantity) && item.quantity > 0) : [];
  } catch {
    return [];
  }
}

function saveGuest(items: CartItem[]) {
  try {
    if (items.length) localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    else localStorage.removeItem(STORAGE_KEY);
    guestFallback = undefined;
  } catch {
    guestFallback = items;
  }
}

function withItem(items: CartItem[], product: CartItem['product'], quantity: number) {
  const existing = items.find((item) => item.product.id === product.id);
  const next = Math.min(product.stock, (existing?.quantity ?? 0) + quantity);
  if (!existing) return [...items, { product, quantity: next }];
  return items.map((item) => item === existing ? { product, quantity: Math.max(next, item.quantity) } : item);
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return <p role="status">Betöltés…</p>;
  return <SessionCart key={user?.id ?? 'guest'} signedIn={!!user}>{children}</SessionCart>;
}

function SessionCart({ signedIn, children }: { signedIn: boolean; children: ReactNode }) {
  const [cart, setCart] = useState<Cart>(empty);
  const [busy, setBusy] = useState(true);
  const [isOpen, setOpen] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [attempt, setAttempt] = useState(0);
  const { items } = cart;

  useEffect(() => {
    let active = true;
    async function initialize() {
      const guest = guestItems();
      let current = signedIn ? await cartService.get() : empty;
      if (guest.length) {
        const catalogue = await productService.getAll();
        if (!active) return;
        let merged = current.items;
        let adjusted = false;
        for (const item of guest) {
          const product = catalogue.find((p) => p.id === item.product.id);
          const existing = merged.find((line) => line.product.id === item.product.id);
          if (!product || product.stock < (existing?.quantity ?? 0) + item.quantity) adjusted = true;
          if (product?.stock) merged = withItem(merged, product, item.quantity);
        }
        current = signedIn
          ? await cartService.save(current.version, merged)
          : { ...empty, items: merged };
        saveGuest(signedIn ? [] : merged);
        if (active && adjusted) {
          setError(new HttpError(409, 'STOCK_UNAVAILABLE', 'Stock changed'));
          setOpen(true);
        }
      }
      if (active) setCart(current);
    }
    setLoadError(null);
    setBusy(true);
    initialize().catch((err) => { if (active) setLoadError(err); })
      .finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, [signedIn, attempt]);

  async function run<T>(operation: () => Promise<T>) {
    if (busy || loadError) return;
    setBusy(true);
    setError(null);
    try {
      return await operation();
    } catch (err) {
      setError(err);
      if (err instanceof HttpError && err.status === 409) {
        try {
          setCart(await cartService.get());
        } catch (refreshError) {
          setLoadError(refreshError);
        }
      }
    } finally {
      setBusy(false);
    }
  }

  function save(next: CartItem[]) {
    void run(async () => {
      if (signedIn) setCart(await cartService.save(cart.version, next));
      else {
        saveGuest(next);
        setCart({ ...empty, items: next });
      }
    });
  }

  function addItem(product: CartItem['product'], quantity = 1) {
    if (!Number.isInteger(quantity) || quantity <= 0 || !product.stock) return;
    setOpen(true);
    save(withItem(items, product, quantity));
  }

  function updateQuantity(productId: number, quantity: number) {
    if (quantity <= 0) return save(items.filter((line) => line.product.id !== productId));
    save(items.map((line) => line.product.id === productId
      ? { ...line, quantity: Math.min(quantity, line.product.stock) } : line).filter((line) => line.quantity > 0));
  }

  function checkout(input: OrderFormData) {
    return run(async () => {
      const { cart: next, ...receipt } = await cartService.checkout(cart.version, input);
      setCart(next);
      return receipt;
    });
  }

  return (
    <CartContext.Provider value={{
      items, isOpen, busy: busy || !!loadError, error: loadError ?? error,
      totalItems: items.reduce((sum, item) => sum + item.quantity, 0),
      totalPrice: signedIn ? cart.subtotal : items.reduce((sum, item) =>
        sum + Math.round(item.product.price * 100) * item.quantity, 0) / 100,
      shippingCost: cart.shipping, grandTotal: cart.total,
      openCart: () => setOpen(true), closeCart: () => setOpen(false),
      addItem, updateQuantity, removeItem: (id) => updateQuantity(id, 0), checkout,
    }}>
      {loadError !== null && <ErrorAlert error={loadError} onRetry={() => setAttempt(attempt + 1)} />}
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart requires a CartProvider');
  return ctx;
}
