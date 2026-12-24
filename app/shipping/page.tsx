import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
export const metadata: Metadata = { title: "Shipping" };
export default function Page() {
  return (
    <InfoPage title="Shipping" eyebrow="Delivery">
      <h2 className="mt-10 font-serif text-3xl">Concept policy</h2><p className="mt-3 leading-8 text-espresso/75">Complimentary delivery on orders over Rs 10,000; otherwise Rs 350. Cash on delivery is shown as a concept option.</p>
<h2 className="mt-10 font-serif text-3xl">Samples</h2><p className="mt-3 leading-8 text-espresso/75">Two samples travel with every order in the concept model.</p>
    </InfoPage>
  );
}
