"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (<section className="mx-auto max-w-2xl px-4 py-24 text-center"><p className="eyebrow text-gold">Something went wrong</p><h1 className="mt-4 font-serif text-5xl">A note out of place.</h1><button onClick={reset} className="btn-primary mt-8">Try again</button></section>);
}
