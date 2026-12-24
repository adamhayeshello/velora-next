import type { ReactNode } from "react";

interface InfoPageProps {
  title: string;
  eyebrow?: string;
  children: ReactNode;
}

export default function InfoPage({ title, eyebrow, children }: InfoPageProps) {
  return (
    <main className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8 sm:py-20 lg:px-12">
      <header className="mx-auto max-w-3xl text-center">
        {eyebrow ? (
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-gold">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="mt-4 font-serif text-4xl leading-tight text-espresso sm:text-5xl lg:text-6xl">
          {title}
        </h1>
        <div
          aria-hidden="true"
          className="mx-auto mt-7 flex items-center justify-center gap-3"
        >
          <span className="h-px w-12 bg-sand" />
          <span className="text-gold">✦</span>
          <span className="h-px w-12 bg-sand" />
        </div>
      </header>

      <article
        className={[
          "mx-auto mt-12 max-w-3xl text-cocoa",
          "[&_h2]:mt-12 [&_h2]:font-serif [&_h2]:text-3xl [&_h2]:leading-tight [&_h2]:text-espresso",
          "[&_h3]:mt-9 [&_h3]:font-serif [&_h3]:text-2xl [&_h3]:leading-snug [&_h3]:text-espresso",
          "[&_p]:mt-4 [&_p]:leading-[1.85]",
          "[&_ul]:mt-4 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6 [&_ul]:leading-relaxed",
          "[&_ol]:mt-4 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6 [&_ol]:leading-relaxed",
          "[&_a]:font-medium [&_a]:text-terracotta [&_a]:underline [&_a]:decoration-gold/60 [&_a]:underline-offset-4 hover:[&_a]:text-espresso",
          "[&_strong]:font-semibold [&_strong]:text-espresso",
          "[&_blockquote]:mt-8 [&_blockquote]:border-l-2 [&_blockquote]:border-gold [&_blockquote]:pl-6 [&_blockquote]:font-serif [&_blockquote]:text-2xl [&_blockquote]:italic [&_blockquote]:leading-snug [&_blockquote]:text-espresso",
          "[&_table]:mt-6 [&_table]:w-full [&_table]:border-collapse [&_table]:text-sm",
          "[&_th]:border-b [&_th]:border-sand [&_th]:py-3 [&_th]:pr-4 [&_th]:text-left [&_th]:font-semibold [&_th]:text-espresso",
          "[&_td]:border-b [&_td]:border-champagne [&_td]:py-3 [&_td]:pr-4 [&_td]:align-top",
          "[&>*:first-child]:mt-0",
        ].join(" ")}
      >
        {children}
      </article>
    </main>
  );
}
