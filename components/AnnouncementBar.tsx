"use client";

import { useEffect, useState } from "react";
import { FREE_DELIVERY_OVER, fmt } from "@/lib/products";

const MESSAGES = [
  `Complimentary delivery on orders over ${fmt(FREE_DELIVERY_OVER)}`,
  "Two samples with every order",
  "Cash on delivery, anywhere in Pakistan",
];

export default function AnnouncementBar() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(
      () => setIndex((i) => (i + 1) % MESSAGES.length),
      4500,
    );
    return () => clearInterval(id);
  }, [paused]);

  const step = (dir: 1 | -1) =>
    setIndex((i) => (i + dir + MESSAGES.length) % MESSAGES.length);

  return (
    <div
      className="relative z-40 bg-espresso text-ivory"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="mx-auto flex h-9 max-w-7xl items-center justify-between px-2 sm:px-6">
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="Previous announcement"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-champagne transition hover:bg-white/10 hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>

        <div className="relative h-full min-w-0 flex-1" aria-live="polite">
          {MESSAGES.map((msg, i) => (
            <p
              key={msg}
              aria-hidden={i !== index}
              className={`absolute inset-0 flex items-center justify-center truncate px-2 text-center text-[10px] font-medium uppercase tracking-[0.18em] transition-opacity duration-500 sm:text-[11px] ${
                i === index ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              {msg}
            </p>
          ))}
        </div>

        <button
          type="button"
          onClick={() => step(1)}
          aria-label="Next announcement"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-champagne transition hover:bg-white/10 hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
