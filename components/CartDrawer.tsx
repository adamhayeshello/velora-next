"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FREE_DELIVERY_OVER, fmt } from "@/lib/products";
import { deliveryFor, discountFor, subtotal, totalFor } from "@/lib/cart";
import { useStore } from "@/lib/store";

export default function CartDrawer() {
  const { cart, cartOpen, setCartOpen, updateQty, cartCount } = useStore();
  const [codeInput, setCodeInput] = useState("");
  const [appliedCode, setAppliedCode] = useState("");
  const [codeMessage, setCodeMessage] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCartOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [cartOpen, setCartOpen]);

  const sub = subtotal(cart);
  const discount = discountFor(cart, appliedCode);
  const delivery = deliveryFor(cart, appliedCode);
  const total = totalFor(cart, appliedCode);
  const afterDiscount = sub - discount;
  const remaining = Math.max(0, FREE_DELIVERY_OVER - afterDiscount);
  const progress = Math.min(100, (afterDiscount / FREE_DELIVERY_OVER) * 100);

  const applyCode = () => {
    const code = codeInput.trim().toUpperCase();
    if (!code) return;
    if (code === "VELORA10") {
      setAppliedCode(code);
      setCodeMessage({
        kind: "success",
        text: "VELORA10 applied — 10% off your order.",
      });
    } else {
      setAppliedCode("");
      setCodeMessage({
        kind: "error",
        text: "That code is not recognised. Try VELORA10.",
      });
    }
  };

  const removeCode = () => {
    setAppliedCode("");
    setCodeInput("");
    setCodeMessage(null);
  };

  return (
    <div
      className={`fixed inset-0 z-[80] ${cartOpen ? "" : "pointer-events-none"}`}
      aria-hidden={!cartOpen}
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close bag"
        tabIndex={cartOpen ? 0 : -1}
        onClick={() => setCartOpen(false)}
        className={`absolute inset-0 h-full w-full bg-espresso/55 backdrop-blur-[2px] transition-opacity duration-300 ${
          cartOpen ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping bag"
        inert={!cartOpen}
        className={`absolute right-0 top-0 flex h-full w-full max-w-[430px] flex-col bg-cream shadow-[-20px_0_60px_rgba(43,26,16,0.25)] transition-transform duration-300 ease-out ${
          cartOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-sand/50 px-5 py-4 sm:px-6">
          <h2 className="font-serif text-[22px] leading-none text-espresso">
            Your Bag
            {cartCount > 0 && (
              <span className="ml-2 align-middle text-[13px] font-sans font-medium text-cocoa/60">
                {cartCount} {cartCount === 1 ? "item" : "items"}
              </span>
            )}
          </h2>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close bag"
            className="flex h-9 w-9 items-center justify-center rounded-full text-espresso transition hover:bg-gold/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" className="text-sand" aria-hidden="true">
              <path d="M5 8h14l-1.2 12.2a1.8 1.8 0 0 1-1.8 1.8H8a1.8 1.8 0 0 1-1.8-1.8L5 8Z" />
              <path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10" />
            </svg>
            <p className="mt-5 font-serif text-[24px] text-espresso">
              Your bag is empty
            </p>
            <p className="mt-2 max-w-[260px] text-[14px] leading-relaxed text-cocoa/70">
              Every order arrives with two samples and cash-on-delivery
              anywhere in Pakistan.
            </p>
            <Link
              href="/shop"
              onClick={() => setCartOpen(false)}
              className="mt-6 rounded-full bg-espresso px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory transition hover:bg-terracotta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              Discover fragrances
            </Link>
          </div>
        ) : (
          <>
            {/* Free delivery progress */}
            <div className="border-b border-sand/50 bg-ivory px-5 py-4 sm:px-6">
              <p className="text-[13px] leading-snug text-cocoa">
                {remaining > 0 ? (
                  <>
                    You are{" "}
                    <span className="font-semibold text-espresso">
                      {fmt(remaining)}
                    </span>{" "}
                    away from complimentary delivery.
                  </>
                ) : (
                  <span className="font-medium text-espresso">
                    Complimentary delivery unlocked — nicely done.
                  </span>
                )}
              </p>
              <div
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={FREE_DELIVERY_OVER}
                aria-valuenow={Math.min(afterDiscount, FREE_DELIVERY_OVER)}
                aria-label="Progress towards complimentary delivery"
                className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-sand/50"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brass to-terracotta transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Items */}
            <ul className="flex-1 divide-y divide-sand/40 overflow-y-auto px-5 sm:px-6">
              {cart.map((item) => (
                <li key={item.key} className="flex gap-4 py-5">
                  <div className="relative h-24 w-[76px] shrink-0 overflow-hidden rounded-lg bg-champagne/60">
                    {item.img ? (
                      <Image
                        src={item.img}
                        alt={item.name}
                        fill
                        sizes="76px"
                        className="object-cover"
                      />
                    ) : (
                      <span className="flex h-full items-center justify-center font-serif text-xl text-gold">
                        V
                      </span>
                    )}
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-serif text-[17px] leading-tight text-espresso">
                          {item.name}
                        </p>
                        <p className="mt-0.5 text-[12.5px] leading-snug text-cocoa/70">
                          {item.detail}
                        </p>
                      </div>
                      <p className="shrink-0 text-[14px] font-semibold text-espresso">
                        {fmt(item.price * item.qty)}
                      </p>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center rounded-full border border-sand">
                        <button
                          type="button"
                          onClick={() => updateQty(item.key, item.qty - 1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-l-full text-espresso transition hover:bg-gold/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                        >
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                            <path d="M5 12h14" />
                          </svg>
                        </button>
                        <span
                          aria-label={`Quantity ${item.qty}`}
                          className="w-7 text-center text-[13.5px] font-medium text-espresso"
                        >
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.key, item.qty + 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-r-full text-espresso transition hover:bg-gold/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                        >
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                            <path d="M12 5v14M5 12h14" />
                          </svg>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => updateQty(item.key, 0)}
                        aria-label={`Remove ${item.name} from bag`}
                        className="text-[12px] font-medium text-cocoa/60 underline-offset-4 transition hover:text-terracotta hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            {/* Discount + totals */}
            <div className="border-t border-sand/50 bg-ivory/70 px-5 py-5 sm:px-6">
              {appliedCode ? (
                <div className="flex items-center justify-between rounded-lg border border-gold/50 bg-champagne/40 px-4 py-3">
                  <p className="text-[13px] font-medium text-espresso">
                    <span className="font-semibold tracking-wide">
                      {appliedCode}
                    </span>{" "}
                    — 10% off applied
                  </p>
                  <button
                    type="button"
                    onClick={removeCode}
                    className="text-[12px] font-medium text-terracotta underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    applyCode();
                  }}
                  className="flex gap-2"
                >
                  <label htmlFor="cart-discount" className="sr-only">
                    Discount code
                  </label>
                  <input
                    id="cart-discount"
                    type="text"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value)}
                    placeholder="Discount code (try VELORA10)"
                    autoCapitalize="characters"
                    className="min-w-0 flex-1 rounded-full border border-sand bg-cream px-4 py-2.5 text-[13.5px] uppercase tracking-wide text-espresso placeholder:normal-case placeholder:tracking-normal placeholder:text-cocoa/50 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/40"
                  />
                  <button
                    type="submit"
                    className="shrink-0 rounded-full border border-espresso px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-espresso transition hover:bg-espresso hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    Apply
                  </button>
                </form>
              )}
              {codeMessage && (
                <p
                  role="status"
                  className={`mt-2 text-[12.5px] ${
                    codeMessage.kind === "success"
                      ? "text-[#4d6b2f]"
                      : "text-terracotta"
                  }`}
                >
                  {codeMessage.text}
                </p>
              )}

              <dl className="mt-4 space-y-2 text-[14px] text-cocoa">
                <div className="flex justify-between">
                  <dt>Subtotal</dt>
                  <dd className="font-medium text-espresso">{fmt(sub)}</dd>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between">
                    <dt>Discount (VELORA10)</dt>
                    <dd className="font-medium text-[#4d6b2f]">
                      −{fmt(discount)}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt>Delivery</dt>
                  <dd className="font-medium text-espresso">
                    {delivery === 0 ? (
                      <span className="text-[#4d6b2f]">Complimentary</span>
                    ) : (
                      fmt(delivery)
                    )}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-sand/60 pt-3 text-[16px]">
                  <dt className="font-semibold text-espresso">Total</dt>
                  <dd className="font-semibold text-espresso">{fmt(total)}</dd>
                </div>
              </dl>

              <Link
                href={
                  appliedCode
                    ? `/checkout?code=${encodeURIComponent(appliedCode)}`
                    : "/checkout"
                }
                onClick={() => setCartOpen(false)}
                className="mt-4 block rounded-full bg-espresso px-6 py-4 text-center text-[12px] font-semibold uppercase tracking-[0.18em] text-ivory transition hover:bg-terracotta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                Proceed to Checkout
              </Link>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="mt-2.5 w-full rounded-full px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-cocoa transition hover:text-terracotta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                Continue shopping
              </button>
              <p className="mt-2 text-center text-[11.5px] leading-relaxed text-cocoa/60">
                Cash on delivery available · Two samples included
                <br />
                Demo pricing — this concept store does not process real orders.
              </p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
