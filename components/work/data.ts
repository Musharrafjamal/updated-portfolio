export type ProjectRole = "Founder" | "Creator" | "Engineering";

export type CtaVariant = "primary" | "github";

export interface Project {
  slug: string;
  title: string;
  titleAccent?: string;
  tagline: string;
  description: string;
  role: string;
  roleKind: ProjectRole;
  status: string;
  accent: string;
  image: { src: string; width: number; height: number; alt: string };
  stack: string[] | null;
  platforms: string[] | null;
  cta: { label: string; href: string; variant: CtaVariant };
}

export const projects: Project[] = [
  {
    slug: "revizer",
    title: "Revizer",
    tagline: "AI exam practice platform",
    description:
      "I built Revizer so students preparing for exams in India can practise out loud. It turns notes into questions, grades spoken answers and brings back the topics that need more work.",
    role: "Solo founder · full-stack + AI engineer",
    roleKind: "Founder",
    status: "Live · Play Store",
    accent: "#F97316",
    image: {
      src: "/mockups/revizer.png",
      width: 1672,
      height: 941,
      alt: "Revizer",
    },
    stack: [
      "Expo / React Native",
      "NestJS",
      "MongoDB",
      "Redis",
      "Voice AI",
      "AWS S3",
    ],
    platforms: null,
    cta: {
      label: "Visit Revizer",
      href: "https://revizer.musharrafjamal.com",
      variant: "primary",
    },
  },
  {
    slug: "greenloom",
    title: "Greenloom",
    tagline: "AI Finance & Reconciliation",
    description:
      "Greenloom matches bank deposits to marketplace payouts and explains differences in fees, taxes and exchange rates. Finance teams review exceptions before posting to QuickBooks, Xero or Qoyod. Each decision leaves an audit trail.",
    role: "Lead engineer · architect + full-stack",
    roleKind: "Engineering",
    status: "Demo & trial",
    accent: "#BCF7A0",
    image: {
      src: "/projects/greenloom-cover-v4.webp",
      width: 1536,
      height: 1024,
      alt: "Greenloom audit trail with matched payouts, exceptions, and human approval states",
    },
    stack: [
      "Next.js 15",
      "Convex",
      "Clerk",
      "FastAPI · LangGraph",
      "Qdrant · Neo4j",
      "SSE",
      "Docker",
    ],
    platforms: null,
    cta: {
      label: "Visit greenloom.ai",
      href: "https://greenloom.ai",
      variant: "primary",
    },
  },
  {
    slug: "snaplock",
    title: "Snaplock",
    tagline:
      "End-to-End Database Backup & Migration for Startups and Indie Devs",
    description:
      "I built Snaplock to manage PostgreSQL and MongoDB backups in one place. Developers can schedule encrypted backups, restore a database or clone it to another server, and track storage costs across projects.",
    role: "Creator · full-stack + infrastructure",
    roleKind: "Creator",
    status: "Production · Open Source",
    accent: "#3B82F6",
    image: {
      src: "/projects/snaplock-cover-v2.webp",
      width: 1536,
      height: 1024,
      alt: "Snaplock backup history showing PostgreSQL and MongoDB databases",
    },
    stack: ["MongoDB", "PostgreSQL", "Encrypted backups", "S3 · R2"],
    platforms: null,
    cta: {
      label: "View on GitHub",
      href: "https://github.com/Musharrafjamal/snaplock",
      variant: "github",
    },
  },
  {
    slug: "mistribulao",
    title: "Mistribulao",
    tagline: "Your Digital Saathi for Doorstep Auto Care",
    description:
      "Mistribulao brings certified mechanics to drivers for diagnostics, routine servicing and repairs. More than 500 active mechanics have completed over 25,000 repairs through the platform.",
    role: "Engineering contributor",
    roleKind: "Engineering",
    status: "Live · Web · iOS · Android",
    accent: "#F59E0B",
    image: {
      src: "/mockups/mistribulao.png",
      width: 1536,
      height: 1024,
      alt: "Mistribulao",
    },
    stack: null,
    platforms: ["Web", "iOS", "Android", "500+ mechanics", "25k+ repairs"],
    cta: {
      label: "Visit mistribulao.in",
      href: "https://mistribulao.in",
      variant: "primary",
    },
  },
  {
    slug: "millet",
    title: "Millet Fresh",
    titleAccent: "Field",
    tagline: "Premium Organic Millet Products",
    description:
      "I built the online store for Millet Fresh Field. Customers can shop four varieties of organic millet alongside flours, ghee, oils and gift hampers sourced from farms.",
    role: "Sole engineer · full-stack · built end-to-end",
    roleKind: "Engineering",
    status: "Live e-commerce",
    accent: "#84CC16",
    image: {
      src: "/mockups/millet.png",
      width: 1672,
      height: 941,
      alt: "Millet Fresh Field",
    },
    stack: null,
    platforms: [
      "E-commerce",
      "Local + Global",
      "ISO certified",
      "Organic certified",
    ],
    cta: {
      label: "Visit freshfieldcrops.com",
      href: "https://www.freshfieldcrops.com",
      variant: "primary",
    },
  },
];
