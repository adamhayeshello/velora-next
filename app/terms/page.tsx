import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
export const metadata: Metadata = { title: "Terms" };
export default function Page() {
  return (
    <InfoPage title="Terms" eyebrow="Concept terms">
      <h2 className="mt-10 font-serif text-3xl">Concept store</h2><p className="mt-3 leading-8 text-espresso/75">VÉLORA on this site is a design and product concept. Prices, availability, reviews and policies are illustrative until launch.</p>
<h2 className="mt-10 font-serif text-3xl">Performance figures</h2><p className="mt-3 leading-8 text-espresso/75">Longevity, projection and sillage are educational estimates from researched profiles, not guaranteed measurements.</p>
    </InfoPage>
  );
}
