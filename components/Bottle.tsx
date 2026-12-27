"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import Image from "next/image";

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
  /** Photorealistic Amber Hours state images with 3D tilt (hero/journey). */
  realistic?: boolean;
}

/**
 * FINAL bottle approach (decided 2026-12-27 after comparing layered PNG,
 * 360 spin, GLB, Three.js, Blender, video and Babylon):
 * layered photorealistic parts — body, cap and nozzle are separate
 * transparent images (about 122 KB total, so the hero stays fast).
 * The cap physically lifts off and rests beside the bottle, the nozzle
 * sprays gold mist particles on canvas, and the whole bottle floats
 * with a pointer-follow 3D tilt over parallax glow + shadow.
 * True 3D (GLB) is reserved for the product page, loaded on demand.
 */
function RealBottle({ name, capOpen, spraying, onCap, onNozzle, size, className }: BottleProps & { size: number }) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!spraying) return;
    const cv = canvasRef.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    type P = { x: number; y: number; vx: number; vy: number; r: number; life: number; decay: number };
    const parts: P[] = Array.from({ length: 260 }, () => {
      const a = (Math.random() - 0.5) * 0.85;
      const sp = 3.2 + Math.random() * 6.5;
      return {
        x: 350, y: 150,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.4,
        r: 0.8 + Math.random() * 2.6, life: 1,
        decay: 0.008 + Math.random() * 0.014,
      };
    });
    let raf = 0;
    const tick = () => {
      ctx.clearRect(0, 0, 700, 760);
      let alive = false;
      for (const pt of parts) {
        if (pt.life <= 0) continue;
        alive = true;
        pt.x += pt.vx; pt.y += pt.vy;
        pt.vx *= 0.965; pt.vy = pt.vy * 0.965 - 0.012;
        pt.life -= pt.decay;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r * (2 - pt.life), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(185,138,62,${0.5 * Math.max(pt.life, 0)})`;
        ctx.fill();
      }
      if (alive) raf = requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, 700, 760);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [spraying]);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: px, y: py });
  };

  const layer = "absolute select-none";
  const dropShadow = "drop-shadow(0 18px 22px rgba(74,52,20,0.18))";

  return (
    <div
      ref={wrapRef}
      onPointerMove={onMove}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      className={`relative select-none ${className ?? ""}`}
      style={{ width: size, height: size * (760 / 700) * 1.12, perspective: 1100 }}
      role="img"
      aria-label={`VÉLORA ${name} bottle${capOpen ? ", cap open" : ""}`}
    >
      {/* parallax glow layer */}
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-[46%] h-[72%] w-[86%] rounded-full blur-3xl"
        style={{
          background: "radial-gradient(circle, rgba(217,171,99,0.55) 0%, rgba(217,171,99,0) 68%)",
          transform: `translate(calc(-50% + ${tilt.x * -26}px), calc(-50% + ${tilt.y * -18}px))`,
          transition: "transform 300ms ease-out",
        }}
      />
      {/* parallax ground shadow */}
      <div
        aria-hidden="true"
        className="absolute bottom-[1%] left-1/2 h-[5%] w-[72%] rounded-[50%] bg-espresso/30 blur-xl"
        style={{
          transform: `translateX(calc(-50% + ${tilt.x * 22}px)) scaleX(${1 - Math.abs(tilt.x) * 0.12})`,
          transition: "transform 300ms ease-out",
        }}
      />
      {/* 3D tilt + floating layered bottle */}
      <div
        className="absolute inset-0"
        style={{
          transform: `rotateY(${tilt.x * 16}deg) rotateX(${tilt.y * -9}deg)`,
          transformStyle: "preserve-3d",
          transition: "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <div className="absolute inset-0" style={{ transform: "translateZ(46px) scale(1.38)", transformOrigin: "50% 58%" }}><div className="product-float absolute inset-0">
          <Image
            src="/images/hero/nozzle.webp"
            alt=""
            aria-hidden="true"
            width={152}
            height={122}
            sizes={`${Math.round(size * 0.11)}px`}
            className={layer}
            style={{ left: "44.571%", top: "17.763%", width: "10.857%", height: "auto", zIndex: 2, filter: dropShadow }}
          />
          <Image
            src="/images/hero/body.webp"
            alt=""
            aria-hidden="true"
            width={752}
            height={1168}
            priority
            sizes={`${Math.round(size * 0.54)}px`}
            className={layer}
            style={{ left: "23.214%", top: "17.105%", width: "53.714%", height: "auto", zIndex: 3, filter: dropShadow }}
          />
          <Image
            src="/images/hero/cap.webp"
            alt=""
            aria-hidden="true"
            width={366}
            height={415}
            priority
            sizes={`${Math.round(size * 0.26)}px`}
            className={layer}
            style={{
              left: "37.143%", top: "4.934%", width: "26.143%", height: "auto", zIndex: 4,
              filter: dropShadow,
              transform: capOpen ? "translate(-128%, 34%) rotate(-14deg)" : "translate(0, 0) rotate(0deg)",
              transition: "transform 900ms cubic-bezier(0.34, 1.3, 0.4, 1)",
            }}
          />
          <canvas
            ref={canvasRef}
            width={700}
            height={760}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
            style={{ zIndex: 6 }}
          />
        </div></div>
      </div>

      {/* tap targets: cap (closed) / nozzle + resting cap (open) */}
      {onCap && !capOpen && (
        <button type="button" onClick={onCap} aria-label={`Open the cap of ${name}`} aria-pressed={false}
          className="absolute left-[31%] top-[0%] z-20 h-[20%] w-[38%] cursor-pointer rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-gold" />
      )}
      {onNozzle && capOpen && (
        <button type="button" onClick={onNozzle} aria-label={`Spray ${name}`}
          className="absolute left-[40%] top-[16%] z-20 h-[14%] w-[20%] cursor-pointer rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-gold" />
      )}
      {onCap && capOpen && (
        <button type="button" onClick={onCap} aria-label={`Close the cap of ${name}`} aria-pressed={true}
          className="absolute left-[0%] top-[0%] z-20 h-[22%] w-[24%] cursor-pointer rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-gold" />
      )}
    </div>
  );
}

const MIST_DOTS = Array.from({ length: 42 }, (_, i) => {
  const angle = -0.62 + (i % 14) * 0.095;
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
  realistic = false,
}: BottleProps) {
  if (realistic) {
    return (
      <RealBottle
        color={color}
        name={name}
        capOpen={capOpen}
        spraying={spraying}
        onCap={onCap}
        onNozzle={onNozzle}
        size={size}
        className={className}
      />
    );
  }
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
    /* Open: cap lifts off and sits upright on the surface beside the
       bottle base (bottom-right). Clicking it there closes it again. */
    transform: capOpen
      ? "translate(calc(-50% + 3.55em), 14.45em) rotate(0deg)"
      : "translate(-50%, 0) rotate(0deg)",
    transition: "transform 850ms cubic-bezier(0.34, 1.15, 0.4, 1)",
    transformOrigin: "50% 90%",
  };
  const capClasses =
    "absolute left-1/2 top-0 z-30 h-[4.35em] w-[3.7em] rounded-[0.45em] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory";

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
    "absolute left-1/2 top-[3.35em] z-20 h-[2.1em] w-[4.4em] rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory";
  const nozzleStyle: CSSProperties = {
    transform: `translateX(-50%) translateY(${spraying ? "0.32em" : "0"})`,
    transition: "transform 140ms ease-out",
  };

  return (
    <div
      className={`product-float relative select-none ${className}`}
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

      {/* ground shadow where the open cap sits */}
      <div aria-hidden="true" className="absolute bottom-[-0.15em] right-[-1.6em] z-0 h-[0.7em] w-[4.6em] rounded-full bg-espresso/25 blur-md transition-opacity duration-700" style={{ opacity: capOpen ? 1 : 0 }} />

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
          style={nozzleStyle}
        >
          {nozzleVisual}
        </button>
      ) : (
        <div aria-hidden="true" className={nozzleClasses} style={nozzleStyle}>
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
            background: `linear-gradient(100deg, rgba(255,255,255,0.38) 0%, transparent 26%, rgba(0,0,0,0.22) 78%, rgba(0,0,0,0.38) 100%), linear-gradient(180deg, ${color}f2 0%, ${color} 42%, ${color} 100%)`,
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
        <div className="absolute bottom-[4%] left-[3%] top-[3%] w-[2.5%] rounded-full bg-white/60 blur-[1px]" />
        <div className="absolute bottom-[4%] right-[2.5%] top-[3%] w-[2%] rounded-full bg-white/40 blur-[1px]" />
        <div className="absolute inset-x-[6%] top-[2%] h-[3%] rounded-full bg-white/50 blur-[3px]" />
        {/* thick glass base */}
        <div className="absolute inset-x-0 bottom-0 h-[0.85em] bg-gradient-to-t from-white/45 to-transparent" />
      </div>

      {/* label */}
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-[10.1em] z-20 w-[7.6em] -translate-x-1/2 rounded-[0.28em] border border-gold/50 px-[0.7em] py-[0.85em] text-center shadow-[0_0.4em_0.9em_rgba(43,26,16,0.28),inset_0_0_1.2em_rgba(185,138,68,0.18)]" style={{ background: "linear-gradient(105deg,#fffaf0 0%,#f7efe3 45%,#efe0c8 100%)" }}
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
