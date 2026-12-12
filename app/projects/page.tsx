import type { Metadata } from "next";
import ProjectGallery from "@/components/portfolio/ProjectGallery";
import { site } from "@/lib/site";

const title = "Selected work — Musharraf Jamal";
const description = "Explore the design and engineering behind Revizer, Greenloom, Snaplock, Mistribulao and Millet Fresh Field.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/projects" },
  openGraph: { title, description, url: "/projects", images: [site.socialImage] },
  twitter: { card: "summary_large_image", title, description, images: [site.socialImage] },
};

export default function ProjectsPage() {
  return (
    <main id="main-content" tabIndex={-1} className="portfolio">
      <ProjectGallery standalone />
    </main>
  );
}
