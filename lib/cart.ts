import { DELIVERY_FEE, FREE_DELIVERY_OVER } from "./products";

export interface CartItem {
  key: string;
  name: string;
  detail: string;
  price: number;
  qty: number;
  img?: string;
}

export function addItem(items: CartItem[], item: Omit<CartItem, "qty">, qty = 1): CartItem[] {
  const found = items.find((i) => i.key === item.key);
  if (found) return items.map((i) => (i.key === item.key ? { ...i, qty: i.qty + qty } : i));
  return [...items, { ...item, qty }];
}

export function setQty(items: CartItem[], key: string, qty: number): CartItem[] {
  if (qty <= 0) return items.filter((i) => i.key !== key);
  return items.map((i) => (i.key === key ? { ...i, qty } : i));
}

export function subtotal(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.price * i.qty, 0);
}

export function discountFor(items: CartItem[], code: string): number {
  return code.trim().toUpperCase() === "VELORA10" ? Math.round(subtotal(items) * 0.1) : 0;
}

export function deliveryFor(items: CartItem[], code = ""): number {
  if (items.length === 0) return 0;
  return subtotal(items) - discountFor(items, code) >= FREE_DELIVERY_OVER ? 0 : DELIVERY_FEE;
}

export function totalFor(items: CartItem[], code = ""): number {
  return subtotal(items) - discountFor(items, code) + deliveryFor(items, code);
}
