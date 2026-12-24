import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CollectionGrid from "@/components/CollectionGrid";
import { FAMILIES } from "@/lib/products";
export function generateStaticParams() { return FAMILIES.map((f) => ({ family: f.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ family: string }> }): Promise<Metadata> {
  const { family } = await params;
  const fam = FAMILIES.find((f) => f.slug === family);
  return { title: fam ? `${fam.name} Collection` : "Collection", description: fam?.desc };
}
export default async function FamilyPage({ params }: { params: Promise<{ family: string }> }) {
  const { family } = await params;
  const fam = FAMILIES.find((f) => f.slug === family);
  if (!fam) notFound();
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <p className="eyebrow text-gold">Collection</p>
      <h1 className="mt-3 font-serif text-5xl">{fam.name}</h1>
      <p className="mt-4 max-w-2xl text-espresso/70">{fam.desc}</p>
      <div className="mt-10"><CollectionGrid initialFamily={fam.name} /></div>
    </section>
  );
}
