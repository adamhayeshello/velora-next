import Image from "next/image";
import Link from "next/link";
import { FAMILIES, PRODUCTS } from "../lib/products";

export default function Families() {
  return (
    <section
      id="families"
      aria-labelledby="families-heading"
      className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">
            Olfactory Families
          </p>
          <h2
            id="families-heading"
            className="mt-3 font-serif text-4xl leading-tight text-espresso sm:text-5xl"
          >
            Five ways to wear the day
          </h2>
          <p className="mt-4 leading-relaxed text-cocoa/80">
            Every VÉLORA composition belongs to one of five families. Start
            with the mood you love, then meet the scents inside it.
          </p>
        </div>
        <Link
          href="/collections"
          className="shrink-0 text-sm font-semibold uppercase tracking-[0.18em] text-terracotta underline decoration-gold/60 underline-offset-4 transition hover:text-espresso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          Shop all scents
        </Link>
      </div>

      <ul className="-mx-5 mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:-mx-8 sm:px-8 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-5">
        {FAMILIES.map((family) => {
          const count = PRODUCTS.filter(
            (p) => p.family === family.name,
          ).length;
          return (
            <li
              key={family.slug}
              className="w-[240px] shrink-0 snap-start sm:w-[260px] md:w-auto"
            >
              <Link
                href={`/collections/${family.slug}`}
                className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
                aria-label={`Explore the ${family.name} family, ${count} ${
                  count === 1 ? "scent" : "scents"
                }`}
              >
                <span className="relative block aspect-[3/4] overflow-hidden rounded-t-[999px] rounded-b-[1.75rem] bg-champagne">
                  <Image
                    src={family.img}
                    alt={`${family.name} family fragrance by VÉLORA`}
                    fill
                    sizes="(min-width: 1024px) 20vw, (min-width: 768px) 33vw, 260px"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-espresso/35 via-transparent to-transparent"
                  />
                  <span className="absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-cream/90 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-espresso">
                    {count} {count === 1 ? "scent" : "scents"}
                  </span>
                </span>
                <span className="block px-1 pt-5 text-center">
                  <span className="block font-serif text-2xl text-espresso transition group-hover:text-terracotta">
                    {family.name}
                  </span>
                  <span className="mt-2 block text-sm leading-relaxed text-cocoa/75">
                    {family.desc}
                  </span>
                  <span className="mt-3 block text-xs font-semibold uppercase tracking-[0.2em] text-gold">
                    Explore <span aria-hidden="true">→</span>
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
