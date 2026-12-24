"use client";

import type { CSSProperties } from "react";

interface BottleProps {
  /** Liquid colour (hex). */
  color: string;
  /** Fragrance name shown on the label. */
  name: string;
  /** Optional engraving shown under the name. */
  engraving?: string;
  capOpen?: boolean;
  spraying?: boolean;
  /** Number of sprays so far — the liquid level drops slightly. */
  sprays?: number;
  onCap?: () => void;
  onNozzle?: () => void;
  /** Bottle width in px; height is ~1.9× this. */
  size?: number;
  className?: string;
}

const MIST_DOTS = Array.from({ length: 16 }, (_, i) => {
  const angle = -0.55 + (i % 8) * 0.16;
  const dist = 3.4 + ((i * 37) % 10) * 0.42;
  return {
    dx: `${Math.cos(angle) * dist}em`,
    dy: `${Math.sin(angle) * dist - 0.6}em`,
    size: 0.16 + ((i * 13) % 5) * 0.07,
    delay: (i % 5) * 55,
  };
});

/**
 * CSS-layered VÉLORA perfume bottle: cap, spray nozzle, brass collar,
 * glass body with coloured liquid and a cream label. Cap and nozzle become
 * real buttons (with aria-labels) when handlers are supplied.
 */
export default function Bottle({
  color,
  name,
  engraving,
  capOpen = false,
  spraying = false,
  sprays = 0,
  onCap,
  onNozzle,
  size = 180,
  className = "",
}: BottleProps) {
  const liquidLevel = Math.max(50, 86 - sprays * 1.6);

  const capVisual = (
    <span
      aria-hidden="true"
      className="block h-full w-full rounded-t-[0.45em] rounded-b-[0.18em] shadow-[inset_0_0.18em_0.3em_rgba(255,255,255,0.55),inset_0_-0.35em_0.5em_rgba(74,44,28,0.45),0_0.35em_0.7em_rgba(43,26,16,0.35)]"
      style={{
        background:
          "repeating-linear-gradient(90deg, rgba(43,26,16,0.16) 0 0.09em, transparent 0.09em 0.3em), linear-gradient(105deg, #8a5a24 0%, #d9ab63 32%, #f3ddae 50%, #c9974f 68%, #7c4f1e 100%)",
      }}
    />
  );

  const capStyle: CSSProperties = {
    transform: capOpen
      ? "translate(-138%, -16%) rotate(-27deg)"
      : "translate(-50%, 0) rotate(0deg)",
    transition: "transform 650ms cubic-bezier(0.34, 1.3, 0.5, 1)",
    transformOrigin: "50% 90%",
  };
  const capClasses =
    "absolute left-1/2 top-0 z-30 h-[3.4em] w-[3.7em] rounded-[0.45em] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory";

  const nozzleVisual = (
    <span aria-hidden="true" className="relative block h-full w-full">
      <span
        className="absolute left-1/2 top-1/2 block h-[1em] w-[1.9em] -translate-x-1/2 -translate-y-1/2 rounded-[0.22em] shadow-[inset_0_0.15em_0.25em_rgba(255,255,255,0.6),0_0.2em_0.4em_rgba(43,26,16,0.35)]"
        style={{
          background:
            "linear-gradient(105deg, #6e4519 0%, #c9974f 38%, #eed49e 55%, #a8742f 100%)",
        }}
      />
      <span className="absolute right-[0.28em] top-1/2 block h-[0.34em] w-[0.34em] -translate-y-1/2 rounded-full bg-espresso/80" />
    </span>
  );
  const nozzleClasses =
    "absolute left-1/2 top-[3.35em] z-20 h-[2.1em] w-[4.4em] -translate-x-1/2 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory";

  return (
    <div
      className={`relative select-none ${className}`}
      style={{ width: size, height: size * 1.9, fontSize: size / 10 }}
    >
      <style>{`
        @keyframes velora-mist-dot {
          0% { opacity: 0; transform: translate(0, 0) scale(0.5); }
          18% { opacity: 0.95; }
          100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(2.6); }
        }
        @keyframes velora-mist-cloud {
          0% { opacity: 0; transform: translate(0, 0) scale(0.35); }
          25% { opacity: 0.75; }
          100% { opacity: 0; transform: translate(3.6em, -1.1em) scale(1.9); }
        }
        @media (prefers-reduced-motion: reduce) {
          .velora-mist-dot, .velora-mist-cloud { animation: none !important; opacity: 0 !important; }
        }
      `}</style>

      {/* spray mist */}
      {spraying && (
        <div aria-hidden="true" className="pointer-events-none absolute left-[58%] top-[3.5em] z-40">
          <span
            className="velora-mist-cloud absolute block h-[2.6em] w-[2.6em] -translate-y-1/2 rounded-full blur-md"
            style={{
              background: `radial-gradient(circle, ${color}cc 0%, ${color}55 45%, transparent 72%)`,
              animation: "velora-mist-cloud 950ms ease-out forwards",
            }}
          />
          {MIST_DOTS.map((dot, i) => (
            <span
              key={i}
              className="velora-mist-dot absolute block rounded-full"
              style={
                {
                  width: `${dot.size}em`,
                  height: `${dot.size}em`,
                  background: `radial-gradient(circle, #fff8ea 0%, ${color} 70%, transparent 100%)`,
                  animation: `velora-mist-dot 900ms ease-out ${dot.delay}ms forwards`,
                  "--dx": dot.dx,
                  "--dy": dot.dy,
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* cap */}
      {onCap ? (
        <button
          type="button"
          onClick={onCap}
          aria-label={capOpen ? `Close the cap of ${name}` : `Open the cap of ${name}`}
          aria-pressed={capOpen}
          className={`${capClasses} cursor-pointer`}
          style={capStyle}
        >
          {capVisual}
        </button>
      ) : (
        <div aria-hidden="true" className={capClasses} style={capStyle}>
          {capVisual}
        </div>
      )}

      {/* nozzle */}
      {onNozzle ? (
        <button
          type="button"
          onClick={onNozzle}
          aria-label={`Spray ${name}`}
          className={`${nozzleClasses} cursor-pointer`}
        >
          {nozzleVisual}
        </button>
      ) : (
        <div aria-hidden="true" className={nozzleClasses}>
          {nozzleVisual}
        </div>
      )}

      {/* neck + brass collar */}
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-[4.55em] z-10 h-[1.25em] w-[3.1em] -translate-x-1/2 rounded-[0.22em] shadow-[inset_0_0.15em_0.25em_rgba(255,255,255,0.55),inset_0_-0.3em_0.4em_rgba(74,44,28,0.5)]"
        style={{
          background:
            "linear-gradient(105deg, #7c4f1e 0%, #c9974f 34%, #f0d9a4 52%, #b98a44 70%, #6e4519 100%)",
        }}
      />

      {/* glass body */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 top-[5.55em] overflow-hidden rounded-b-[1em] rounded-t-[1.5em] border border-white/50 shadow-[inset_0_0_0_0.12em_rgba(255,255,255,0.35),inset_-1.1em_0_1.8em_rgba(43,26,16,0.28),inset_1em_0_1.6em_rgba(255,255,255,0.4),0_1.6em_2.6em_rgba(43,26,16,0.35)]"
        style={{
          background:
            "linear-gradient(105deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.08) 30%, rgba(255,255,255,0) 55%, rgba(74,44,28,0.14) 100%)",
        }}
      >
        {/* liquid */}
        <div
          className="absolute inset-x-[0.35em] bottom-[0.4em] rounded-b-[0.8em] rounded-t-[0.5em]"
          style={{
            height: `${liquidLevel}%`,
            transition: "height 900ms ease",
            background: `linear-gradient(180deg, ${color}f2 0%, ${color} 42%, ${color} 100%)`,
            boxShadow: `inset 0 0.5em 0.9em rgba(255,255,255,0.45), inset -1em 0 1.6em rgba(43,26,16,0.35), inset 0.9em 0 1.4em rgba(255,255,255,0.28)`,
          }}
        />
        {/* liquid surface line */}
        <div
          className="absolute inset-x-[0.35em] h-[0.22em] rounded-full bg-white/50 blur-[1px]"
          style={{
            bottom: `calc(${liquidLevel}% + 0.3em)`,
            transition: "bottom 900ms ease",
          }}
        />
        {/* glass highlight */}
        <div className="absolute bottom-[6%] left-[9%] top-[5%] w-[13%] rounded-full bg-gradient-to-b from-white/70 via-white/25 to-transparent blur-[2px]" />
        <div className="absolute bottom-[10%] right-[7%] top-[14%] w-[6%] rounded-full bg-white/30 blur-[2px]" />
        {/* thick glass base */}
        <div className="absolute inset-x-0 bottom-0 h-[0.85em] bg-gradient-to-t from-white/45 to-transparent" />
      </div>

      {/* label */}
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-[10.1em] z-20 w-[7.6em] -translate-x-1/2 rounded-[0.28em] border border-gold/50 bg-cream/95 px-[0.7em] py-[0.85em] text-center shadow-[0_0.4em_0.9em_rgba(43,26,16,0.28)]"
      >
        <p className="font-serif text-[1.02em] font-semibold tracking-[0.32em] text-espresso">
          VÉLORA
        </p>
        <span className="mx-auto my-[0.45em] block h-px w-[2.2em] bg-gold/70" />
        <p className="font-serif text-[0.92em] italic leading-tight text-cocoa">{name}</p>
        {engraving ? (
          <p className="mt-[0.35em] truncate font-serif text-[0.72em] italic text-terracotta">
            {engraving}
          </p>
        ) : null}
        <p className="mt-[0.5em] text-[0.5em] font-medium uppercase tracking-[0.28em] text-cocoa/70">
          Eau de Parfum
        </p>
      </div>
    </div>
  );
}
