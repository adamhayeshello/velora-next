"use client";

import { useMemo, useState } from "react";
import { FAMILIES, PRODUCTS, fmt } from "@/lib/products";
import ProductCard from "./ProductCard";

type SortKey = "featured" | "price-low" | "price-high" | "name" | "rating";

const SORTS: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
  { value: "name", label: "Name: A to Z" },
  { value: "rating", label: "Highest Rated" },
];

const GENDERS = [...new Set(PRODUCTS.map((p) => p.gender))];
const CONCENTRATIONS = [...new Set(PRODUCTS.map((p) => p.concentration))];
const SEASONS = ["Spring", "Summer", "Autumn", "Winter"];
const PRICE_MIN = Math.min(...PRODUCTS.map((p) => p.prices[30]));
const PRICE_MAX = Math.max(...PRODUCTS.map((p) => p.prices[30]));

function matchFamily(initial?: string): string {
  if (!initial) return "All";
  const found = FAMILIES.find(
    (f) =>
      f.name.toLowerCase() === initial.trim().toLowerCase() ||
      f.slug === initial.trim().toLowerCase(),
  );
  return found ? found.name : "All";
}

function PillGroup({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <fieldset>
      <legend className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
        {label}
      </legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {["All", ...options].map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            aria-pressed={value === option}
            className={`rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
              value === option
                ? "border-espresso bg-espresso text-ivory"
                : "border-sand bg-cream text-cocoa hover:border-gold hover:text-espresso"
            }`}
          >
            {option}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function CollectionGrid({
  initialFamily,
  initialQuery = "",
}: {
  initialFamily?: string;
  initialQuery?: string;
}) {
  const [family, setFamily] = useState(() => matchFamily(initialFamily));
  const [gender, setGender] = useState("All");
  const [season, setSeason] = useState("All");
  const [concentration, setConcentration] = useState("All");
  const [maxPrice, setMaxPrice] = useState(PRICE_MAX);
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState<SortKey>("featured");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const activeCount =
    (gender !== "All" ? 1 : 0) +
    (season !== "All" ? 1 : 0) +
    (concentration !== "All" ? 1 : 0) +
    (maxPrice < PRICE_MAX ? 1 : 0);

  const clearAll = () => {
    setFamily("All");
    setGender("All");
    setSeason("All");
    setConcentration("All");
    setMaxPrice(PRICE_MAX);
    setQuery("");
    setSort("featured");
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = PRODUCTS.filter((p) => {
      if (family !== "All" && p.family !== family) return false;
      if (gender !== "All" && p.gender !== gender) return false;
      if (
        season !== "All" &&
        !p.season.includes(season) &&
        !p.season.includes("All year")
      )
        return false;
      if (concentration !== "All" && p.concentration !== concentration)
        return false;
      if (p.prices[30] > maxPrice) return false;
      if (q) {
        const haystack =
          `${p.name} ${p.family} ${p.notes} ${p.top} ${p.heart} ${p.base} ${p.gender} ${p.concentration}`.toLowerCase();
        if (!q.split(/\s+/).every((word) => haystack.includes(word)))
          return false;
      }
      return true;
    });

    switch (sort) {
      case "price-low":
        return [...filtered].sort((a, b) => a.prices[30] - b.prices[30]);
      case "price-high":
        return [...filtered].sort((a, b) => b.prices[30] - a.prices[30]);
      case "name":
        return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
      case "rating":
        return [...filtered].sort(
          (a, b) => b.rating - a.rating || b.reviews - a.reviews,
        );
      default:
        return filtered;
    }
  }, [family, gender, season, concentration, maxPrice, query, sort]);

  const filterControls = (idPrefix: string) => (
    <div className="space-y-7">
      <PillGroup label="For" options={GENDERS} value={gender} onChange={setGender} />
      <PillGroup label="Season" options={SEASONS} value={season} onChange={setSeason} />
      <PillGroup
        label="Concentration"
        options={CONCENTRATIONS}
        value={concentration}
        onChange={setConcentration}
      />
      <div>
        <label
          htmlFor={`${idPrefix}-price`}
          className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold"
        >
          Max price (30 ml)
        </label>
        <input
          id={`${idPrefix}-price`}
          type="range"
          min={PRICE_MIN}
          max={PRICE_MAX}
          step={100}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="mt-3 w-full accent-[#a85a32]"
        />
        <div className="mt-1 flex items-center justify-between text-[12px] text-cocoa/70">
          <span>{fmt(PRICE_MIN)}</span>
          <span className="font-medium text-espresso">
            Up to {fmt(maxPrice)}
          </span>
        </div>
      </div>
      {(activeCount > 0 || family !== "All" || query) && (
        <button
          type="button"
          onClick={clearAll}
          className="text-[11px] font-semibold uppercase tracking-[0.16em] text-terracotta underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <div>
      {/* Search + sort row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-cocoa/50"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <label htmlFor="collection-search" className="sr-only">
            Search fragrances
          </label>
          <input
            id="collection-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, note or family…"
            className="w-full rounded-full border border-sand bg-cream py-3 pl-11 pr-4 text-[14px] text-espresso placeholder:text-cocoa/50 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/40"
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setFiltersOpen((o) => !o)}
            aria-expanded={filtersOpen}
            className="flex items-center gap-2 rounded-full border border-sand bg-cream px-4 py-3 text-[12px] font-semibold uppercase tracking-[0.12em] text-espresso transition hover:border-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold lg:hidden"
          >
            Filters
            {activeCount > 0 && (
              <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-terracotta px-1 text-[10px] font-semibold text-cream">
                {activeCount}
              </span>
            )}
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`transition-transform ${filtersOpen ? "rotate-180" : ""}`}
              aria-hidden="true"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>

          <label htmlFor="collection-sort" className="sr-only">
            Sort fragrances
          </label>
          <select
            id="collection-sort"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="flex-1 rounded-full border border-sand bg-cream px-4 py-3 text-[13px] font-medium text-espresso focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/40 sm:flex-none"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Family chips — one scrolling row on mobile */}
      <div
        role="group"
        aria-label="Filter by fragrance family"
        className="-mx-1 mt-5 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:flex-wrap lg:overflow-visible"
      >
        {["All", ...FAMILIES.map((f) => f.name)].map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => setFamily(name)}
            aria-pressed={family === name}
            className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-[12px] font-semibold uppercase tracking-[0.12em] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
              family === name
                ? "border-espresso bg-espresso text-ivory"
                : "border-sand bg-cream text-cocoa hover:border-gold hover:text-espresso"
            }`}
          >
            {name === "All" ? "All Fragrances" : name}
          </button>
        ))}
      </div>

      <div className="mt-6 lg:grid lg:grid-cols-[230px_1fr] lg:gap-10">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block" aria-label="Filters">
          <div className="sticky top-28">{filterControls("desktop")}</div>
        </aside>

        <div>
          {/* Mobile filter panel */}
          {filtersOpen && (
            <div className="mb-6 rounded-xl border border-sand/60 bg-cream p-5 lg:hidden">
              {filterControls("mobile")}
            </div>
          )}

          <p className="text-[13px] text-cocoa/70" aria-live="polite">
            {results.length}{" "}
            {results.length === 1 ? "fragrance" : "fragrances"}
            {family !== "All" && (
              <>
                {" "}
                in the <span className="font-medium text-espresso">{family}</span>{" "}
                family
              </>
            )}
            {query.trim() && (
              <>
                {" "}
                matching{" "}
                <span className="font-medium text-espresso">
                  “{query.trim()}”
                </span>
              </>
            )}
          </p>

          {results.length > 0 ? (
            <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-3">
              {results.map((product, i) => (
                <ProductCard
                  key={product.slug}
                  product={product}
                  priority={i < 2}
                />
              ))}
            </div>
          ) : (
            <div className="mt-5 rounded-xl border border-dashed border-sand bg-cream px-6 py-16 text-center">
              <p className="font-serif text-[26px] text-espresso">
                No fragrance matches that combination
              </p>
              <p className="mx-auto mt-2 max-w-sm text-[14px] leading-relaxed text-cocoa/70">
                Try widening the price, choosing another season, or clearing
                the search — the right scent is in here somewhere.
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-6 rounded-full bg-espresso px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory transition hover:bg-terracotta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
