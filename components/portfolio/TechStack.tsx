import type { CSSProperties, ReactNode } from "react";
import { Boxes, BrainCircuit, CodeXml, Database, PanelsTopLeft, Server } from "lucide-react";
import ToolMark, { type Tool } from "./ToolMark";
import "./tech-stack.css";

const groups: { title: string; finish: string; Icon: typeof CodeXml; tools: Tool[] }[] = [
  {
    title: "Languages", finish: "cap", Icon: CodeXml,
    tools: ["TypeScript", "JavaScript", "Python", "SQL", "HTML", "CSS"],
  },
  {
    title: "Web, mobile & design", finish: "lime", Icon: PanelsTopLeft,
    tools: ["React", "Next.js", "React Native", "Expo", "Figma", "Tailwind CSS", "shadcn/ui", "GSAP"],
  },
  {
    title: "Backend & APIs", finish: "metal", Icon: Server,
    tools: ["Node.js", "NestJS", "FastAPI", "Express", "REST APIs", "Server Actions", "Socket.IO", "BullMQ", "Payload CMS"],
  },
  {
    title: "AI & retrieval", finish: "sage", Icon: BrainCircuit,
    tools: ["LangChain", "LangGraph", "Claude", "OpenAI", "RAG Pipelines", "Agentic Systems", "Qdrant", "Neo4j"],
  },
  {
    title: "Databases & storage", finish: "sand", Icon: Database,
    tools: ["PostgreSQL", "MongoDB", "Redis", "Convex", "Firebase", "Supabase", "Appwrite", "Amazon S3", "Cloudflare R2"],
  },
  {
    title: "Delivery & integrations", finish: "base", Icon: Boxes,
    tools: ["Docker", "GitHub", "Vercel", "Git", "CI/CD", "Clerk", "Razorpay", "Stripe", "Cashfree"],
  },
];

export default function TechStack({ emblem }: { emblem: ReactNode }) {
  return (
    <section id="stack" className="tech-stack page-container" aria-labelledby="stack-title"
      style={{ "--steps": groups.length - 1 } as CSSProperties}>
      <div className="stack-stage">
        <div className="stack-intro">
          <h2 id="stack-title">My tech <em>stack.</em></h2>
          <div className="stack-sculpture" aria-hidden="true">
            <div className="stack-shadow" />
            {groups.map(({ title, finish, Icon }, index) => (
              <div key={title} className={`stack-layer stack-${finish}`}
                style={{ "--slot": index, zIndex: groups.length - index } as CSSProperties}>
                <i className="stack-rim" />
                <span>
                  {index === 0 && <span className="stack-emblem">{emblem}</span>}
                  <Icon className="stack-glyph" strokeWidth={1.65} />
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="stack-groups">
          <div className="stack-position" aria-hidden="true">
            <span><span className="stack-number">01</span> / {String(groups.length).padStart(2, "0")}</span>
            <span className="stack-track">
              {groups.map((group, i) => <i key={group.title} data-filled={i === 0} />)}
            </span>
          </div>
          {groups.map(({ title, tools }) => (
            <div className="stack-group" key={title}>
              <h3>{title}</h3>
              <ul role="list">
                {tools.map((name) => (
                  <li key={name}>
                    <span className="stack-mark"><ToolMark name={name} /></span>
                    <span>{name}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
