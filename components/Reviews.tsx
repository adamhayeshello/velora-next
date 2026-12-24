"use client";

import { useRef, type PointerEvent } from "react";
import Image from "next/image";
import { REVIEWS } from "../lib/products";

function Stars() {
  return (
    <p aria-label="Rated 5 out of 5 stars" className="tracking-[0.2em] text-gold">
      <span aria-hidden="true">★★★★★</span>
    </p>
  );
}

export default function Reviews() {
  const railRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ startX: number; startScroll: number; active: boolean }>({
    startX: 0,
    startScroll: 0,
    active: false,
  });

  const scrollByCard = (direction: 1 | -1) => {
    const rail = railRef.current;
    if (!rail) return;
    const card = rail.querySelector<HTMLElement>("[data-review-card]");
    const amount = card ? card.offsetWidth + 20 : rail.clientWidth * 0.8;
    rail.scrollBy({ left: direction * amount, behavior: "smooth" });
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const rail = railRef.current;
    if (!rail || e.pointerType !== "mouse") return;
    drag.current = {
      startX: e.clientX,
      startScroll: rail.scrollLeft,
      active: true,
    };
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rail = railRef.current;
    if (!rail || !drag.current.active) return;
    rail.scrollLeft =
      drag.current.startScroll - (e.clientX - drag.current.startX);
  };

  const endDrag = () => {
    drag.current.active = false;
  };

  // Insert the house bottle card after the second review.
  const items: Array<
    | { kind: "review"; review: (typeof REVIEWS)[number] }
    | { kind: "bottle" }
  > = [];
  REVIEWS.forEach((review, i) => {
    items.push({ kind: "review", review });
    if (i === 1) items.push({ kind: "bottle" });
  });

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="overflow-hidden py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">
              Worn &amp; Loved
            </p>
            <h2
              id="reviews-heading"
              className="mt-3 font-serif text-4xl leading-tight text-espresso sm:text-5xl"
            >
              Words from our wearers
            </h2>
            <p className="mt-4 leading-relaxed text-cocoa/80">
              Sample reviews shown for this concept store — drag or use the
              arrows to read them all.
            </p>
          </div>
          <div className="flex shrink-0 gap-2.5">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              aria-label="Previous reviews"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-sand bg-cream text-lg text-espresso transition hover:border-espresso hover:bg-espresso hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              aria-label="Next reviews"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-sand bg-cream text-lg text-espresso transition hover:border-espresso hover:bg-espresso hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </div>

      <div
        ref={railRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        className="mt-10 flex cursor-grab snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 active:cursor-grabbing [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:px-8 lg:px-[max(3rem,calc((100vw-80rem)/2+3rem))]"
      >
        {items.map((item, i) =>
          item.kind === "bottle" ? (
            <figure
              key="house-bottle"
              data-review-card
              className="relative w-[280px] shrink-0 snap-start overflow-hidden rounded-[2rem] bg-espresso sm:w-[340px]"
            >
              <div className="relative aspect-[4/5]">
                <Image
                  src="/images/hero-bottle.webp"
                  alt="The VÉLORA signature bottle"
                  fill
                  sizes="340px"
                  draggable={false}
                  className="select-none object-cover"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-espresso/85 via-espresso/10 to-transparent"
                />
                <figcaption className="absolute inset-x-0 bottom-0 p-6 text-cream">
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.28em] text-brass">
                    The Signature
                  </span>
                  <span className="mt-2 block font-serif text-2xl leading-snug">
                    One bottle, a hundred evenings remembered.
                  </span>
                </figcaption>
              </div>
            </figure>
          ) : (
            <figure
              key={`${item.review.who}-${i}`}
              data-review-card
              className="flex w-[280px] shrink-0 snap-start flex-col rounded-[2rem] border border-sand bg-cream p-7 sm:w-[340px]"
            >
              <Stars />
              <blockquote className="mt-5 flex-1 font-serif text-xl leading-relaxed text-espresso">
                “{item.review.text}”
              </blockquote>
              <figcaption className="mt-6 border-t border-champagne pt-4">
                <span className="block font-semibold text-espresso">
                  {item.review.who}
                </span>
                <span className="mt-0.5 block text-sm text-cocoa/65">
                  {item.review.meta}
                </span>
                <span className="mt-2 inline-block rounded-full bg-champagne/70 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-cocoa">
                  Sample review
                </span>
              </figcaption>
            </figure>
          ),
        )}
      </div>
    </section>
  );
}
