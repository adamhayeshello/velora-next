"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Bottle from "./Bottle";
import ThreeMist from "./ThreeMist";
import Reveal from "./Reveal";
import {
  PRODUCTS,
  FAMILY_CURVES,
  TIME_STOPS,
  TIME_LABELS,
  bySlug,
  type Product,
} from "@/lib/products";
import { useStore } from "@/lib/store";

const firstNote = (notes: string) => notes.split(",")[0]?.trim() ?? notes;
const clamp100 = (v: number) => Math.min(100, Math.max(0, Math.round(v)));

/** Eleven feel stages, written from the product's first top/heart/base notes. */
function feelStages(p: Product): string[] {
  const top = firstNote(p.top);
  const heart = firstNote(p.heart);
  const base = firstNote(p.base);
  return [
    `Sealed and waiting. The ${top.toLowerCase()} opening is still inside the bottle — open the cap and spray to begin the journey.`,
    `The first mist lands: ${top} sparkles bright and immediate — this is how ${p.name} introduces itself.`,
    `${top} is in full bloom, with ${heart.toLowerCase()} just beginning to warm underneath.`,
    `The opening softens. ${heart} steps forward while ${top.toLowerCase()} keeps a fresh, lively edge.`,
    `Ten minutes in, ${heart.toLowerCase()} is the story now — rounded, warm and unmistakably ${p.name}.`,
    `Half an hour on skin: ${heart.toLowerCase()} deepens, and ${base.toLowerCase()} starts to anchor everything.`,
    `One hour in, heart and base are in balance — ${heart.toLowerCase()} resting over a bed of ${base.toLowerCase()}.`,
    `Three hours in, ${base.toLowerCase()} takes the lead. This is the trail people remember you by.`,
    `Six hours in, a close, warm aura of ${base.toLowerCase()} remains — intimate rather than loud.`,
    `Eight hours in, ${base.toLowerCase()} still lingers softly on skin and fabric.`,
    `Ten hours in, only a whisper of ${base.toLowerCase()} is left — the quiet signature of ${p.name}.`,
  ];
}

function Bar({
  label,
  detail,
  value,
  barClass,
}: {
  label: string;
  detail: string;
  value: number;
  barClass: string;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cocoa">
          {label}
        </p>
        <p className="truncate text-right text-xs italic text-cocoa/70">{detail}</p>
        <p className="w-10 shrink-0 text-right font-serif text-sm font-semibold text-espresso">
          {value}%
        </p>
      </div>
      <div
        className="mt-1.5 h-2 overflow-hidden rounded-full bg-champagne"
        role="progressbar"
        aria-label={`${label}: ${value} percent`}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`h-full rounded-full transition-[width] duration-700 ease-out ${barClass}`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

/**
 * Interactive scent journey: pick one of the eight fragrances, open the
 * cap, spray the nozzle, then travel a 0–10h timeline while note bars and
 * projection / sillage / longevity meters follow the family curve.
 */
export default function ScentJourney() {
  const { showToast } = useStore();
  const [slug, setSlug] = useState(PRODUCTS[0].slug);
  const [capOpen, setCapOpen] = useState(false);
  const [spraying, setSpraying] = useState(false);
  const [sprays, setSprays] = useState(0);
  const [stop, setStop] = useState(0);
  const [playing, setPlaying] = useState(false);
  const sprayTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const product = bySlug(slug) ?? PRODUCTS[0];
  const curve = FAMILY_CURVES[product.family] ?? FAMILY_CURVES.Amber;
  const feel = useMemo(() => feelStages(product), [product]);
  const sprayed = sprays > 0;
  const boost = sprayed ? 1 + Math.min(sprays - 1, 3) * 0.08 : 0;

  const noteBars = {
    top: sprayed ? clamp100(curve.top[stop]) : 0,
    heart: sprayed ? clamp100(curve.heart[stop]) : 0,
    base: sprayed ? clamp100(curve.base[stop]) : 0,
  };
  const meters = {
    projection: clamp100(curve.proj[stop] * boost),
    sillage: clamp100(curve.sillage[stop] * boost),
    longevity: sprayed
      ? clamp100(100 * (1 - TIME_STOPS[stop] / (product.longevityHours * 60)))
      : 0,
  };

  const spray = useCallback(() => {
    setSpraying(true);
    if (sprays === 0) {
      setStop(1);
      setPlaying(true);
    }
    setSprays((n) => n + 1);
    if (sprayTimer.current) clearTimeout(sprayTimer.current);
    sprayTimer.current = setTimeout(() => setSpraying(false), 950);
  }, [sprays]);

  const handleCap = useCallback(() => {
    setCapOpen((open) => {
      if (!open) showToast("Cap open — now tap the nozzle to spray");
      return !open;
    });
  }, [showToast]);

  const handleNozzle = useCallback(() => {
    if (!capOpen) {
      showToast("Open the cap first, then spray");
      return;
    }
    spray();
  }, [capOpen, showToast, spray]);

  const selectProduct = (next: string) => {
    setSlug(next);
    setCapOpen(false);
    setSpraying(false);
    setSprays(0);
    setStop(0);
    setPlaying(false);
  };

  const reset = () => {
    setStop(0);
    setSprays(0);
    setSpraying(false);
    setPlaying(false);
  };

  const togglePlay = () => {
    if (!sprayed) {
      // Start the whole ritual: open, spray, then let the clock run.
      setCapOpen(true);
      window.setTimeout(spray, 420);
      return;
    }
    if (stop >= TIME_STOPS.length - 1) setStop(0);
    setPlaying((p) => !p);
  };

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setStop((s) => {
        if (s >= TIME_STOPS.length - 1) {
          setPlaying(false);
          return s;
        }
        return s + 1;
      });
    }, 1500);
    return () => clearInterval(id);
  }, [playing]);

  useEffect(
    () => () => {
      if (sprayTimer.current) clearTimeout(sprayTimer.current);
    },
    [],
  );

  const controlBtn =
    "flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-gold/60 bg-cream text-base text-espresso transition hover:bg-champagne/60 disabled:cursor-not-allowed disabled:opacity-35 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold";

  return (
    <section id="journey" className="relative overflow-hidden bg-cream py-16 sm:py-24">
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 45% at 18% 30%, rgba(233,220,196,0.8) 0%, rgba(251,247,239,0) 65%), linear-gradient(180deg, #fbf7ef 0%, #f7efe3 100%)",
        }}
      />
      <div className="relative mx-auto w-full max-w-6xl px-5 sm:px-8">
        <Reveal className="text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-terracotta">
            Interactive · The Scent Journey
          </p>
          <h2 className="mx-auto mt-3 max-w-2xl font-serif text-[clamp(1.9rem,5vw,3.2rem)] font-medium leading-tight text-espresso">
            Try the bottle. <em className="italic text-gold">Follow the scent.</em>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-cocoa/85 sm:text-base">
            Open the cap, spray, then travel ten hours on skin — watch the
            opening fade, the heart bloom and the base settle in.
          </p>
        </Reveal>

        {/* scent selector */}
        <Reveal delay={80}>
          <div
            role="tablist"
            aria-label="Choose a fragrance"
            className="-mx-5 mt-10 flex snap-x gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0"
          >
            {PRODUCTS.map((p) => {
              const active = p.slug === slug;
              return (
                <button
                  key={p.slug}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => selectProduct(p.slug)}
                  className={`flex min-h-[48px] shrink-0 snap-start items-center gap-2.5 rounded-full border px-4 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                    active
                      ? "border-espresso bg-espresso text-cream shadow-lg shadow-espresso/25"
                      : "border-gold/50 bg-ivory/80 text-espresso hover:border-gold hover:bg-champagne/50"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/60 shadow-inner"
                    style={{ background: p.color }}
                  />
                  {p.name}
                </button>
              );
            })}
          </div>
        </Reveal>

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.15fr] lg:gap-10">
          {/* bottle stage */}
          <Reveal className="relative">
            <div className="relative overflow-hidden rounded-[2rem] border border-gold/35 bg-ivory/80 px-4 pb-6 pt-10 shadow-xl shadow-espresso/10">
              <ThreeMist
                className="absolute inset-0"
                intensity={spraying ? 1 : sprayed ? 0.55 : 0.35}
              />
              <div
                aria-hidden="true"
                className="absolute left-1/2 top-8 h-[78%] w-[72%] max-w-[340px] -translate-x-1/2 rounded-t-full border border-gold/40"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(233,220,196,0.85) 0%, rgba(233,220,196,0.1) 85%)",
                }}
              />
              <div className="relative flex justify-center">
                <Bottle
                  realistic={product.slug === "amber-hours"}
                  color={product.color}
                  name={product.name}
                  capOpen={capOpen}
                  spraying={spraying}
                  sprays={sprays}
                  onCap={handleCap}
                  onNozzle={handleNozzle}
                  size={product.slug === "amber-hours" ? 310 : 190}
                />
                {/* nozzle close-up detail, revealed once the cap is open */}
                {product.slug === "amber-hours" && (
                  <div
                    aria-hidden="true"
                    className="absolute right-1 top-1 hidden w-24 overflow-hidden rounded-2xl border border-gold/50 shadow-lg shadow-espresso/20 sm:block"
                    style={{
                      opacity: capOpen ? 1 : 0,
                      transform: capOpen ? "translateY(0) scale(1)" : "translateY(10px) scale(0.92)",
                      transition: "opacity 600ms ease, transform 700ms cubic-bezier(0.22, 1, 0.36, 1)",
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/images/amber-nozzle-real.webp" alt="" className="h-auto w-full" />
                    <p className="bg-cream/95 py-1 text-center text-[9px] font-semibold uppercase tracking-[0.18em] text-cocoa">
                      Fine-mist nozzle
                    </p>
                  </div>
                )}
              </div>
              <div
                aria-hidden="true"
                className="relative mx-auto -mt-3 h-6 w-56 rounded-[50%] bg-espresso/20 blur-lg"
              />

              <p className="relative mt-2 text-center font-serif text-xl text-espresso">
                {product.name}
                <span className="ml-2 align-middle text-[10px] font-sans font-semibold uppercase tracking-[0.22em] text-terracotta">
                  {product.family} · {product.concentration}
                </span>
              </p>
              <p className="relative mt-1 text-center text-sm italic text-cocoa/80">
                {product.notes}
              </p>

              <div className="relative mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleCap}
                  aria-pressed={capOpen}
                  className="inline-flex min-h-[48px] items-center rounded-full border border-gold/70 bg-cream px-5 text-sm font-semibold text-espresso transition hover:bg-champagne/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                  {capOpen ? "Close the Cap" : "Open the Cap"}
                </button>
                <button
                  type="button"
                  onClick={handleNozzle}
                  className="inline-flex min-h-[48px] items-center rounded-full bg-terracotta px-6 text-sm font-semibold text-cream shadow-lg shadow-terracotta/30 transition hover:bg-cocoa focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
                >
                  Spray{sprays > 0 ? ` · ${sprays}` : ""}
                </button>
              </div>
              <p className="relative mt-3 text-center text-xs text-cocoa/70" aria-live="polite">
                {!capOpen
                  ? "Tap the cap on the bottle to open it."
                  : sprays === 0
                    ? "Now tap the nozzle — or the Spray button."
                    : `${sprays} spray${sprays === 1 ? "" : "s"} applied. Extra sprays boost projection and sillage.`}
              </p>
            </div>
          </Reveal>

          {/* timeline + meters */}
          <Reveal delay={120}>
            <div className="rounded-[2rem] border border-gold/35 bg-ivory/80 p-5 shadow-xl shadow-espresso/10 sm:p-7">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-terracotta">
                    On skin
                  </p>
                  <p className="mt-1 font-serif text-4xl leading-none text-espresso">
                    {stop === 0 ? "0" : TIME_LABELS[stop]}
                    <span className="ml-2 text-base italic text-cocoa/70">
                      {stop === 0
                        ? "before the first spray"
                        : stop <= 4
                          ? "the opening"
                          : stop <= 6
                            ? "the heart"
                            : "the dry-down"}
                    </span>
                  </p>
                </div>
                <Link
                  href="/shop"
                  className="hidden shrink-0 text-sm font-semibold text-terracotta underline decoration-gold/60 underline-offset-4 transition hover:text-espresso sm:block"
                >
                  Shop {product.name}
                </Link>
              </div>

              <p className="mt-4 min-h-[4.5rem] font-serif text-lg italic leading-relaxed text-cocoa" aria-live="polite">
                {feel[stop]}
              </p>

              {/* controls */}
              <div className="mt-2 flex items-center gap-2.5">
                <button
                  type="button"
                  className={controlBtn}
                  onClick={() => setStop((s) => Math.max(0, s - 1))}
                  disabled={!sprayed || stop === 0}
                  aria-label="Previous time stop"
                >
                  <span aria-hidden="true">‹</span>
                </button>
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={playing ? "Pause the journey" : "Play the journey"}
                  aria-pressed={playing}
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-espresso text-lg text-cream shadow-lg shadow-espresso/30 transition hover:bg-cocoa focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
                >
                  <span aria-hidden="true">{playing ? "❚❚" : "▶"}</span>
                </button>
                <button
                  type="button"
                  className={controlBtn}
                  onClick={() => setStop((s) => Math.min(TIME_STOPS.length - 1, s + 1))}
                  disabled={!sprayed || stop === TIME_STOPS.length - 1}
                  aria-label="Next time stop"
                >
                  <span aria-hidden="true">›</span>
                </button>
                <button
                  type="button"
                  onClick={reset}
                  disabled={!sprayed && stop === 0}
                  className="ml-auto inline-flex min-h-[48px] items-center rounded-full border border-gold/60 bg-cream px-5 text-sm font-semibold text-espresso transition hover:bg-champagne/60 disabled:cursor-not-allowed disabled:opacity-35 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                  Reset
                </button>
              </div>

              {/* slider */}
              <label htmlFor="journey-time" className="sr-only">
                Time on skin
              </label>
              <input
                id="journey-time"
                type="range"
                min={0}
                max={TIME_STOPS.length - 1}
                step={1}
                value={stop}
                disabled={!sprayed}
                onChange={(e) => {
                  setStop(Number(e.target.value));
                  setPlaying(false);
                }}
                aria-valuetext={stop === 0 ? "Before spraying" : `${TIME_LABELS[stop]} on skin`}
                className="mt-4 h-11 w-full cursor-pointer accent-[#a85a32] disabled:cursor-not-allowed disabled:opacity-40"
              />
              <div aria-hidden="true" className="flex justify-between text-[10px] font-medium uppercase tracking-wider text-cocoa/60">
                {TIME_LABELS.map((label, i) => (
                  <span
                    key={label}
                    className={`${i % 2 === 1 ? "hidden sm:block" : ""} ${
                      i === stop ? "font-bold text-terracotta" : ""
                    }`}
                  >
                    {label}
                  </span>
                ))}
              </div>

              {/* note bars */}
              <div className="mt-7 space-y-4">
                <Bar label="Top" detail={product.top} value={noteBars.top} barClass="bg-gradient-to-r from-brass to-gold" />
                <Bar label="Heart" detail={product.heart} value={noteBars.heart} barClass="bg-gradient-to-r from-gold to-terracotta" />
                <Bar label="Base" detail={product.base} value={noteBars.base} barClass="bg-gradient-to-r from-terracotta to-cocoa" />
              </div>

              {/* meters */}
              <div className="mt-7 grid grid-cols-3 gap-3">
                {[
                  { label: "Projection", value: meters.projection },
                  { label: "Sillage", value: meters.sillage },
                  { label: "Longevity left", value: meters.longevity },
                ].map((meter) => (
                  <div
                    key={meter.label}
                    className="rounded-2xl border border-gold/35 bg-cream/80 px-3 py-3.5 text-center"
                  >
                    <p className="font-serif text-2xl font-semibold text-espresso">
                      {meter.value}
                      <span className="text-sm text-cocoa/60">%</span>
                    </p>
                    <div
                      className="mx-auto mt-2 h-1.5 overflow-hidden rounded-full bg-champagne"
                      role="progressbar"
                      aria-label={`${meter.label}: ${meter.value} percent`}
                      aria-valuenow={meter.value}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-brass to-terracotta transition-[width] duration-700 ease-out"
                        style={{ width: `${meter.value}%` }}
                      />
                    </div>
                    <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-cocoa/75">
                      {meter.label}
                    </p>
                  </div>
                ))}
              </div>

              <p className="mt-6 text-xs leading-relaxed text-cocoa/65">
                An illustrative journey based on reference note profiles for
                the {product.family.toLowerCase()} family. Skin, weather and
                spray count change how a fragrance wears — your dry-down will
                be your own. VÉLORA is a demo concept store.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
