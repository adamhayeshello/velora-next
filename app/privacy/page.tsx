import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
export const metadata: Metadata = { title: "Privacy" };
export default function Page() {
  return (
    <InfoPage title="Privacy" eyebrow="Your data">
      <h2 className="mt-10 font-serif text-3xl">What this site stores</h2><p className="mt-3 leading-8 text-espresso/75">Cart and wishlist are stored only in your browser (localStorage). No account, no tracking cookies, no data is sent to a server by this concept site.</p>
<h2 className="mt-10 font-serif text-3xl">Forms</h2><p className="mt-3 leading-8 text-espresso/75">Newsletter, contact and checkout forms are demo-labelled and do not transmit personal data.</p>
    </InfoPage>
  );
}
