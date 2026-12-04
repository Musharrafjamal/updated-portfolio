import type { ReactNode } from "react";
import ToolMark, { type Tool } from "./ToolMark";
import "./tech-stack.css";

const groups: { title: string; featured: Tool[]; more: Tool[] }[] = [
  {
    title: "Languages",
    featured: ["TypeScript", "JavaScript", "Python"],
    more: ["SQL", "HTML", "CSS"],
  },
  {
    title: "Web, mobile & design",
    featured: ["React", "Next.js", "React Native"],
    more: ["Expo", "Figma", "Tailwind CSS", "shadcn/ui", "GSAP"],
  },
  {
    title: "Backend & APIs",
    featured: ["Node.js", "NestJS", "FastAPI"],
    more: ["Express", "REST APIs", "Server Actions", "WebSockets", "Socket.IO", "BullMQ", "Payload CMS"],
  },
  {
    title: "AI & retrieval",
    featured: ["LangChain", "LangGraph", "Claude"],
    more: ["OpenAI", "RAG Pipelines", "Agentic Systems", "Qdrant", "Neo4j"],
  },
  {
    title: "Databases & storage",
    featured: ["PostgreSQL", "MongoDB", "Redis"],
    more: ["Convex", "Firebase", "Supabase", "Appwrite", "Amazon S3", "Cloudflare R2"],
  },
  {
    title: "Delivery & integrations",
    featured: ["Docker", "GitHub", "Vercel"],
    more: ["Git", "CI/CD", "Clerk", "Razorpay"],
  },
];

export default function TechStack({ emblem }: { emblem: ReactNode }) {
  return (
    <section id="stack" className="tech-stack page-container" aria-labelledby="stack-title">
      <div className="stack-intro">
        <h2 id="stack-title">My tech <em>stack.</em></h2>
        <div className="stack-sculpture" aria-hidden="true">
          <div className="stack-shadow" />
          <div className="stack-layer stack-base"><span /></div>
          <div className="stack-layer stack-metal"><span /></div>
          <div className="stack-layer stack-lime"><span /></div>
          <div className="stack-layer stack-cap"><span>{emblem}</span></div>
        </div>
      </div>
      <div className="stack-groups">
        {groups.map(({ title, featured, more }) => (
          <div className="stack-group" key={title}>
            <h3>{title}<span aria-hidden="true" /></h3>
            <ul className="stack-featured" role="list">
              {featured.map((name) => (
                <li key={name}>
                  <span className="stack-mark"><ToolMark name={name} /></span>
                  <span className="stack-name">{name}</span>
                </li>
              ))}
            </ul>
            <ul className="stack-more" role="list">
              {more.map((name) => <li key={name}><ToolMark name={name} />{name}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
