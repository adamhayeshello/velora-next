import type { Metadata } from "next";
import CollectionGrid from "@/components/CollectionGrid";
export const metadata: Metadata = { title: "Shop", description: "Shop all eight VÉLORA fragrances — filter by family, season, concentration and price." };
export default async function ShopPage({ searchParams }: { searchParams: Promise<{ family?: string; q?: string }> }) {
  const { family, q } = await searchParams;
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <p className="eyebrow text-gold">The Collection</p>
      <h1 className="mt-3 font-serif text-5xl">Shop fragrances</h1>
      <p className="mt-4 max-w-2xl text-espresso/70">Concept pricing for the model store. Two samples travel with every order.</p>
      <div className="mt-10"><CollectionGrid initialFamily={family} initialQuery={q} /></div>
    </section>
  );
}
