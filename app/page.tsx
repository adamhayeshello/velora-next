import Image from "next/image";
import Link from "next/link";
import Atelier from "@/components/Atelier";
import CollectionGrid from "@/components/CollectionGrid";
import Families from "@/components/Families";

import Hero from "@/components/Hero";
import Newsletter from "@/components/Newsletter";

import Reveal from "@/components/Reveal";

import ScentJourney from "@/components/ScentJourney";
import TopShelf from "@/components/TopShelf";
import dynamic from "next/dynamic";

const Quiz = dynamic(() => import("@/components/Quiz"));
const GiftBuilder = dynamic(() => import("@/components/GiftBuilder"));
const Reviews = dynamic(() => import("@/components/Reviews"));

export default function HomePage() {
  return (
    <>
      <Hero />
      <div className="overflow-hidden bg-espresso py-3 text-ivory" aria-hidden="true">
        <div className="marquee-track flex w-max gap-10 whitespace-nowrap font-serif text-lg italic">
          {Array.from({ length: 2 }).map((_, i) => (
            <span key={i} className="flex gap-10">
              {["Amber", "Oud", "Jasmine", "Neroli", "Musk", "Saffron", "Vanilla", "Bergamot"].map((n) => (
                <span key={n}>{n} <span className="text-brass">✦</span></span>
              ))}
            </span>
          ))}
        </div>
      </div>
      <ScentJourney />
      <Atelier />
      <Families />
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Reveal>
          <p className="eyebrow text-gold">The Collection</p>
          <h2 className="mt-3 font-serif text-4xl sm:text-5xl">Eight ways to be remembered</h2>
          <p className="mt-4 max-w-2xl text-espresso/70">Every VÉLORA fragrance is composed in small batches and finished with a brushed-gold cap. Concept pricing shown for the model store.</p>
        </Reveal>
        <div className="mt-10"><CollectionGrid /></div>
        <div className="mt-10 text-center"><Link href="/shop" className="btn-outline">View all fragrances</Link></div>
      </section>
      <TopShelf />
      <Quiz />
      <GiftBuilder />
      <Reviews />
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
        <Reveal>
          <p className="eyebrow text-gold">The Brand</p>
          <h2 className="mt-3 font-serif text-4xl sm:text-5xl">An identity, composed</h2>
          <p className="mt-5 leading-8 text-espresso/70">VÉLORA is built like its fragrances — warm, deliberate, and unmistakable at a glance. A tall amber bottle, a cream label, a brushed-gold cap. The box carries a deep-brown band; the bag and card repeat the wordmark in quiet serif capitals.</p>
          <Link href="/story" className="btn-primary mt-8">Our story</Link>
        </Reveal>
        <Reveal>
          <Image src="/images/brand.webp" alt="VÉLORA bottle with gift box and bag" width={1100} height={733} sizes="(min-width: 1024px) 50vw, 100vw" className="w-full rounded-sm object-cover shadow-2xl" />
        </Reveal>
      </section>
      <Newsletter />
    </>
  );
}
