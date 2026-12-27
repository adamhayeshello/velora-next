"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Bottle from "./Bottle";
import ThreeMist from "./ThreeMist";
import { PRODUCTS, fmt } from "@/lib/products";
import { useStore } from "@/lib/store";

const AMBER = PRODUCTS[0];
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

const STAGE_NAMES = ["The Signature", "The Notes", "Make It Yours"];

/**
 * Full-screen ivory hero in a 260vh scroll track with a sticky stage.
 * Scroll progress is read from the track's bounding rect every frame and
 * lerped in rAF, so it stays smooth and works when embedded. Styles are
 * written directly to refs (no re-render per frame); only the 01/03 stage
 * indicator uses state. Reduced motion renders the final stage statically.
 */
export default function Hero() {
  const { add, setCartOpen, toggleWish, wishlist } = useStore();
  const trackRef = useRef<HTMLElement | null>(null);
  const bottleRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const introRef = useRef<HTMLDivElement | null>(null);
  const chipsRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const hintRef = useRef<HTMLDivElement | null>(null);
  const fillsRef = useRef<Array<HTMLSpanElement | null>>([]);
  const [stage, setStage] = useState(1);
  const [capOpen, setCapOpen] = useState(false);
  const [spraying, setSpraying] = useState(false);
  const sprayedRef = useRef(false);
  const [reduced, setReduced] = useState(false);
  const wished = wishlist.includes(AMBER.slug);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const apply = (p: number) => {
      const desktop = window.innerWidth >= 768;
      const toNotes = seg(p, 0.16, 0.42);
      const toCard = seg(p, 0.62, 0.86);

      // Bottle framing: right → centre (larger) → right with the price card.
      const bx = desktop ? lerp(lerp(70, 50, toNotes), 73, toCard) : 50;
      const by = desktop
        ? lerp(lerp(54, 50, toNotes), 52, toCard)
        : lerp(lerp(77, 53, toNotes), 40, toCard);
      const bs = desktop
        ? lerp(lerp(0.95, 1.16, toNotes), 1.0, toCard)
        : lerp(lerp(0.58, 0.8, toNotes), 0.6, toCard);
      const rot = lerp(lerp(-2, 0, toNotes), 2, toCard);
      if (bottleRef.current) {
        bottleRef.current.style.left = `${bx}%`;
        bottleRef.current.style.top = `${by}%`;
        bottleRef.current.style.transform = `translate(-50%, -50%) scale(${bs}) rotate(${rot}deg)`;
      }

      // Headline dims while the notes take the stage, then returns.
      const dim = toNotes * (1 - toCard);
      if (headerRef.current) {
        headerRef.current.style.opacity = `${1 - dim * 0.82}`;
        const dy = -26 * dim;
        headerRef.current.style.transform = desktop
          ? `translateY(calc(-50% + ${dy}px))`
          : `translateY(${dy}px)`;
      }

      // Intro copy + CTAs leave after stage 1.
      const introOut = seg(p, 0.12, 0.32);
      if (introRef.current) {
        introRef.current.style.opacity = `${1 - introOut}`;
        introRef.current.style.transform = `translateY(${introOut * 18}px)`;
        introRef.current.style.visibility = introOut > 0.95 ? "hidden" : "visible";
        introRef.current.style.pointerEvents = introOut > 0.5 ? "none" : "auto";
      }

      // Note chips for stage 2.
      const chipsIn = seg(p, 0.36, 0.52) * (1 - seg(p, 0.6, 0.74));
      if (chipsRef.current) {
        chipsRef.current.style.opacity = `${chipsIn}`;
        chipsRef.current.style.transform = `translateY(${(1 - chipsIn) * 18}px)`;
        chipsRef.current.style.visibility = chipsIn < 0.03 ? "hidden" : "visible";
      }

      // Price card for stage 3.
      const cardIn = seg(p, 0.68, 0.88);
      if (cardRef.current) {
        cardRef.current.style.opacity = `${cardIn}`;
        cardRef.current.style.transform = `translateY(${(1 - cardIn) * 30}px)`;
        cardRef.current.style.visibility = cardIn < 0.03 ? "hidden" : "visible";
        cardRef.current.style.pointerEvents = cardIn > 0.6 ? "auto" : "none";
      }

      if (hintRef.current) {
        hintRef.current.style.opacity = `${1 - seg(p, 0.02, 0.14)}`;
      }

      fillsRef.current.forEach((fill, i) => {
        if (fill) fill.style.transform = `scaleX(${clamp01(p * 3 - i)})`;
      });

      // Cap opens as notes stage arrives; one spray burst, then cap closes for card stage.
      setCapOpen((prev) => { const v = p > 0.3 && p < 0.72; return prev === v ? prev : v; });
      if (p > 0.44 && p < 0.6 && !sprayedRef.current) { sprayedRef.current = true; setSpraying(true); setTimeout(() => setSpraying(false), 1100); }
      if (p < 0.2) sprayedRef.current = false;
      const nextStage = p < 0.34 ? 1 : p < 0.67 ? 2 : 3;
      setStage((prev) => (prev === nextStage ? prev : nextStage));
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setReduced(true);
      apply(1);
      const onResize = () => apply(1);
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    }

    let raf = 0;
    let current = -1;
    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0 },
    );
    io.observe(track);

    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible && current >= 0) return;
      const rect = track.getBoundingClientRect();
      const total = Math.max(1, track.offsetHeight - window.innerHeight);
      const target = clamp01(-rect.top / total);
      if (current < 0) current = target;
      current += (target - current) * 0.09;
      if (Math.abs(target - current) < 0.0004) current = target;
      apply(current);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  const addAmber = () => {
    add({
      key: `${AMBER.slug}-50`,
      name: AMBER.name,
      detail: `50 ml · ${AMBER.concentration}`,
      price: AMBER.prices[50],
      img: AMBER.img,
    });
    setCartOpen(true);
  };

  return (
    <section
      ref={trackRef}
      aria-label="VÉLORA — The Art of Fragrance"
      className={`relative bg-ivory ${reduced ? "h-[100svh]" : "h-[260vh]"}`}
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* backdrop */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 70% 55% at 72% 42%, rgba(233,220,196,0.95) 0%, rgba(247,239,227,0) 62%), radial-gradient(ellipse 55% 45% at 12% 85%, rgba(217,194,171,0.55) 0%, rgba(247,239,227,0) 65%), linear-gradient(180deg, #fbf7ef 0%, #f7efe3 55%, #f1e4cf 100%)",
          }}
        />
        <ThreeMist className="absolute inset-0" intensity={0.65} />

        {/* headline block */}
        <div
          ref={headerRef}
          className="absolute inset-x-0 top-20 z-20 px-5 text-center will-change-transform md:inset-x-auto md:left-[6vw] md:top-1/2 md:w-[min(560px,46vw)] md:px-0 md:text-left"
        >
          <p className="flex items-center justify-center gap-3 text-[11px] font-semibold uppercase tracking-[0.34em] text-terracotta md:justify-start">
            <span aria-hidden="true" className="hidden h-px w-10 bg-gold md:block" />
            The Art of Fragrance
          </p>
          <h1 className="mt-4 font-serif text-[clamp(2.15rem,8.5vw,5.1rem)] font-medium leading-[1.04] text-espresso">
            Scent. <em className="italic text-gold">Warmth.</em>
            <br />
            A Signature.
          </h1>

          <div ref={introRef} className="will-change-transform">
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-cocoa/85 sm:text-base md:mx-0">
              Eight compositions built around amber, oud, florals and musk —
              sprayed, worn and followed hour by hour, so you choose the one
              that becomes yours.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 md:justify-start">
              <Link
                href="/shop"
                className="inline-flex min-h-[48px] items-center rounded-full bg-espresso px-7 text-sm font-semibold tracking-wide text-cream shadow-lg shadow-espresso/25 transition hover:bg-cocoa focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
              >
                Shop the Collection
              </Link>
              <a
                href="#journey"
                className="inline-flex min-h-[48px] items-center rounded-full border border-gold/70 bg-cream/70 px-7 text-sm font-semibold tracking-wide text-espresso backdrop-blur transition hover:border-gold hover:bg-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
              >
                Try the Bottle
              </a>
            </div>
          </div>
        </div>

        {/* bottle stage */}
        <div
          ref={bottleRef}
          className="absolute z-10 w-[210px] will-change-transform"
          style={{ left: "50%", top: "71%", transform: "translate(-50%, -50%) scale(0.64)" }}
        >
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 h-[112%] w-[168%] -translate-x-1/2 -translate-y-1/2 rounded-t-full border border-gold/40"
            style={{
              background:
                "linear-gradient(180deg, rgba(233,220,196,0.75) 0%, rgba(233,220,196,0.12) 78%, rgba(233,220,196,0) 100%)",
            }}
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-7 left-1/2 h-8 w-[130%] -translate-x-1/2 rounded-[50%] bg-espresso/25 blur-xl"
          />
          <div className="relative flex justify-center">
            {/* Photorealistic 3D bottle: tilt follows pointer, parallax
                glow/shadow, floating, cap/spray state photos crossfade
                with the scroll stages. */}
            <Bottle
              realistic
              color={AMBER.color}
              name={AMBER.name}
              size={385}
              capOpen={capOpen}
              spraying={spraying}
            />
          </div>
        </div>

        {/* stage 2 note chips */}
        <div
          ref={chipsRef}
          aria-hidden="true"
          className="absolute inset-x-0 bottom-[15%] z-20 flex flex-wrap items-stretch justify-center gap-2 px-4 opacity-0 will-change-transform md:bottom-[13%]"
          style={{ visibility: "hidden" }}
        >
          {[
            { label: "Opens", value: "Mandarin · Cypress" },
            { label: "Heart", value: "Caramel · Jasmine" },
            { label: "Dries Down", value: "Musk · Sandalwood" },
          ].map((chip) => (
            <div
              key={chip.label}
              className="rounded-2xl border border-gold/40 bg-cream/85 px-4 py-2.5 text-center shadow-md shadow-espresso/10 backdrop-blur"
            >
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-terracotta">
                {chip.label}
              </p>
              <p className="mt-0.5 font-serif text-sm italic text-espresso sm:text-base">
                {chip.value}
              </p>
            </div>
          ))}
        </div>

        {/* stage 3 price card */}
        <div
          ref={cardRef}
          className="absolute inset-x-4 bottom-[4.75rem] z-20 opacity-0 will-change-transform sm:inset-x-auto sm:left-[6vw] sm:w-[380px] md:bottom-[11%]"
          style={{ visibility: "hidden", pointerEvents: "none" }}
        >
          <div className="rounded-3xl border border-gold/40 bg-cream/90 p-5 shadow-xl shadow-espresso/15 backdrop-blur sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-terracotta">
                  {AMBER.badge} · {AMBER.family}
                </p>
                <h2 className="mt-1 font-serif text-2xl text-espresso">{AMBER.name}</h2>
                <p className="mt-1 text-sm text-cocoa/80">{AMBER.notes}</p>
              </div>
              <button
                type="button"
                onClick={() => toggleWish(AMBER.slug)}
                aria-label={wished ? `Remove ${AMBER.name} from wishlist` : `Save ${AMBER.name} to wishlist`}
                aria-pressed={wished}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/50 text-lg text-terracotta transition hover:bg-champagne/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                <span aria-hidden="true">{wished ? "♥" : "♡"}</span>
              </button>
            </div>
            <p className="mt-3 flex items-baseline gap-2">
              <span className="font-serif text-2xl font-semibold text-espresso">
                {fmt(AMBER.prices[50])}
              </span>
              <span className="text-xs uppercase tracking-wider text-cocoa/70">
                50 ml · demo price
              </span>
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={addAmber}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-full bg-espresso px-5 text-sm font-semibold text-cream transition hover:bg-cocoa focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
              >
                Add to Bag
              </button>
              <a
                href="#journey"
                className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-full border border-gold/70 px-5 text-sm font-semibold text-espresso transition hover:bg-champagne/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
              >
                Try the Bottle
              </a>
            </div>
          </div>
        </div>

        {/* scroll hint */}
        <div
          ref={hintRef}
          aria-hidden="true"
          className="absolute bottom-6 right-5 z-20 hidden items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.28em] text-cocoa/70 md:flex"
        >
          Scroll
          <span className="block h-8 w-px animate-pulse bg-gold" />
        </div>

        {/* progress 01/03 */}
        <div className="absolute bottom-5 left-5 z-20 flex items-center gap-3 md:bottom-8 md:left-[6vw]">
          <span className="font-serif text-sm text-espresso">
            0{stage}
            <span className="text-cocoa/60"> / 03</span>
          </span>
          <span className="hidden text-[10px] font-semibold uppercase tracking-[0.24em] text-cocoa/70 sm:block">
            {STAGE_NAMES[stage - 1]}
          </span>
          <div className="flex gap-1.5" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <span key={i} className="block h-[3px] w-10 overflow-hidden rounded-full bg-sand/70">
                <span
                  ref={(el) => {
                    fillsRef.current[i] = el;
                  }}
                  className="block h-full w-full origin-left rounded-full bg-gold"
                  style={{ transform: "scaleX(0)" }}
                />
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
