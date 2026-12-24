import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
export const metadata: Metadata = { title: "Returns" };
export default function Page() {
  return (
    <InfoPage title="Returns" eyebrow="Easy returns">
      <h2 className="mt-10 font-serif text-3xl">Concept policy</h2><p className="mt-3 leading-8 text-espresso/75">Sealed, unopened bottles may be returned within 14 days under the concept policy. Engraved and opened bottles cannot be returned.</p>
<h2 className="mt-10 font-serif text-3xl">Demo note</h2><p className="mt-3 leading-8 text-espresso/75">As a concept store, no real returns are processed through this site yet.</p>
    </InfoPage>
  );
}
