import {
  Convex, Docker, Figma, MongoDB, NextJs, NodeJs, Python,
  React as ReactLogo, Redis, TailwindCSS, TypeScript,
} from "developer-icons";
import { FileSearch, Network } from "lucide-react";
import Image from "next/image";
import type { ReactElement } from "react";
import { experience } from "@/lib/experience";
import "./experience.css";

type Skill = (typeof experience)[number]["tools"][number];

const skillMarks: Record<Skill, ReactElement> = {
  React: <ReactLogo className="career-react" />,
  "Node.js": <NodeJs className="career-node" />,
  MongoDB: <MongoDB />,
  LangChain: <Image src="/images/skills/langchain.svg" alt="" width={22} height={22} />,
  Convex: <Convex />,
  Claude: <Image src="/images/skills/claude.svg" alt="" width={22} height={22} />,
  "RAG Pipelines": <FileSearch />,
  "Agentic Systems": <Network />,
  PostgreSQL: <Image src="/images/skills/postgresql-elephant.svg" alt="" width={26} height={27} />,
  "Next.js": <NextJs />,
  TypeScript: <TypeScript />,
  Expo: <Image src="/images/skills/expo.svg" alt="" width={22} height={22} />,
  Figma: <Figma />,
  Docker: <Docker />,
  Redis: <Redis />,
  "Tailwind CSS": <TailwindCSS />,
  Python: <Python />,
};

export default function ExperienceSection() {
  return (
    <section id="experience" tabIndex={-1} className="career page-container" aria-labelledby="experience-title">
      <header className="career-heading">
        <span className="eyebrow"><span className="section-number">03 /</span> Experience</span>
        <h2 id="experience-title">Work <em>history.</em></h2>
      </header>

      <ol className="career-entries" role="list">
        {experience.map((job) => (
          <li key={job.id}>
            <article className="career-entry" id={`role-${job.id}`} aria-labelledby={`title-${job.id}`}>
              <header className="career-identity">
                <span className="career-engraving" aria-hidden="true"><span /></span>
                <p className="career-period">{job.period}</p>
                <h3 id={`title-${job.id}`}>{job.company}</h3>
                <p className="career-role"><em>{job.role}</em></p>
              </header>
              <div className="career-copy">
                <p>{job.summary}</p>
                <ul className="career-highlights">
                  {job.highlights.map((line) => <li key={line}>{line}</li>)}
                </ul>
                <ul className="career-skills" aria-label="Skills">
                  {job.tools.map((tool) => (
                    <li key={tool}>
                      <span aria-hidden="true">{skillMarks[tool]}</span>
                      {tool}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}
