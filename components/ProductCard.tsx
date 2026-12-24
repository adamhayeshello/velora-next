"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { fmt, type Product, type Size } from "@/lib/products";
import { useStore } from "@/lib/store";

const SIZES: Size[] = [30, 50, 100];

export function Stars({
  rating,
  size = 13,
}: {
  rating: number;
  size?: number;
}) {
  return (
    <span
      role="img"
      aria-label={`Rated ${rating.toFixed(1)} out of 5`}
      className="inline-flex items-center gap-[2px]"
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          width={size}
          height={size}
          viewBox="0 0 24 24"
          aria-hidden="true"
          className={
            star <= Math.round(rating)
              ? "fill-gold text-gold"
              : "fill-sand/50 text-sand/50"
          }
        >
          <path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9L12 2.6Z" />
        </svg>
      ))}
    </span>
  );
}

export default function ProductCard({
  product,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) {
  const { add, wishlist, toggleWish } = useStore();
  const [size, setSize] = useState<Size>(50);
  const wished = wishlist.includes(product.slug);
  const compareAt =
    size === 50 && product.compareAt ? product.compareAt : undefined;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-sand/50 bg-cream transition duration-300 hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-[0_18px_40px_rgba(43,26,16,0.12)]">
      <div
        className="relative"
        style={{ backgroundColor: `${product.color}1f` }}
      >
        <Link
          href={`/product/${product.slug}`}
          aria-label={`View ${product.name}`}
          className="relative block aspect-[4/5] overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold"
        >
          <Image
            src={product.img}
            alt={`${product.name} — ${product.family} fragrance by VÉLORA`}
            fill
            priority={priority}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 300px"
            className="object-cover transition duration-700 group-hover:scale-[1.05]"
          />
        </Link>

        {product.badge ? (
          <span className="absolute left-3 top-3 rounded-full bg-espresso/90 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-champagne sm:text-[10px]">
            {product.badge}
          </span>
        ) : product.compareAt ? (
          <span className="absolute left-3 top-3 rounded-full bg-terracotta px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-cream sm:text-[10px]">
            Save {fmt(product.compareAt - product.prices[50])}
          </span>
        ) : null}

        <button
          type="button"
          onClick={() => toggleWish(product.slug)}
          aria-pressed={wished}
          aria-label={
            wished
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-cream/90 text-espresso shadow-sm backdrop-blur transition hover:scale-105 hover:text-terracotta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill={wished ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={wished ? "text-terracotta" : ""}
            aria-hidden="true"
          >
            <path d="M19.5 12.6 12 20l-7.5-7.4A5 5 0 1 1 12 6.2a5 5 0 1 1 7.5 6.4Z" />
          </svg>
        </button>
      </div>

      <div className="flex flex-1 flex-col px-4 pb-4 pt-4 sm:px-5 sm:pb-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
          {product.family} · {product.concentration}
        </p>

        <h3 className="mt-1.5 font-serif text-[20px] leading-tight text-espresso sm:text-[22px]">
          <Link
            href={`/product/${product.slug}`}
            className="transition hover:text-terracotta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            {product.name}
          </Link>
        </h3>

        <p className="mt-1 text-[12.5px] leading-snug text-cocoa/70">
          {product.notes}
        </p>

        <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1">
          <Stars rating={product.rating} />
          <span className="text-[12px] font-medium text-espresso">
            {product.rating.toFixed(1)}
          </span>
          <span className="text-[12px] text-cocoa/60">
            ({product.reviews} reviews)
          </span>
        </div>

        <div className="mt-3.5" role="group" aria-label={`Size for ${product.name}`}>
          <div className="flex gap-1.5">
            {SIZES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSize(s)}
                aria-pressed={size === s}
                className={`flex-1 rounded-full border px-2 py-1.5 text-[11.5px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                  size === s
                    ? "border-espresso bg-espresso text-ivory"
                    : "border-sand bg-transparent text-cocoa hover:border-gold hover:text-espresso"
                }`}
              >
                {s} ml
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap items-baseline gap-x-2">
          <span className="text-[16px] font-semibold text-espresso">
            {fmt(product.prices[size])}
          </span>
          {compareAt && (
            <span className="text-[13px] text-cocoa/55 line-through">
              {fmt(compareAt)}
            </span>
          )}
          <span className="w-full text-[11.5px] text-cocoa/60">
            From {fmt(product.prices[30])} · demo pricing
          </span>
        </div>

        <button
          type="button"
          onClick={() =>
            add({
              key: `${product.slug}-${size}`,
              name: product.name,
              detail: `${size} ml · ${product.concentration}`,
              price: product.prices[size],
              img: product.img,
            })
          }
          aria-label={`Add ${product.name}, ${size} ml, to bag`}
          className="mt-4 w-full rounded-full bg-espresso px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory transition hover:bg-terracotta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold active:scale-[0.99]"
        >
          Add to Bag
        </button>
      </div>
    </article>
  );
}
