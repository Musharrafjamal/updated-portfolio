import { notFound } from "next/navigation";
import Portfolio from "@/components/portfolio/Portfolio";
import HeroStudy from "../HeroStudy";

export const metadata = { robots: { index: false, follow: false } };

export default function Preview({ params }: { params: { concept: string } }) {
  const { concept } = params;
  if (
    concept !== "journal" &&
    concept !== "cinema" &&
    concept !== "keys" &&
    concept !== "prints"
  )
    notFound();
  return <Portfolio intro={<HeroStudy concept={concept} />} />;
}
