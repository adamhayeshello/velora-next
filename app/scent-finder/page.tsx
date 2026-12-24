import type { Metadata } from "next";
import Quiz from "@/components/Quiz";
export const metadata: Metadata = { title: "Scent Finder", description: "Answer six questions and let the sommelier match your signature fragrance." };
export default function Page() { return <Quiz />; }
