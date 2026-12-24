import type { Metadata } from "next";
import Families from "@/components/Families";
export const metadata: Metadata = { title: "Collections", description: "Explore VÉLORA scent families — Oud, Floral, Fresh, Amber and Musk." };
export default function CollectionsPage() {
  return (<section className="py-10"><div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"><p className="eyebrow text-gold">Collections</p><h1 className="mt-3 font-serif text-5xl">Begin with a feeling</h1></div><Families /></section>);
}
