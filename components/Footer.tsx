import Link from "next/link";
import { FAMILIES, FREE_DELIVERY_OVER, fmt } from "@/lib/products";

const COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Shop",
    links: [
      { label: "All Fragrances", href: "/shop" },
      { label: "Collections", href: "/collections" },
      ...FAMILIES.map((f) => ({
        label: `${f.name} Family`,
        href: `/shop?family=${encodeURIComponent(f.name)}`,
      })),
    ],
  },
  {
    title: "Discover",
    links: [
      { label: "Scent Journey", href: "/scent-journey" },
      { label: "Scent Finder", href: "/scent-finder" },
      { label: "The Atelier", href: "/atelier" },
      { label: "Our Story", href: "/story" },
      { label: "Collections", href: "/collections" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Contact Us", href: "/contact" },
      { label: "FAQs", href: "/faq" },
      { label: "Shipping & Delivery", href: "/shipping" },
      { label: "Returns & Exchanges", href: "/returns" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
    ],
  },
];

const TRUST = [
  {
    title: "Cash on Delivery",
    text: "Pay at your door, anywhere in Pakistan",
    icon: (
      <path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h15A1.5 1.5 0 0 1 21 7.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 16.5v-9Z M3 10h18" />
    ),
  },
  {
    title: "Two Samples Included",
    text: "A discovery pair with every order",
    icon: (
      <path d="M9 3h6M10 3v5.2L5.6 17a2.4 2.4 0 0 0 2.1 3.6h8.6A2.4 2.4 0 0 0 18.4 17L14 8.2V3M7.5 14h9" />
    ),
  },
  {
    title: "Complimentary Delivery",
    text: `On all orders over ${fmt(FREE_DELIVERY_OVER)}`,
    icon: (
      <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7zM7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm10 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
    ),
  },
  {
    title: "Gift-Ready Packaging",
    text: "Ribbon, card and keepsake box",
    icon: (
      <path d="M4 10h16v10H4zM12 10v10M4 6h16v4H4zM12 6a3 3 0 1 1 3-3c0 2-3 3-3 3Zm0 0a3 3 0 1 0-3-3c0 2 3 3 3 3Z" />
    ),
  },
];

export default function Footer() {
  return (
    <footer className="bg-espresso text-ivory">
      {/* Trust strip */}
      <div className="border-b border-ivory/10">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 gap-y-7 px-5 py-9 sm:px-6 lg:grid-cols-4 lg:px-8">
          {TRUST.map((item) => (
            <div key={item.title} className="flex flex-col items-start gap-2.5">
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-brass"
                aria-hidden="true"
              >
                {item.icon}
              </svg>
              <p className="text-[12px] font-semibold uppercase tracking-[0.14em]">
                {item.title}
              </p>
              <p className="text-[13px] leading-snug text-ivory/65">{item.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Main footer */}
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:gap-8 lg:px-8">
        <div>
          <Link
            href="/"
            aria-label="VÉLORA — home"
            className="inline-block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <span className="block font-serif text-[30px] font-medium leading-none tracking-[0.34em]">
              VÉLORA
            </span>
            <span className="mt-2 block text-[9px] font-medium uppercase tracking-[0.32em] text-champagne">
              The Art of Fragrance
            </span>
          </Link>
          <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-ivory/70">
            An original house of fragrance, composed in small batches for the
            way Pakistan wears scent — warm evenings, long celebrations, and
            signatures that stay close. Each VÉLORA perfume is blended to
            unfold hour by hour, from first spray to the memory it leaves
            behind.
          </p>
          <Link
            href="/scent-finder"
            className="mt-7 inline-block rounded-full border border-champagne/50 px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-champagne transition hover:border-gold hover:bg-gold hover:text-espresso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            Find your scent
          </Link>
        </div>

        {COLUMNS.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.24em] text-brass">
              {col.title}
            </h3>
            <ul className="mt-5 space-y-3">
              {col.links.map((link) => (
                <li key={`${col.title}-${link.label}`}>
                  <Link
                    href={link.href}
                    className="text-[14px] text-ivory/75 transition hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      {/* Bottom bar */}
      <div className="border-t border-ivory/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-6 text-[12px] leading-relaxed text-ivory/55 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <p>
            © {new Date().getFullYear()} VÉLORA — The Art of Fragrance. All
            rights reserved.
          </p>
          <p className="max-w-xl lg:text-right">
            VÉLORA is a concept storefront presented for demonstration. Prices
            shown are demo pricing, and no real orders are processed.
          </p>
        </div>
      </div>
    </footer>
  );
}
