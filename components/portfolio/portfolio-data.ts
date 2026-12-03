import {
  BookOpen, DatabaseBackup, Folder,
  Scale, Wheat, Wrench, type LucideIcon,
} from "lucide-react";
import { projects } from "@/components/work/data";
import { projectCovers } from "./portfolio-media";

const projectIcons: Record<string, LucideIcon> = {
  revizer: BookOpen,
  greenloom: Scale,
  snaplock: DatabaseBackup,
  mistribulao: Wrench,
  millet: Wheat,
};

export const selectedProjects = projects.map((project, index) => ({
  ...project,
  Icon: projectIcons[project.slug] ?? Folder,
  number: String(index + 1).padStart(2, "0"),
  cover: projectCovers[project.slug],
  category: [
    "AI study",
    "AI finance",
    "Open source",
    "Car care",
    "Organic commerce",
  ][index],
  shortDescription: [
    "AI exam practice with voice-led revision, active recall, and real-time grading.",
    "AI finance that explains mismatches and keeps approvals human.",
    "Automated backups, encrypted storage, and database migrations.",
    "Book trusted mechanics for car repairs at your doorstep.",
    "An organic millet storefront, from farm to table.",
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
