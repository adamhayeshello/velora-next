import type { Metadata } from "next";
import Atelier from "@/components/Atelier";
import GiftBuilder from "@/components/GiftBuilder";
export const metadata: Metadata = { title: "Atelier", description: "Engrave a name on your bottle and build a gift box of three discovery minis." };
export default function Page() { return (<><Atelier /><GiftBuilder /></>); }
