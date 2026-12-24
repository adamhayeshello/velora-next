import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
export const metadata: Metadata = { title: "Our Story" };
export default function Page() {
  return (
    <InfoPage title="Our Story" eyebrow="The Brand">
      <h2 className="mt-10 font-serif text-3xl">Composed, not manufactured</h2><p className="mt-3 leading-8 text-espresso/75">VÉLORA began with a simple frustration: fragrance chosen from a shelf, sprayed once, and forgotten. We wanted the opposite — a house where you watch a scent live on skin, minute by minute, before you commit to a bottle.</p>
<h2 className="mt-10 font-serif text-3xl">Small batches, honest notes</h2><p className="mt-3 leading-8 text-espresso/75">Each composition starts from researched note structures and performance profiles, then is finished under our own names, bottles and art direction. Longevity and projection figures are labelled illustrative, because skin, climate and application change everything.</p>
<h2 className="mt-10 font-serif text-3xl">The ritual</h2><p className="mt-3 leading-8 text-espresso/75">Cap, nozzle, mist, minutes. The travelling bottle on this site is our ritual made visible — the same bottle from hero to journey to atelier, because a signature should follow you.</p>
    </InfoPage>
  );
}
