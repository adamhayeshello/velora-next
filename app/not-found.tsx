import Link from "next/link";
export default function NotFound() {
  return (<section className="mx-auto max-w-2xl px-4 py-24 text-center"><p className="eyebrow text-gold">404</p><h1 className="mt-4 font-serif text-5xl">This scent has faded.</h1><p className="mt-4 text-espresso/70">The page you are looking for does not exist.</p><Link href="/" className="btn-primary mt-8">Return home</Link></section>);
}
