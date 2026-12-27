"use client";

import { useMemo, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ProductCard from "./ProductCard";
import {
  DELIVERY_FEE,
  FREE_DELIVERY_OVER,
  PRODUCTS,
  bySlug,
  fmt,
  type Product,
  type Size,
} from "../lib/products";
import { useStore } from "../lib/store";

const SIZES: Size[] = [30, 50, 100];

function Meter({
  label,
  value,
  display,
}: {
  label: string;
  value: number; // 0–100
  display: string;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4 text-sm">
        <span className="font-medium text-espresso">{label}</span>
        <span className="text-cocoa/70">{display}</span>
      </div>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value)}
        className="mt-2 h-2 overflow-hidden rounded-full bg-champagne"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-brass to-terracotta"
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
    </div>
  );
}

function Accordion({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details
      open={defaultOpen}
      className="group border-b border-sand [&_summary::-webkit-details-marker]:hidden"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-serif text-xl text-espresso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold">
        {title}
        <span
          aria-hidden="true"
          className="shrink-0 text-2xl leading-none text-gold transition-transform duration-300 group-open:rotate-45"
        >
          +
        </span>
      </summary>
      <div className="pb-6 leading-relaxed text-cocoa/85">{children}</div>
    </details>
  );
}

export default function ProductDetail({ slug }: { slug: string }) {
  const router = useRouter();
  const { add, toggleWish, wishlist, showToast } = useStore();
  const product = bySlug(slug);

  const [size, setSize] = useState<Size>(50);
  const [qty, setQty] = useState(1);
  const [imageIndex, setImageIndex] = useState(0);
  const [compareSlug, setCompareSlug] = useState<string>(
    () => PRODUCTS.find((p) => p.slug !== slug)?.slug ?? "",
  );

  const gallery = useMemo(() => {
    if (!product) return [];
    const pairImages = product.pairs
      .map((s) => bySlug(s))
      .filter((p): p is Product => Boolean(p))
      .map((p) => ({
        src: p.img,
        alt: `${p.name}, which pairs beautifully with ${product.name}`,
        label: `Pairs with ${p.name}`,
      }));
    return [
      {
        src: product.img,
        alt: `${product.name} ${product.concentration} by VÉLORA`,
        label: product.name,
      },
      ...pairImages,
      {
        src: "/images/brand.webp",
        alt: "Inside the VÉLORA atelier",
        label: "The house",
      },
    ].slice(0, 4);
  }, [product]);

  if (!product) {
    return (
      <main className="mx-auto w-full max-w-3xl px-5 py-24 text-center sm:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">
          VÉLORA
        </p>
        <h1 className="mt-4 font-serif text-4xl text-espresso sm:text-5xl">
          This scent has drifted away
        </h1>
        <p className="mt-4 leading-relaxed text-cocoa/80">
          We could not find the fragrance you are looking for. The rest of the
          collection is waiting for you.
        </p>
        <Link
          href="/collections"
          className="mt-8 inline-block rounded-full bg-terracotta px-8 py-4 text-sm font-semibold uppercase tracking-[0.18em] text-cream transition hover:bg-espresso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          Browse the Collection
        </Link>
      </main>
    );
  }

  const wished = wishlist.includes(product.slug);
  const pairs = product.pairs
    .map((s) => bySlug(s))
    .filter((p): p is Product => Boolean(p));
  const compare = bySlug(compareSlug);
  const activeImage = gallery[Math.min(imageIndex, gallery.length - 1)];

  const addToBag = () => {
    add(
      {
        key: `${product.slug}-${size}`,
        name: product.name,
        detail: `${size} ml · ${product.concentration}`,
        price: product.prices[size],
        img: product.img,
      },
      qty,
    );
  };

  const buyNow = () => {
    addToBag();
    router.push("/checkout");
  };

  const compareRows: Array<{ label: string; a: string; b: string }> = compare
    ? [
        { label: "Family", a: product.family, b: compare.family },
        { label: "Notes", a: product.notes, b: compare.notes },
        {
          label: "Price · 50 ml",
          a: fmt(product.prices[50]),
          b: fmt(compare.prices[50]),
        },
        { label: "Concentration", a: product.concentration, b: compare.concentration },
        { label: "Longevity", a: product.longevity, b: compare.longevity },
        { label: "Sillage", a: product.sillage, b: compare.sillage },
        {
          label: "Strength",
          a: `${product.strength} / 5`,
          b: `${compare.strength} / 5`,
        },
        {
          label: "Rating",
          a: `${product.rating.toFixed(1)} (${product.reviews} reviews)`,
          b: `${compare.rating.toFixed(1)} (${compare.reviews} reviews)`,
        },
        { label: "Season", a: product.season.join(", "), b: compare.season.join(", ") },
        {
          label: "Occasion",
          a: product.occasion.join(", "),
          b: compare.occasion.join(", "),
        },
      ]
    : [];

  return (
    <main className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 sm:py-14 lg:px-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-sm text-cocoa/70">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <li>
            <Link href="/" className="transition hover:text-espresso">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/collections" className="transition hover:text-espresso">
              Collections
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link
              href={`/collections/${product.family.toLowerCase()}`}
              className="transition hover:text-espresso"
            >
              {product.family}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-medium text-espresso">
            {product.name}
          </li>
        </ol>
      </nav>

      <div className="mt-8 grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
        {/* Gallery */}
        <div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[2rem] bg-champagne sm:aspect-square lg:aspect-[4/5]">
            <Image
              key={activeImage.src}
              src={activeImage.src}
              alt={activeImage.alt}
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
            {product.badge ? (
              <span className="absolute left-5 top-8 rounded-full bg-terracotta px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-cream">
                {product.badge}
              </span>
            ) : null}
            <span className="absolute bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-cream/90 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-espresso">
              {activeImage.label}
            </span>
          </div>
          <div className="mt-4 grid grid-cols-4 gap-3">
            {gallery.map((image, i) => (
              <button
                key={`${image.src}-${i}`}
                type="button"
                onClick={() => setImageIndex(i)}
                aria-pressed={i === imageIndex}
                aria-label={`View image: ${image.label}`}
                className={`relative aspect-square overflow-hidden rounded-2xl bg-champagne transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                  i === imageIndex
                    ? "ring-2 ring-espresso ring-offset-2 ring-offset-ivory"
                    : "opacity-75 hover:opacity-100"
                }`}
              >
                <Image
                  src={image.src}
                  alt=""
                  fill
                  sizes="25vw"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Details */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">
            {product.code} · {product.fragranceType} · {product.concentration} · {product.gender}
          </p>
          <h1 className="mt-3 font-serif text-5xl leading-tight text-espresso sm:text-6xl">
            {product.name}
          </h1>
          <p className="mt-3 text-base tracking-wide text-cocoa/75">
            {product.notes}
          </p>
          <p className="mt-4 text-sm text-cocoa/75">
            <span aria-hidden="true" className="tracking-[0.15em] text-gold">
              ★★★★★
            </span>{" "}
            <span className="font-semibold text-espresso">
              {product.rating.toFixed(1)}
            </span>{" "}
            · {product.reviews} reviews
          </p>

          <p className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-serif text-4xl tabular-nums text-espresso">
              {fmt(product.prices[size])}
            </span>
            {size === 50 && product.compareAt ? (
              <span className="text-lg tabular-nums text-cocoa/55 line-through">
                {fmt(product.compareAt)}
              </span>
            ) : null}
            <span className="text-xs uppercase tracking-[0.18em] text-cocoa/55">
              Concept pricing
            </span>
          </p>

          <p className="mt-5 leading-[1.85] text-cocoa/85">{product.desc}</p>

          <ul className="mt-5 flex flex-wrap gap-2" aria-label="Features">
            {product.features.map((f) => (
              <li key={f} className="rounded-full border border-gold/50 bg-cream px-3 py-1.5 text-xs font-medium tracking-wide text-cocoa">
                {f}
              </li>
            ))}
          </ul>

          <fieldset className="mt-8">
            <legend className="text-xs font-semibold uppercase tracking-[0.25em] text-cocoa">
              Size
            </legend>
            <div className="mt-3 grid grid-cols-3 gap-2.5">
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
                      className={`mt-0.5 block text-sm tabular-nums ${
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

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-stretch">
            <div className="flex items-center justify-between rounded-full border border-sand bg-cream sm:justify-start">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                disabled={qty <= 1}
                aria-label="Decrease quantity"
                className="flex h-full min-h-12 w-12 items-center justify-center rounded-l-full text-xl text-espresso transition enabled:hover:bg-champagne/60 disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                −
              </button>
              <span
                aria-live="polite"
                aria-label={`Quantity ${qty}`}
                className="w-10 text-center font-serif text-lg tabular-nums text-espresso"
              >
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(9, q + 1))}
                disabled={qty >= 9}
                aria-label="Increase quantity"
                className="flex h-full min-h-12 w-12 items-center justify-center rounded-r-full text-xl text-espresso transition enabled:hover:bg-champagne/60 disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                +
              </button>
            </div>
            <button
              type="button"
              onClick={addToBag}
              className="flex-1 rounded-full bg-terracotta px-7 py-4 text-sm font-semibold uppercase tracking-[0.18em] text-cream transition hover:bg-espresso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
            >
              Add to Bag — {fmt(product.prices[size] * qty)}
            </button>
            <button
              type="button"
              onClick={() => toggleWish(product.slug)}
              aria-pressed={wished}
              aria-label={
                wished
                  ? `Remove ${product.name} from wishlist`
                  : `Save ${product.name} to wishlist`
              }
              className={`flex min-h-12 items-center justify-center gap-2 rounded-full border px-5 text-sm font-semibold uppercase tracking-[0.14em] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                wished
                  ? "border-terracotta bg-terracotta/10 text-terracotta"
                  : "border-sand bg-cream text-espresso hover:border-gold"
              }`}
            >
              <span aria-hidden="true" className="text-lg leading-none">
                {wished ? "♥" : "♡"}
              </span>
              <span className="sm:sr-only lg:not-sr-only">
                {wished ? "Saved" : "Wishlist"}
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={buyNow}
            className="mt-3 w-full rounded-full bg-espresso px-7 py-4 text-sm font-semibold uppercase tracking-[0.18em] text-cream transition hover:bg-cocoa focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
          >
            Buy It Now
          </button>

          <button
            type="button"
            onClick={() =>
              showToast("WhatsApp ordering is a demo — no number is connected yet")
            }
            className="mt-3 flex w-full items-center justify-center gap-2.5 rounded-full border border-sand bg-cream px-7 py-4 text-sm font-semibold uppercase tracking-[0.18em] text-espresso transition hover:border-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5 shrink-0 fill-none stroke-current"
              strokeWidth="1.8"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 11.5a8.38 8.38 0 0 1-8.5 8.5c-1.5 0-3-.4-4.2-1.1L3 20l1.1-5.1A8.5 8.5 0 1 1 21 11.5Z"
              />
            </svg>
            Order on WhatsApp
            <span className="rounded-full bg-champagne px-2.5 py-0.5 text-[10px] tracking-[0.16em] text-cocoa">
              Demo
            </span>
          </button>

          {/* Trust row */}
          <ul className="mt-8 grid grid-cols-2 gap-3 text-sm text-cocoa lg:grid-cols-4">
            {[
              `Free delivery over ${fmt(FREE_DELIVERY_OVER)}`,
              "Two samples in every box",
              "Easy returns, unopened",
              "Hand-finished in our atelier",
            ].map((item) => (
              <li
                key={item}
                className="rounded-2xl border border-champagne bg-cream px-4 py-3.5 leading-snug"
              >
                <span aria-hidden="true" className="mb-1 block text-gold">
                  ✦
                </span>
                {item}
              </li>
            ))}
          </ul>

          {/* Notes pyramid */}
          <section aria-labelledby="notes-heading" className="mt-12">
            <h2
              id="notes-heading"
              className="font-serif text-3xl text-espresso"
            >
              The notes pyramid
            </h2>
            <dl className="mt-5 overflow-hidden rounded-[1.75rem] border border-sand">
              {[
                { tier: "Top notes", when: "The first fifteen minutes", value: product.top },
                { tier: "Heart notes", when: "The soul of the scent", value: product.heart },
                { tier: "Base notes", when: "What lingers on skin", value: product.base },
              ].map((row, i) => (
                <div
                  key={row.tier}
                  className={`grid gap-1 px-6 py-5 sm:grid-cols-[170px_1fr] sm:gap-6 ${
                    i === 0
                      ? "bg-cream"
                      : i === 1
                        ? "bg-champagne/60"
                        : "bg-sand/50"
                  }`}
                >
                  <dt>
                    <span className="block text-xs font-semibold uppercase tracking-[0.22em] text-terracotta">
                      {row.tier}
                    </span>
                    <span className="mt-1 block text-sm italic text-cocoa/65">
                      {row.when}
                    </span>
                  </dt>
                  <dd className="font-serif text-xl leading-snug text-espresso">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {/* Performance */}
          <section aria-labelledby="performance-heading" className="mt-12">
            <h2
              id="performance-heading"
              className="font-serif text-3xl text-espresso"
            >
              How it wears
            </h2>
            <div className="mt-6 space-y-6">
              <Meter
                label="Longevity"
                value={(product.longevityHours / 12) * 100}
                display={product.longevity}
              />
              <Meter
                label="Projection"
                value={product.projection}
                display={`${product.projection} / 100`}
              />
              <Meter
                label="Strength"
                value={(product.strength / 5) * 100}
                display={`${product.strength} / 5 · ${product.sillage} sillage`}
              />
            </div>
            <p className="mt-4 text-sm italic text-cocoa/65">
              Performance meters are illustrative, based on the reference
              profile for this composition. Skin, weather and application all
              play their part.
            </p>
            <p className="mt-3 text-sm text-cocoa/75">
              Best in {product.season.join(" and ").toLowerCase()} ·{" "}
              {product.occasion.join(" · ")}
            </p>
          </section>

          {/* Accordions */}
          <div className="mt-12 border-t border-sand">
            <Accordion title="Ingredients" defaultOpen>
              <p>
                Alcohol denat., parfum (fragrance), aqua (water) and the
                aromatic compounds that compose the notes above. The full
                ingredient list is printed on the carton of every bottle.
                Patch-test on skin before first wear, and discontinue use if
                irritation occurs.
              </p>
            </Accordion>
            <Accordion title="How to wear">
              <p>
                Apply to pulse points — wrists, the sides of the neck and
                behind the ears — from 15–20 cm away. Two to three sprays are
                plenty for {product.name}; do not rub your wrists together,
                as it crushes the top notes. For the longest wear, apply to
                moisturised skin just after a shower.
              </p>
            </Accordion>
            <Accordion title="Shipping & returns">
              <p>
                Orders are dispatched within 1–2 working days. Delivery is{" "}
                {fmt(DELIVERY_FEE)}, and complimentary on orders over{" "}
                {fmt(FREE_DELIVERY_OVER)}. Unopened bottles may be returned
                within 14 days for a refund. Engraved and personalised bottles
                are made to order and cannot be returned unless they arrive
                damaged or faulty.
              </p>
            </Accordion>
          </div>
        </div>
      </div>

      {/* Compare */}
      <section
        aria-labelledby="compare-heading"
        className="mt-20 rounded-[2rem] bg-champagne/50 px-5 py-10 sm:px-10"
      >
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">
              Side by Side
            </p>
            <h2
              id="compare-heading"
              className="mt-3 font-serif text-3xl text-espresso sm:text-4xl"
            >
              Compare {product.name}
            </h2>
          </div>
          <div>
            <label
              htmlFor="compare-select"
              className="mb-2 block text-xs font-semibold uppercase tracking-[0.22em] text-cocoa"
            >
              Compare with
            </label>
            <select
              id="compare-select"
              value={compareSlug}
              onChange={(e) => setCompareSlug(e.target.value)}
              className="w-full min-w-56 rounded-full border border-sand bg-cream px-5 py-3.5 font-serif text-lg text-espresso focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/40 sm:w-auto"
            >
              {PRODUCTS.filter((p) => p.slug !== product.slug).map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {compare ? (
          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left text-sm sm:text-base">
              <thead>
                <tr className="border-b-2 border-sand">
                  <th scope="col" className="py-4 pr-4 font-medium text-cocoa/70">
                    <span className="sr-only">Attribute</span>
                  </th>
                  <th scope="col" className="py-4 pr-4 font-serif text-xl text-espresso">
                    {product.name}
                  </th>
                  <th scope="col" className="py-4 font-serif text-xl text-espresso">
                    <Link
                      href={`/product/${compare.slug}`}
                      className="underline decoration-gold/60 underline-offset-4 transition hover:text-terracotta"
                    >
                      {compare.name}
                    </Link>
                  </th>
                </tr>
              </thead>
              <tbody>
                {compareRows.map((row) => (
                  <tr key={row.label} className="border-b border-sand/70">
                    <th
                      scope="row"
                      className="py-3.5 pr-4 align-top text-xs font-semibold uppercase tracking-[0.18em] text-cocoa/70"
                    >
                      {row.label}
                    </th>
                    <td className="py-3.5 pr-4 align-top text-espresso">{row.a}</td>
                    <td className="py-3.5 align-top text-cocoa">{row.b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>

      {/* Pairs well */}
      {pairs.length > 0 ? (
        <section aria-labelledby="pairs-heading" className="mt-20">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">
            Layer &amp; Alternate
          </p>
          <h2
            id="pairs-heading"
            className="mt-3 font-serif text-3xl text-espresso sm:text-4xl"
          >
            Pairs beautifully with
          </h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:max-w-3xl">
            {pairs.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
