"use client";
import Link from "next/link";
import { Suspense, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { deliveryFor, discountFor, subtotal, totalFor } from "@/lib/cart";
import { fmt } from "@/lib/products";
import { useStore } from "@/lib/store";

function CheckoutInner() {
  const { cart } = useStore();
  const params = useSearchParams();
  const [code, setCode] = useState(params.get("code") || "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const errs: Record<string, string> = {};
    const req = (name: string, label: string) => {
      if (!String(data.get(name) || "").trim()) errs[name] = `${label} is required`;
    };
    req("name", "Full name"); req("phone", "Phone"); req("address", "Address"); req("city", "City");
    const email = String(data.get("email") || "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = "Enter a valid email";
    const phone = String(data.get("phone") || "").replace(/[\s-]/g, "");
    if (phone && !/^(\+92|0)?3\d{9}$/.test(phone)) errs.phone = "Enter a valid Pakistani mobile number";
    setErrors(errs);
    if (Object.keys(errs).length === 0) setDone(true);
  }

  if (done) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-20 text-center">
        <p className="eyebrow text-gold">Demo checkout</p>
        <h1 className="mt-4 font-serif text-5xl">Thank you — in concept.</h1>
        <p className="mt-5 leading-8 text-espresso/70">This is a labelled demo. No order was placed, no payment taken, and no details were sent anywhere. At launch, this step will confirm a real order.</p>
        <Link href="/shop" className="btn-primary mt-8">Continue exploring</Link>
      </section>
    );
  }

  const field = (name: string, label: string, type = "text", autoComplete = "") => (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <input name={name} type={type} autoComplete={autoComplete} className="mt-1.5 w-full border border-espresso/25 bg-white px-4 py-3 outline-none focus:border-gold" aria-invalid={!!errors[name]} />
      {errors[name] && <span className="mt-1 block text-sm text-terracotta">{errors[name]}</span>}
    </label>
  );

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <p className="eyebrow text-gold">Checkout · Demo</p>
      <h1 className="mt-3 font-serif text-5xl">Complete your order</h1>
      <p className="mt-3 text-espresso/70">Demo checkout — no real order or payment is processed.</p>
      {cart.length === 0 ? (
        <div className="mt-12 border border-espresso/15 bg-white p-10 text-center">
          <p className="font-serif text-3xl">Your bag is empty</p>
          <Link href="/shop" className="btn-primary mt-6">Shop fragrances</Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
          <form onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2">
            {field("name", "Full name", "text", "name")}
            {field("email", "Email", "email", "email")}
            {field("phone", "Phone (WhatsApp)", "tel", "tel")}
            {field("city", "City", "text", "address-level2")}
            <div className="sm:col-span-2">{field("address", "Address", "text", "street-address")}</div>
            {field("postal", "Postal code (optional)", "text", "postal-code")}
            <label className="block">
              <span className="text-sm font-medium">Delivery</span>
              <select name="delivery" className="mt-1.5 w-full border border-espresso/25 bg-white px-4 py-3">
                <option>Standard (2–4 days)</option>
                <option>Express (1–2 days)</option>
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-medium">Payment</span>
              <select name="payment" className="mt-1.5 w-full border border-espresso/25 bg-white px-4 py-3">
                <option>Cash on delivery</option>
                <option>Card (demo)</option>
              </select>
            </label>
            <button type="submit" className="btn-primary sm:col-span-2">Place demo order · {fmt(totalFor(cart, code))}</button>
          </form>
          <aside className="h-fit border border-espresso/15 bg-white p-6">
            <h2 className="font-serif text-2xl">Order summary</h2>
            <ul className="mt-4 space-y-3 text-sm">
              {cart.map((i) => (
                <li key={i.key} className="flex justify-between gap-3">
                  <span>{i.name} <span className="text-espresso/55">· {i.detail} × {i.qty}</span></span>
                  <span>{fmt(i.price * i.qty)}</span>
                </li>
              ))}
            </ul>
            <label className="mt-5 block text-sm">
              Discount code <span className="text-espresso/55">(try VELORA10)</span>
              <input value={code} onChange={(e) => setCode(e.target.value)} className="mt-1.5 w-full border border-espresso/25 px-4 py-2.5 outline-none focus:border-gold" />
            </label>
            <dl className="mt-5 space-y-2 border-t border-espresso/10 pt-4 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{fmt(subtotal(cart))}</dd></div>
              {discountFor(cart, code) > 0 && <div className="flex justify-between text-terracotta"><dt>Discount</dt><dd>−{fmt(discountFor(cart, code))}</dd></div>}
              <div className="flex justify-between"><dt>Delivery</dt><dd>{deliveryFor(cart, code) === 0 ? "Complimentary" : fmt(deliveryFor(cart, code))}</dd></div>
              <div className="flex justify-between border-t border-espresso/10 pt-3 text-base font-semibold"><dt>Total</dt><dd>{fmt(totalFor(cart, code))}</dd></div>
            </dl>
          </aside>
        </div>
      )}
    </section>
  );
}

export default function CheckoutPage() {
  return (<Suspense><CheckoutInner /></Suspense>);
}
