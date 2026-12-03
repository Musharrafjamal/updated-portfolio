import { Cloudflare, NestJS, OpenAI, React as ReactLogo, ShadcnUI } from "developer-icons";
import Image from "next/image";
import type { ReactNode } from "react";
import "./tech-stack.css";

function mark(name: string) {
  return <Image src={`/images/skills/${name}.svg`} width={32} height={32} alt="" />;
}

const groups = [
  {
    title: "Interfaces & motion",
    tools: [
      { name: "React Native", icon: <ReactLogo /> },
      { name: "shadcn/ui", icon: <ShadcnUI /> },
      { name: "GSAP", icon: mark("gsap") },
    ],
  },
  {
    title: "Backend & APIs",
    tools: [
      { name: "NestJS", icon: <NestJS /> },
      { name: "FastAPI", icon: mark("fastapi") },
      { name: "Socket.IO", icon: mark("socketdotio") },
    ],
  },
  {
    title: "AI & retrieval",
    tools: [
      { name: "LangGraph", icon: mark("langgraph") },
      { name: "OpenAI", icon: <OpenAI /> },
      { name: "Qdrant", icon: mark("qdrant") },
    ],
  },
  {
    title: "Data & storage",
    tools: [
      { name: "Neo4j", icon: mark("neo4j") },
      { name: "Amazon S3", icon: mark("s3") },
      { name: "Cloudflare R2", icon: <Cloudflare /> },
    ],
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
        {groups.map(({ title, tools }) => (
          <div className="stack-group" key={title}>
            <h3>{title}<span aria-hidden="true" /></h3>
            <ul role="list">
              {tools.map(({ name, icon }) => (
                <li key={name}>
                  <span className="stack-mark" aria-hidden="true">{icon}</span>
                  <span className="stack-name">{name}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
