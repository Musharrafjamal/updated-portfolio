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
      "I built Revizer across three codebases to give Indian students structured exam practice. It turns study material into voice-led active recall sessions, with AI grading, payments, a three-tier speech fallback, and more than 150 documented API routes.",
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
      "AI finance platform that connects bank statements, gateways, and marketplaces to ERP records. Reconciles payouts, explains fee, tax, and FX differences, and sends exceptions for human approval before posting. A timestamped audit trail captures each decision, while company memory learns account mappings, tolerances, and prior approvals. Built as a multi-tenant dashboard and agent service, with company-scoped knowledge search and automated accounting workflows. Integrates with QuickBooks, Xero, and Qoyod, plus CSV or API bridges for other ERPs.",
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
      "Open-source platform for managing PostgreSQL and MongoDB backups. Supports restore and clone workflows, scheduled backups with retention policies, encrypted storage on AWS S3 or Cloudflare R2, and a unified health and cost dashboard across projects. Used by Greenloom and individual developers.",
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
      "On-demand car servicing platform — certified mechanics arrive at your driveway for diagnostics, repairs, AC service, brakes, battery, and more. Live on Play Store and App Store with 500+ active mechanics and 25,000+ completed repairs across cities.",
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
      "E-commerce platform for 100% organic millet products — Little, Kodo, Foxtail, and Barnyard millets, flours, ghee, oils, and gift hampers. Farm-to-table sourcing with full ISO and organic certifications for both local and global markets.",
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
