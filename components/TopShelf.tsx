"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { PRODUCTS, fmt } from "../lib/products";
import { useStore } from "../lib/store";

const ROTATE_MS = 4000;

export default function TopShelf() {
  const { add } = useStore();
  const bestsellers = useMemo(
    () => [...PRODUCTS].sort((a, b) => b.reviews - a.reviews).slice(0, 5),
    [],
  );
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useRef(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotion.current = query.matches;
    const onChange = (e: MediaQueryListEvent) => {
      reducedMotion.current = e.matches;
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      if (reducedMotion.current || document.hidden) return;
      setActive((i) => (i + 1) % bestsellers.length);
    }, ROTATE_MS);
    return () => clearInterval(timer);
  }, [paused, bestsellers.length]);

  const product = bestsellers[active];

  return (
    <section
      id="top-shelf"
      aria-labelledby="top-shelf-heading"
      className="bg-espresso text-cream"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brass">
          The Top Shelf
        </p>
        <h2
          id="top-shelf-heading"
          className="mt-3 font-serif text-4xl leading-tight sm:text-5xl"
        >
          Our five most-loved scents
        </h2>
        <p className="mt-4 max-w-2xl leading-relaxed text-champagne/85">
          Ranked by the wearers who keep coming back for another bottle. Hover
          or tap a name to bring it down from the shelf.
        </p>

        <div className="mt-12 grid items-center gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
          {/* Ranked list */}
          <ol className="order-2 divide-y divide-cream/15 border-y border-cream/15 lg:order-1">
            {bestsellers.map((p, i) => {
              const isActive = i === active;
              return (
                <li key={p.slug}>
                  <button
                    type="button"
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onClick={() => setActive(i)}
                    aria-pressed={isActive}
                    aria-label={`Rank ${i + 1}: ${p.name}`}
                    className={`flex w-full items-center gap-4 px-2 py-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass sm:gap-6 sm:py-5 ${
                      isActive ? "bg-cream/5" : "hover:bg-cream/5"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`font-serif text-2xl tabular-nums sm:text-3xl ${
                        isActive ? "text-brass" : "text-champagne/50"
                      }`}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block truncate font-serif text-xl leading-snug sm:text-2xl ${
                          isActive ? "text-cream" : "text-champagne/75"
                        }`}
                      >
                        {p.name}
                      </span>
                      <span className="mt-0.5 block truncate text-sm text-champagne/60">
                        {p.family} · {p.notes}
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className={`shrink-0 text-lg transition ${
                        isActive
                          ? "translate-x-0 text-brass opacity-100"
                          : "-translate-x-1 opacity-0"
                      }`}
                    >
                      →
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          {/* Large card */}
          <article
            key={product.slug}
            aria-live="polite"
            className="order-1 overflow-hidden rounded-[2rem] bg-cream text-espresso shadow-2xl lg:order-2"
          >
            <div className="relative aspect-[4/3] bg-champagne sm:aspect-[16/10]">
              <Image
                src={product.img}
                alt={`${product.name} eau de parfum by VÉLORA`}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
              <span className="absolute left-5 top-5 rounded-full bg-espresso/85 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-champagne">
                No. {String(active + 1).padStart(2, "0")} Bestseller
              </span>
              {product.badge ? (
                <span className="absolute right-5 top-5 rounded-full bg-terracotta px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-cream">
                  {product.badge}
                </span>
              ) : null}
            </div>
            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-serif text-3xl leading-tight">
                    {product.name}
                  </h3>
                  <p className="mt-1 text-sm tracking-wide text-cocoa/70">
                    {product.notes}
                  </p>
                </div>
                <p className="shrink-0 text-right">
                  <span className="block font-serif text-2xl tabular-nums">
                    {fmt(product.prices[50])}
                  </span>
                  <span className="block text-xs uppercase tracking-[0.18em] text-cocoa/60">
                    50 ml
                  </span>
                </p>
              </div>
              <p className="mt-4 leading-relaxed text-cocoa/85">
                {product.desc}
              </p>
              <p className="mt-4 text-sm text-cocoa/70">
                <span aria-hidden="true" className="text-gold">
                  ★
                </span>{" "}
                {product.rating.toFixed(1)} · {product.reviews} reviews ·{" "}
                {product.longevity}
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() =>
                    add({
                      key: `${product.slug}-50`,
                      name: product.name,
                      detail: `50 ml · ${product.concentration}`,
                      price: product.prices[50],
                      img: product.img,
                    })
                  }
                  className="rounded-full bg-terracotta px-7 py-3.5 text-sm font-semibold uppercase tracking-[0.18em] text-cream transition hover:bg-espresso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
                >
                  Add to Bag
                </button>
                <Link
                  href={`/product/${product.slug}`}
                  className="rounded-full border border-espresso/30 px-7 py-3.5 text-center text-sm font-semibold uppercase tracking-[0.18em] text-espresso transition hover:border-espresso hover:bg-espresso hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
                >
                  View Scent
                </Link>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
