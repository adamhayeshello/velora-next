"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { addItem, setQty, type CartItem } from "./cart";

interface Store {
  cart: CartItem[];
  wishlist: string[];
  cartOpen: boolean;
  searchOpen: boolean;
  toast: string;
  add: (item: Omit<CartItem, "qty">, qty?: number) => void;
  updateQty: (key: string, qty: number) => void;
  toggleWish: (slug: string) => void;
  setCartOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  showToast: (msg: string) => void;
  cartCount: number;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const c = localStorage.getItem("velora-cart");
      const w = localStorage.getItem("velora-wishlist");
      if (c) setCart(JSON.parse(c));
      if (w) setWishlist(JSON.parse(w));
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("velora-cart", JSON.stringify(cart));
      localStorage.setItem("velora-wishlist", JSON.stringify(wishlist));
    } catch { /* ignore */ }
  }, [cart, wishlist]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 3200);
  }, []);

  const add = useCallback((item: Omit<CartItem, "qty">, qty = 1) => {
    setCart((items) => addItem(items, item, qty));
    showToast(`${item.name} added to your bag`);
  }, [showToast]);

  const updateQty = useCallback((key: string, qty: number) => {
    setCart((items) => setQty(items, key, qty));
  }, []);

  const toggleWish = useCallback((slug: string) => {
    setWishlist((w) => {
      const has = w.includes(slug);
      showToast(has ? "Removed from wishlist" : "Saved to wishlist");
      return has ? w.filter((s) => s !== slug) : [...w, slug];
    });
  }, [showToast]);

  const value = useMemo<Store>(() => ({
    cart, wishlist, cartOpen, searchOpen, toast, add, updateQty, toggleWish,
    setCartOpen, setSearchOpen, showToast,
    cartCount: cart.reduce((n, i) => n + i.qty, 0),
  }), [cart, wishlist, cartOpen, searchOpen, toast, add, updateQty, toggleWish, showToast]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
