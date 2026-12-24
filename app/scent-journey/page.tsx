import type { Metadata } from "next";
import ScentJourney from "@/components/ScentJourney";
export const metadata: Metadata = { title: "Scent Journey", description: "Open the cap, press the nozzle, and watch notes, projection and longevity unfold from the first minute to the tenth hour." };
export default function Page() { return <ScentJourney />; }
