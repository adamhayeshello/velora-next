"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PRODUCTS, fmt } from "@/lib/products";
import { useStore } from "@/lib/store";
import { Stars } from "./ProductCard";

const POPULAR = ["Oud", "Amber", "Jasmine", "Gift"];

const BESTSELLERS = [...PRODUCTS]
  .sort((a, b) => b.rating - a.rating || b.reviews - a.reviews)
  .slice(0, 4);

export default function SearchOverlay() {
  const { searchOpen, setSearchOpen } = useStore();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!searchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 60);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      clearTimeout(focusTimer);
    };
  }, [searchOpen, setSearchOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return BESTSELLERS;
    if (q === "gift" || q === "gifts") return BESTSELLERS;
    return PRODUCTS.filter((p) => {
      const haystack =
        `${p.name} ${p.family} ${p.notes} ${p.top} ${p.heart} ${p.base} ${p.gender} ${p.concentration} ${p.badge}`.toLowerCase();
      return q.split(/\s+/).every((word) => haystack.includes(word));
    });
  }, [query]);

  if (!searchOpen) return null;

  const close = () => setSearchOpen(false);
  const isGift = ["gift", "gifts"].includes(query.trim().toLowerCase());

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search fragrances"
      className="fixed inset-0 z-[80] overflow-y-auto bg-espresso/60 backdrop-blur-sm"
      onClick={close}
    >
      <div
        className="mx-auto w-full max-w-3xl px-4 pb-10 pt-6 sm:px-6 sm:pt-14"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="overflow-hidden rounded-2xl bg-cream shadow-[0_40px_90px_rgba(0,0,0,0.4)]">
          {/* Search field */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const q = query.trim();
              close();
              router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
            }}
            className="flex items-center gap-3 border-b border-sand/50 px-5 py-4 sm:px-6"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="shrink-0 text-gold" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <label htmlFor="site-search" className="sr-only">
              Search fragrances, notes and families
            </label>
            <input
              id="site-search"
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search oud, jasmine, amber…"
              autoComplete="off"
              className="min-w-0 flex-1 bg-transparent font-serif text-[20px] text-espresso placeholder:text-cocoa/45 focus:outline-none sm:text-[24px]"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                aria-label="Clear search"
                className="shrink-0 rounded-full px-2 py-1 text-[12px] font-medium text-cocoa/60 transition hover:text-terracotta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={close}
              aria-label="Close search"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-espresso transition hover:bg-gold/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </form>

          {/* Popular searches */}
          <div className="flex flex-wrap items-center gap-2 px-5 pt-4 sm:px-6">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
              Popular
            </span>
            {POPULAR.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => {
                  setQuery(term);
                  inputRef.current?.focus();
                }}
                aria-pressed={query.trim().toLowerCase() === term.toLowerCase()}
                className={`rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                  query.trim().toLowerCase() === term.toLowerCase()
                    ? "border-espresso bg-espresso text-ivory"
                    : "border-sand bg-ivory text-cocoa hover:border-gold hover:text-espresso"
                }`}
              >
                {term}
              </button>
            ))}
          </div>

          {/* Results */}
          <div className="px-3 py-4 sm:px-4">
            <p className="px-2 pb-2 text-[12px] text-cocoa/65" aria-live="polite">
              {!query.trim()
                ? "Bestsellers to begin with"
                : isGift
                  ? "Gift-ready favourites — add engraving and a keepsake box at the Atelier"
                  : results.length > 0
                    ? `${results.length} ${results.length === 1 ? "fragrance" : "fragrances"} found`
                    : `Nothing found for “${query.trim()}”`}
            </p>

            {results.length > 0 ? (
              <ul className="divide-y divide-sand/35">
                {results.map((p) => (
                  <li key={p.slug}>
                    <Link
                      href={`/product/${p.slug}`}
                      onClick={close}
                      className="group flex items-center gap-4 rounded-xl px-2 py-3 transition hover:bg-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                    >
                      <span className="relative h-[72px] w-14 shrink-0 overflow-hidden rounded-lg bg-champagne/60">
                        <Image
                          src={p.img}
                          alt={p.name}
                          fill
                          sizes="56px"
                          className="object-cover transition duration-500 group-hover:scale-105"
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-gold">
                          {p.family} · {p.concentration}
                        </span>
                        <span className="block truncate font-serif text-[19px] leading-tight text-espresso transition group-hover:text-terracotta">
                          {p.name}
                        </span>
                        <span className="mt-0.5 block truncate text-[12.5px] text-cocoa/70">
                          {p.notes}
                        </span>
                        <span className="mt-1 flex items-center gap-2">
                          <Stars rating={p.rating} size={11} />
                          <span className="text-[11.5px] text-cocoa/60">
                            {p.rating.toFixed(1)} ({p.reviews})
                          </span>
                        </span>
                      </span>
                      <span className="shrink-0 text-right">
                        <span className="block text-[11px] text-cocoa/60">From</span>
                        <span className="block text-[15px] font-semibold text-espresso">
                          {fmt(p.prices[30])}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="px-2 py-8 text-center">
                <p className="font-serif text-[22px] text-espresso">
                  No scent by that name — yet
                </p>
                <p className="mx-auto mt-2 max-w-sm text-[13.5px] leading-relaxed text-cocoa/70">
                  Try a note such as jasmine or saffron, a family such as oud,
                  or browse the full collection instead.
                </p>
                <Link
                  href="/shop"
                  onClick={close}
                  className="mt-5 inline-block rounded-full bg-espresso px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory transition hover:bg-terracotta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                  Browse all fragrances
                </Link>
              </div>
            )}
          </div>

          <div className="border-t border-sand/50 bg-ivory px-5 py-3.5 text-center text-[12px] text-cocoa/65 sm:px-6">
            Press{" "}
            <kbd className="rounded border border-sand bg-cream px-1.5 py-0.5 font-sans text-[11px] text-espresso">
              Enter
            </kbd>{" "}
            to see all results ·{" "}
            <kbd className="rounded border border-sand bg-cream px-1.5 py-0.5 font-sans text-[11px] text-espresso">
              Esc
            </kbd>{" "}
            to close
          </div>
        </div>
      </div>
    </div>
  );
}
