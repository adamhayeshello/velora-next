import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
export const metadata: Metadata = { title: "Questions" };
export default function Page() {
  return (
    <InfoPage title="Questions" eyebrow="FAQ">
      <h2 className="mt-10 font-serif text-3xl">How long does a fragrance last?</h2><p className="mt-3 leading-8 text-espresso/75">It varies by composition — from roughly 6–8 hours for fresh profiles to 12+ hours for oud attar profiles. Each product page shows its reference profile, labelled illustrative.</p>
<h2 className="mt-10 font-serif text-3xl">Can I personalise a bottle?</h2><p className="mt-3 leading-8 text-espresso/75">Yes. Engraving is available in the Atelier for Rs 750, up to 12 characters. Engraved bottles cannot be returned.</p>
<h2 className="mt-10 font-serif text-3xl">What sizes are available?</h2><p className="mt-3 leading-8 text-espresso/75">30 ml, 50 ml and 100 ml, plus 10 ml discovery minis in the gift box.</p>
<h2 className="mt-10 font-serif text-3xl">Is this a real store?</h2><p className="mt-3 leading-8 text-espresso/75">This is a concept store with demo pricing and demo checkout. No payment is taken.</p>
    </InfoPage>
  );
}
