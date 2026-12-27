"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FAMILIES, PRODUCTS, fmt } from "@/lib/products";
import { useStore } from "@/lib/store";

const NAV = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "Collections", href: "/collections" },
  { label: "Scent Journey", href: "/scent-journey" },
  { label: "Atelier", href: "/atelier" },
  { label: "Story", href: "/story" },
];

const BESTSELLERS = PRODUCTS.filter(
  (p) => p.badge === "Bestseller" || p.badge === "Signature",
).slice(0, 3);

function IconButton({
  label,
  count,
  onClick,
  children,
  className = "",
}: {
  label: string;
  count?: number;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={count ? `${label}, ${count} item${count === 1 ? "" : "s"}` : label}
      className={`relative flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-gold/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${className}`}
    >
      {children}
      {count !== undefined && count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-terracotta px-1 text-[10px] font-semibold leading-none text-cream">
          {count}
        </span>
      )}
    </button>
  );
}

export default function Header({ solid = false }: { solid?: boolean }) {
  const { cartCount, wishlist, setCartOpen, setSearchOpen, showToast } =
    useStore();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setMegaOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setMegaOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isSolid = solid || scrolled || menuOpen || megaOpen;

  return (
    <header
      className={`sticky top-0 z-50 transition-colors duration-300 ${
        isSolid
          ? "border-b border-sand/40 bg-cream/95 text-espresso shadow-[0_8px_30px_rgba(43,26,16,0.06)] backdrop-blur-md"
          : "border-b border-sand/30 bg-ivory/90 text-espresso backdrop-blur-md"
      }`}
    >
      <div className="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto_1fr] items-center px-4 sm:h-[72px] sm:px-6 lg:px-8">
        {/* Left: hamburger (mobile) + nav (desktop) */}
        <div className="flex items-center">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-gold/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold xl:hidden"
          >
            {menuOpen ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h10" />
              </svg>
            )}
          </button>

          <nav aria-label="Primary" className="hidden xl:block">
            <ul className="flex items-center gap-6">
              {NAV.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                const link = (
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative py-2 text-[11px] font-medium uppercase tracking-[0.16em] transition hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                      active ? "text-gold" : ""
                    }`}
                  >
                    {item.label}
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 -bottom-0.5 h-px origin-left bg-gold transition-transform duration-300 ${
                        active ? "scale-x-100" : "scale-x-0"
                      }`}
                    />
                  </Link>
                );

                if (item.label !== "Shop") return <li key={item.href}>{link}</li>;

                return (
                  <li
                    key={item.href}
                    onMouseEnter={() => setMegaOpen(true)}
                    onMouseLeave={() => setMegaOpen(false)}
                    onFocus={() => setMegaOpen(true)}
                    onBlur={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget as Node))
                        setMegaOpen(false);
                    }}
                  >
                    {link}
                    {/* Mega menu */}
                    <div
                      className={`absolute inset-x-0 top-full hidden border-b border-sand/40 bg-cream text-espresso shadow-[0_30px_60px_rgba(43,26,16,0.14)] transition-all duration-300 xl:block ${
                        megaOpen
                          ? "visible translate-y-0 opacity-100"
                          : "invisible -translate-y-1 opacity-0"
                      }`}
                    >
                      <div className="mx-auto grid max-w-7xl grid-cols-[1.1fr_1.2fr_1fr] gap-10 px-8 py-10">
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
                            Shop by family
                          </p>
                          <ul className="mt-5 space-y-4">
                            {FAMILIES.map((f) => (
                              <li key={f.slug}>
                                <Link
                                  href={`/shop?family=${encodeURIComponent(f.name)}`}
                                  className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                                >
                                  <span className="font-serif text-lg leading-tight transition group-hover:text-terracotta">
                                    {f.name}
                                  </span>
                                  <span className="mt-0.5 block text-[13px] leading-snug text-cocoa/70">
                                    {f.desc}
                                  </span>
                                </Link>
                              </li>
                            ))}
                          </ul>
                          <Link
                            href="/shop"
                            className="mt-6 inline-block text-[11px] font-semibold uppercase tracking-[0.18em] text-terracotta underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                          >
                            Shop all fragrances
                          </Link>
                        </div>

                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
                            Bestsellers
                          </p>
                          <ul className="mt-5 space-y-4">
                            {BESTSELLERS.map((p) => (
                              <li key={p.slug}>
                                <Link
                                  href={`/product/${p.slug}`}
                                  className="group flex items-center gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                                >
                                  <span className="relative h-16 w-14 shrink-0 overflow-hidden rounded-md bg-champagne/60">
                                    <Image
                                      src={p.img}
                                      alt={p.name}
                                      fill
                                      sizes="56px"
                                      className="object-cover transition duration-500 group-hover:scale-105"
                                    />
                                  </span>
                                  <span>
                                    <span className="block text-[10px] font-medium uppercase tracking-[0.18em] text-cocoa/60">
                                      {p.family}
                                    </span>
                                    <span className="block font-serif text-lg leading-tight transition group-hover:text-terracotta">
                                      {p.name}
                                    </span>
                                    <span className="mt-0.5 block text-[13px] text-cocoa/70">
                                      {p.notes}
                                    </span>
                                    <span className="mt-0.5 block text-[13px] font-medium">
                                      From {fmt(p.prices[30])}
                                    </span>
                                  </span>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <Link
                          href="/scent-journey"
                          className="group relative block min-h-[280px] overflow-hidden rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                        >
                          <Image
                            src="/images/ingredients.webp"
                            alt="Perfume ingredients arranged at the VÉLORA atelier"
                            fill
                            sizes="360px"
                            className="object-cover transition duration-700 group-hover:scale-105"
                          />
                          <span className="absolute inset-0 bg-gradient-to-t from-espresso/85 via-espresso/25 to-transparent" />
                          <span className="absolute inset-x-0 bottom-0 p-6 text-ivory">
                            <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-champagne">
                              The Scent Journey
                            </span>
                            <span className="mt-2 block font-serif text-2xl leading-tight">
                              Watch a fragrance unfold, hour by hour
                            </span>
                            <span className="mt-3 inline-block text-[11px] font-semibold uppercase tracking-[0.18em] underline-offset-4 group-hover:underline">
                              Begin the journey
                            </span>
                          </span>
                        </Link>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        {/* Wordmark */}
        <Link
          href="/"
          aria-label="VÉLORA — home"
          className="justify-self-center text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          <span className="block pl-[0.38em] font-serif text-[22px] font-medium leading-none tracking-[0.38em] sm:text-[26px]">
            VÉLORA
          </span>
          <span
            className={`mt-1 hidden pl-[0.3em] text-[8px] font-medium uppercase tracking-[0.3em] sm:block ${
              isSolid ? "text-cocoa/60" : "text-ivory/70"
            }`}
          >
            The Art of Fragrance
          </span>
        </Link>

        {/* Right: actions */}
        <div className="flex items-center justify-end gap-0.5 sm:gap-1">
          <IconButton label="Search" onClick={() => setSearchOpen(true)}>
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </IconButton>
          <IconButton
            label="Wishlist"
            count={wishlist.length}
            className="hidden sm:flex"
            onClick={() =>
              showToast(
                wishlist.length
                  ? `${wishlist.length} fragrance${wishlist.length === 1 ? "" : "s"} saved in your wishlist`
                  : "Your wishlist is empty — tap a heart to save a fragrance",
              )
            }
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19.5 12.6 12 20l-7.5-7.4A5 5 0 1 1 12 6.2a5 5 0 1 1 7.5 6.4Z" />
            </svg>
          </IconButton>
          <IconButton
            label="Shopping bag"
            count={cartCount}
            onClick={() => setCartOpen(true)}
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 8h14l-1.2 12.2a1.8 1.8 0 0 1-1.8 1.8H8a1.8 1.8 0 0 1-1.8-1.8L5 8Z" />
              <path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10" />
            </svg>
          </IconButton>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={`absolute inset-x-0 top-full border-b border-sand/40 bg-cream text-espresso shadow-[0_30px_60px_rgba(43,26,16,0.14)] transition-all duration-300 xl:hidden ${
          menuOpen
            ? "visible translate-y-0 opacity-100"
            : "invisible -translate-y-1 opacity-0"
        }`}
      >
        <nav aria-label="Mobile" className="max-h-[calc(100dvh-64px)] overflow-y-auto px-5 py-5">
          <ul className="divide-y divide-sand/40">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className={`flex items-center justify-between py-3.5 font-serif text-[22px] leading-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                    pathname === item.href ? "text-terracotta" : ""
                  }`}
                >
                  {item.label}
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-gold" aria-hidden="true">
                    <path d="m9 6 6 6-6 6" />
                  </svg>
                </Link>
              </li>
            ))}
          </ul>

          <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
            Shop by family
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {FAMILIES.map((f) => (
              <Link
                key={f.slug}
                href={`/shop?family=${encodeURIComponent(f.name)}`}
                className="rounded-full border border-sand bg-ivory px-4 py-2 text-[13px] font-medium transition hover:border-gold hover:text-terracotta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                {f.name}
              </Link>
            ))}
          </div>

          <div className="mt-6 flex gap-3">
            <Link
              href="/scent-finder"
              className="flex-1 rounded-full bg-espresso px-4 py-3 text-center text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory transition hover:bg-cocoa focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              Find your scent
            </Link>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setSearchOpen(true);
              }}
              className="flex-1 rounded-full border border-espresso/25 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] transition hover:border-gold hover:text-terracotta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              Search
            </button>
          </div>

          <p className="mt-5 pb-1 text-center text-[12px] text-cocoa/70">
            Cash on delivery, anywhere in Pakistan · Two samples with every order
          </p>
        </nav>
      </div>
    </header>
  );
}
