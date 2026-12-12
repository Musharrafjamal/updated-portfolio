import { projects } from "@/components/work/data";
import { projectCovers } from "./portfolio-media";

export const selectedProjects = projects.map((project, index) => ({
  ...project,
  number: String(index + 1).padStart(2, "0"),
  cover: projectCovers[project.slug],
  category: [
    "Education",
    "Finance",
    "Developer tools",
    "Car care",
    "E-commerce",
  ][index],
  shortDescription: [
    "Turn notes into practice questions and get AI feedback as you answer aloud.",
    "Match payouts to bank records and review discrepancies before posting.",
    "Schedule encrypted backups and move databases between servers.",
    "Book a certified mechanic to service your car at your doorstep.",
    "Shop organic millets, flours and oils sourced directly from farms.",
  ][index],
  highlights: [
    ["Voice-led active recall", "PDFs, notes & images", "Spaced repetition"],
    [
      "Daily reconciliation",
      "Human-approved ERP posting",
      "Audit trail & company memory",
    ],
    [
      "PostgreSQL & MongoDB",
      "Encrypted S3 / R2 storage",
      "Scheduled backups & restores",
    ],
    ["Doorstep servicing", "Web, iOS & Android", "Booking & service discovery"],
    [
      "Organic millet products",
      "Farm-to-table sourcing",
      "End-to-end e-commerce",
    ],
  ][index],
}));

export type SelectedProject = (typeof selectedProjects)[number];

export function projectName(project: SelectedProject) {
  return [project.title, project.titleAccent].filter(Boolean).join(" ");
}
