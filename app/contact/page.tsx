import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
export const metadata: Metadata = { title: "Contact" };
export default function Page() {
  return (
    <InfoPage title="Contact" eyebrow="We reply with care">
      <h2 className="mt-10 font-serif text-3xl">Concept store</h2><p className="mt-3 leading-8 text-espresso/75">VÉLORA is currently a concept/model store. No public phone, WhatsApp or email is listed yet — contact details will appear here at launch.</p>
<h2 className="mt-10 font-serif text-3xl">Orders</h2><p className="mt-3 leading-8 text-espresso/75">Checkout on this site is a labelled demo. No real order, payment or delivery is processed.</p>
    </InfoPage>
  );
}
