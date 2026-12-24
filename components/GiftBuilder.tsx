"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import {
  BOX_PRICE,
  MINI_PRICE,
  PRODUCTS,
  fmt,
} from "../lib/products";
import { useStore } from "../lib/store";

const SLOTS = 3;
const MAX_MESSAGE = 60;
const TOTAL = BOX_PRICE + SLOTS * MINI_PRICE;

export default function GiftBuilder() {
  const { add, showToast } = useStore();
  const [selected, setSelected] = useState<string[]>([]);
  const [message, setMessage] = useState("");

  const chosen = useMemo(
    () =>
      selected
        .map((slug) => PRODUCTS.find((p) => p.slug === slug))
        .filter((p): p is (typeof PRODUCTS)[number] => Boolean(p)),
    [selected],
  );
  const ready = selected.length === SLOTS;

  const toggle = (slug: string) => {
    setSelected((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= SLOTS) {
        showToast("Your box holds three minis — remove one to swap");
        return prev;
      }
      return [...prev, slug];
    });
  };

  const addBox = () => {
    if (!ready) return;
    const trimmed = message.trim();
    add({
      key: `gift-box-${[...selected].sort().join("-")}${
        trimmed ? `-${trimmed.toLowerCase()}` : ""
      }`,
      name: "VÉLORA Gift Box",
      detail: `3 minis · ${chosen.map((p) => p.name).join(", ")}${
        trimmed ? ` · Card: “${trimmed}”` : ""
      }`,
      price: TOTAL,
      img: "/images/gift-box.webp",
    });
  };

  return (
    <section
      id="gift-builder"
      aria-labelledby="gift-builder-heading"
      className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24"
    >
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">
          The Gift Box
        </p>
        <h2
          id="gift-builder-heading"
          className="mt-3 font-serif text-4xl leading-tight text-espresso sm:text-5xl"
        >
          Build a box of three
        </h2>
        <p className="mt-4 leading-relaxed text-cocoa/80">
          Choose any three 10 ml minis, add a handwritten card, and we will
          pack it in the VÉLORA gift box with ribbon — ready to give.
        </p>
      </div>

      <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1fr_380px] lg:gap-14">
        {/* Mini picker */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.25em] text-cocoa">
              1 · Choose three minis
            </h3>
            <p aria-live="polite" className="text-sm text-cocoa/70">
              {selected.length} of {SLOTS} chosen
            </p>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {PRODUCTS.map((p) => {
              const isChosen = selected.includes(p.slug);
              const slot = selected.indexOf(p.slug);
              return (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => toggle(p.slug)}
                  aria-pressed={isChosen}
                  aria-label={`${isChosen ? "Remove" : "Add"} ${p.name} mini`}
                  className={`group overflow-hidden rounded-3xl border text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                    isChosen
                      ? "border-espresso ring-2 ring-espresso/70"
                      : "border-sand hover:border-gold"
                  }`}
                >
                  <span className="relative block aspect-square bg-champagne">
                    <Image
                      src={p.img}
                      alt=""
                      fill
                      sizes="(min-width: 640px) 25vw, 50vw"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                    {isChosen ? (
                      <span className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-espresso font-serif text-sm text-cream">
                        {slot + 1}
                      </span>
                    ) : (
                      <span
                        aria-hidden="true"
                        className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-cream/90 text-lg leading-none text-espresso"
                      >
                        +
                      </span>
                    )}
                  </span>
                  <span className="block bg-cream px-3.5 py-3">
                    <span className="block truncate font-serif text-base leading-snug text-espresso">
                      {p.name}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-cocoa/65">
                      {p.notes}
                    </span>
                    <span className="mt-1.5 block text-sm tabular-nums text-cocoa">
                      10 ml · {fmt(MINI_PRICE)}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-8">
            <div className="flex items-baseline justify-between gap-4">
              <label
                htmlFor="gift-card-message"
                className="text-xs font-semibold uppercase tracking-[0.25em] text-cocoa"
              >
                2 · Your card message
              </label>
              <span
                aria-live="polite"
                className="shrink-0 text-xs tabular-nums text-cocoa/60"
              >
                {message.length}/{MAX_MESSAGE}
              </span>
            </div>
            <textarea
              id="gift-card-message"
              value={message}
              maxLength={MAX_MESSAGE}
              rows={2}
              onChange={(e) =>
                setMessage(e.target.value.slice(0, MAX_MESSAGE))
              }
              placeholder="e.g. For the woman who makes every day golden."
              className="mt-4 w-full resize-none rounded-2xl border border-sand bg-cream px-5 py-4 font-serif text-lg text-espresso placeholder:text-cocoa/40 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/40"
            />
          </div>
        </div>

        {/* Box summary */}
        <aside className="overflow-hidden rounded-[2rem] border border-sand bg-cream">
          <div className="relative aspect-[16/10] bg-champagne">
            <Image
              src="/images/gift-box.webp"
              alt="The VÉLORA gift box with ribbon"
              fill
              sizes="(min-width: 1024px) 380px, 100vw"
              className="object-cover"
            />
          </div>
          <div className="p-6">
            <h3 className="font-serif text-2xl text-espresso">Your box</h3>

            <ol className="mt-5 grid grid-cols-3 gap-3" aria-label="Chosen minis">
              {Array.from({ length: SLOTS }).map((_, i) => {
                const p = chosen[i];
                return (
                  <li key={i} className="text-center">
                    <span
                      className={`relative block aspect-[3/4] overflow-hidden rounded-t-[999px] rounded-b-2xl ${
                        p
                          ? "bg-champagne"
                          : "border-2 border-dashed border-sand bg-ivory"
                      }`}
                    >
                      {p ? (
                        <Image
                          src={p.img}
                          alt={p.name}
                          fill
                          sizes="120px"
                          className="object-cover"
                        />
                      ) : (
                        <span className="absolute inset-0 flex items-center justify-center font-serif text-xl text-sand">
                          {i + 1}
                        </span>
                      )}
                    </span>
                    <span className="mt-2 block truncate text-xs font-medium text-cocoa">
                      {p ? p.name : "Empty slot"}
                    </span>
                  </li>
                );
              })}
            </ol>

            <figure className="mt-6 rounded-2xl border border-champagne bg-ivory px-5 py-4 text-center">
              <figcaption className="text-[10px] font-semibold uppercase tracking-[0.3em] text-gold">
                VÉLORA · With love
              </figcaption>
              <blockquote className="mt-2 min-h-12 font-serif text-lg italic leading-snug text-espresso">
                {message.trim() || "Your words will appear here…"}
              </blockquote>
            </figure>

            <dl className="mt-6 space-y-2 text-sm text-cocoa">
              <div className="flex justify-between gap-4">
                <dt>Gift box, ribbon &amp; card</dt>
                <dd className="tabular-nums">{fmt(BOX_PRICE)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>Three minis · 10 ml each</dt>
                <dd className="tabular-nums">{fmt(SLOTS * MINI_PRICE)}</dd>
              </div>
              <div className="flex justify-between gap-4 border-t border-sand pt-3 font-serif text-xl text-espresso">
                <dt>Total</dt>
                <dd className="tabular-nums">{fmt(TOTAL)}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={addBox}
              disabled={!ready}
              className="mt-6 w-full rounded-full bg-terracotta px-7 py-4 text-sm font-semibold uppercase tracking-[0.18em] text-cream transition enabled:hover:bg-espresso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-cream disabled:cursor-not-allowed disabled:bg-sand disabled:text-cocoa/70"
            >
              {ready
                ? `Add Box to Bag — ${fmt(TOTAL)}`
                : `Choose ${SLOTS - selected.length} more ${
                    SLOTS - selected.length === 1 ? "mini" : "minis"
                  }`}
            </button>
            <p className="mt-3 text-center text-sm text-cocoa/65">
              Every box includes two complimentary samples.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
