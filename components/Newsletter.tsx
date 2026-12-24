"use client";

import { useState } from "react";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Newsletter({
  className = "",
}: {
  className?: string;
}) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = email.trim();
    if (!value) {
      setError("Please enter your email address.");
      return;
    }
    if (!EMAIL_RE.test(value)) {
      setError("That email address does not look quite right — please check it and try again.");
      return;
    }
    setError("");
    setDone(true);
  };

  return (
    <section
      aria-labelledby="newsletter-heading"
      className={`bg-champagne/50 ${className}`}
    >
      <div className="mx-auto max-w-3xl px-5 py-16 text-center sm:px-6 sm:py-20">
        <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-gold">
          The VÉLORA Letter
        </p>
        <h2
          id="newsletter-heading"
          className="mt-3 font-serif text-[32px] leading-tight text-espresso sm:text-[40px]"
        >
          Letters from the atelier
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-[15px] leading-relaxed text-cocoa/80">
          New compositions, private previews and seasonal rituals — sent
          occasionally, written with care, and never shared with anyone else.
        </p>

        {done ? (
          <div
            role="status"
            className="mx-auto mt-8 max-w-md rounded-2xl border border-gold/50 bg-cream px-6 py-7"
          >
            <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-espresso text-champagne">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m4.5 12.5 5 5 10-11" />
              </svg>
            </span>
            <p className="mt-4 font-serif text-[22px] text-espresso">
              Welcome to the house
            </p>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-cocoa/75">
              Thank you for subscribing with{" "}
              <span className="font-medium text-espresso">{email.trim()}</span>.
              Your first letter is on its way.
            </p>
            <p className="mt-3 text-[11.5px] text-cocoa/55">
              Demo form — no email is stored or sent.
            </p>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="mx-auto mt-8 max-w-md">
            <div className="flex flex-col gap-3 sm:flex-row">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError("");
                }}
                placeholder="Your email address"
                autoComplete="email"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "newsletter-error" : undefined}
                className={`min-w-0 flex-1 rounded-full border bg-cream px-5 py-3.5 text-[14.5px] text-espresso placeholder:text-cocoa/50 focus:outline-none focus:ring-2 ${
                  error
                    ? "border-terracotta focus:border-terracotta focus:ring-terracotta/30"
                    : "border-sand focus:border-gold focus:ring-gold/40"
                }`}
              />
              <button
                type="submit"
                className="shrink-0 rounded-full bg-espresso px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-ivory transition hover:bg-terracotta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                Subscribe
              </button>
            </div>
            {error && (
              <p
                id="newsletter-error"
                role="alert"
                className="mt-3 text-[13px] font-medium text-terracotta"
              >
                {error}
              </p>
            )}
            <p className="mt-4 text-[11.5px] leading-relaxed text-cocoa/55">
              One letter a month, unsubscribe any time. Demo form — no email
              is stored or sent.
            </p>
          </form>
        )}
      </div>
    </section>
  );
}
