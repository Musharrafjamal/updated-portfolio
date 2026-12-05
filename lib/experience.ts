import { Code2, Layers3, UsersRound } from "lucide-react";

export const experience = [
  {
    id: "greenloom" as const,
    company: "Greenloom",
    role: "Senior Software Engineer",
    period: "Oct 2025 – Oct 2026",
    Icon: Layers3,
    summary: "I took core business features from MongoDB schema design through production deployment.",
    highlights: [
      "Designed the REST APIs behind those workflows and built their interfaces in React.",
      "Worked with product and design to scope roadmap features and ship them end to end.",
    ],
    tools: ["LangChain", "Convex", "Claude", "RAG Pipelines", "Agentic Systems", "Docker", "Redis"] as const,
  },
  {
    id: "code-query" as const,
    company: "Code Query",
    role: "Team Lead",
    period: "Feb 2025 – Oct 2025",
    Icon: UsersRound,
    summary: "I led engineers and designers building a service-provider marketplace. We improved performance by 80% and achieved 95% system reliability.",
    highlights: [
      "Built JWT authentication and automated deployments, cutting manual work by 40%.",
      "Led code reviews and mentored engineers across release cycles.",
    ],
    tools: ["PostgreSQL", "Next.js", "TypeScript", "Expo", "Figma"] as const,
  },
  {
    id: "ghosting" as const,
    company: "Ghosting Tech",
    role: "Software Engineer",
    period: "Jan 2024 – Feb 2025",
    Icon: Code2,
    summary: "I joined as an intern, earned a promotion to Software Engineer, and shipped web applications, REST APIs, and payment integrations.",
    highlights: [
      "Reduced load times by 45% and improved report generation by 60%.",
      "Introduced an automated testing framework that the engineering team adopted for releases.",
    ],
    tools: ["React", "Node.js", "Tailwind CSS", "MongoDB", "Python"] as const,
  },
];
