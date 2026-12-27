"use client";

import { useMemo, useState } from "react";
import Bottle from "./Bottle";
import {
  ENGRAVING_PRICE,
  PRODUCTS,
  fmt,
  type Size,
} from "../lib/products";
import { useStore } from "../lib/store";

const SIZES: Size[] = [30, 50, 100];
const MAX_ENGRAVING = 12;

export default function Atelier() {
  const { add } = useStore();
  const [slug, setSlug] = useState(PRODUCTS[0].slug);
  const [size, setSize] = useState<Size>(50);
  const [engraving, setEngraving] = useState("");

  const product = useMemo(
    () => PRODUCTS.find((p) => p.slug === slug) ?? PRODUCTS[0],
    [slug],
  );
  const trimmed = engraving.trim();
  const engravingFee = trimmed ? ENGRAVING_PRICE : 0;
  const total = product.prices[size] + engravingFee;

  const addToBag = () => {
    add({
      key: trimmed
        ? `${product.slug}-${size}-engraved-${trimmed.toLowerCase()}`
        : `${product.slug}-${size}`,
      name: product.name,
      detail: trimmed
        ? `${size} ml · Engraved “${trimmed}”`
        : `${size} ml · ${product.concentration}`,
      price: total,
      img: product.img,
    });
  };

  return (
    <section
      id="atelier"
      aria-labelledby="atelier-heading"
      className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24"
    >
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">
          The Atelier
        </p>
        <h2
          id="atelier-heading"
          className="mt-3 font-serif text-4xl leading-tight text-espresso sm:text-5xl"
        >
          Engrave it, make it theirs
        </h2>
        <p className="mt-4 leading-relaxed text-cocoa/80">
          Choose a scent, pick a size and add a name, a date or a few quiet
          words to the label. Engraving is finished by hand in our atelier
          for {fmt(ENGRAVING_PRICE)}.
        </p>
      </div>

      <div className="mt-10 grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
        {/* Live bottle preview */}
        <div className="relative overflow-hidden rounded-t-[999px] rounded-b-[2rem] bg-gradient-to-b from-champagne via-ivory to-sand/60 px-6 pb-10 pt-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-10 h-64 rounded-full bg-cream/60 blur-3xl"
          />
          <div className="relative mx-auto flex max-w-xs flex-col items-center">
            <Bottle
              realistic={product.slug === "amber-hours" && !trimmed}
              size={product.slug === "amber-hours" && !trimmed ? 290 : 180}
              color={product.color}
              name={product.name}
              engraving={trimmed || undefined}
            />
            <p className="mt-6 text-center font-serif text-2xl text-espresso">
              {product.name}
            </p>
            <p className="mt-1 text-center text-sm tracking-wide text-cocoa/70">
              {product.notes}
            </p>
            <p className="mt-3 rounded-full border border-gold/50 bg-cream/80 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-cocoa">
              {size} ml · {product.concentration}
            </p>
          </div>
        </div>

        {/* Customiser */}
        <div>
          <fieldset>
            <legend className="text-xs font-semibold uppercase tracking-[0.25em] text-cocoa">
              1 · Choose your scent
            </legend>
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {PRODUCTS.map((p) => {
                const selected = p.slug === slug;
                return (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => setSlug(p.slug)}
                    aria-pressed={selected}
                    className={`flex flex-col items-start gap-2 rounded-2xl border px-3.5 py-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                      selected
                        ? "border-espresso bg-espresso text-cream"
                        : "border-sand bg-cream text-espresso hover:border-gold"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 rounded-full border border-black/10"
                      style={{ backgroundColor: p.color }}
                    />
                    <span className="font-serif text-base leading-snug">
                      {p.name}
                    </span>
                    <span
                      className={`text-[11px] uppercase tracking-[0.18em] ${
                        selected ? "text-champagne" : "text-cocoa/60"
                      }`}
                    >
                      {p.family}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="mt-8">
            <legend className="text-xs font-semibold uppercase tracking-[0.25em] text-cocoa">
              2 · Choose a size
            </legend>
            <div className="mt-4 grid grid-cols-3 gap-2.5">
              {SIZES.map((s) => {
                const selected = s === size;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSize(s)}
                    aria-pressed={selected}
                    className={`rounded-2xl border px-3 py-3.5 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                      selected
                        ? "border-espresso bg-espresso text-cream"
                        : "border-sand bg-cream text-espresso hover:border-gold"
                    }`}
                  >
                    <span className="block font-serif text-lg">{s} ml</span>
                    <span
                      className={`mt-0.5 block text-sm ${
                        selected ? "text-champagne" : "text-cocoa/70"
                      }`}
                    >
                      {fmt(product.prices[s])}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="mt-8">
            <div className="flex items-baseline justify-between gap-4">
              <label
                htmlFor="engraving-text"
                className="text-xs font-semibold uppercase tracking-[0.25em] text-cocoa"
              >
                3 · Your engraving
                <span className="ml-2 normal-case tracking-normal text-terracotta">
                  + {fmt(ENGRAVING_PRICE)}
                </span>
              </label>
              <span
                aria-live="polite"
                className="shrink-0 text-xs tabular-nums text-cocoa/60"
              >
                {engraving.length}/{MAX_ENGRAVING}
              </span>
            </div>
            <input
              id="engraving-text"
              type="text"
              value={engraving}
              maxLength={MAX_ENGRAVING}
              onChange={(e) =>
                setEngraving(e.target.value.slice(0, MAX_ENGRAVING))
              }
              placeholder="e.g. For Ammi, 2026"
              autoComplete="off"
              className="mt-4 w-full rounded-2xl border border-sand bg-cream px-5 py-4 font-serif text-lg text-espresso placeholder:text-cocoa/40 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/40"
            />
            <p className="mt-2 text-sm text-cocoa/70">
              Up to {MAX_ENGRAVING} characters, engraved exactly as typed —
              please check spelling before ordering.
            </p>
          </div>

          <dl className="mt-8 space-y-2 border-t border-sand pt-5 text-sm text-cocoa">
            <div className="flex justify-between gap-4">
              <dt>
                {product.name} · {size} ml
              </dt>
              <dd className="tabular-nums">{fmt(product.prices[size])}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt>Hand engraving</dt>
              <dd className="tabular-nums">
                {trimmed ? fmt(ENGRAVING_PRICE) : "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-4 pt-2 font-serif text-xl text-espresso">
              <dt>Total</dt>
              <dd className="tabular-nums">{fmt(total)}</dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={addToBag}
            className="mt-6 w-full rounded-full bg-terracotta px-8 py-4 text-sm font-semibold uppercase tracking-[0.2em] text-cream transition hover:bg-espresso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory sm:w-auto"
          >
            Add to Bag — {fmt(total)}
          </button>
          <p className="mt-4 text-sm leading-relaxed text-cocoa/70">
            Please note: engraved bottles are made to order and cannot be
            returned or exchanged, unless they arrive damaged or faulty.
          </p>
        </div>
      </div>
    </section>
  );
}
