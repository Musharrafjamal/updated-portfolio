import Image from "next/image";
import { useState } from "react";
import { Plus } from "lucide-react";
import { experience } from "@/lib/experience";
import { badgePortraits, photoRatio } from "./badge-portraits";
import ToolMark from "./ToolMark";
import "./experience.css";

type Job = (typeof experience)[number];

function BadgePortrait({ id, ticket = false }: { id: Job["id"]; ticket?: boolean }) {
  const { photo, x, y, width, contrast, lift } = badgePortraits[id];
  // The ticket print is at most 78px wide, scaled up to match its source crop.
  const scale = photo.width / width;
  return (
    <div className="badge-photo">
      <Image
        src={photo}
        alt=""
        unoptimized={!ticket}
        sizes={ticket ? `${Math.ceil(78 * scale)}px` : undefined}
        style={{
          filter: `contrast(${contrast}) brightness(${1 + lift * .35})`,
          width: `${100 * scale}%`,
          left: `${-100 * x / width}%`,
          top: `${-100 * y * photoRatio / width}%`,
        }}
      />
    </div>
  );
}

function CareerBadge() {
  return (
    <div className="career-badge" aria-hidden="true">
      {experience.map((job) => (
        <div className="badge-print" key={job.id}>
          <em>{job.company}</em>
          <BadgePortrait id={job.id} />
          <strong>Musharraf Jamal</strong>
          <span>{job.role}</span>
          <small>{job.period}</small>
        </div>
      ))}
    </div>
  );
}

function CareerEntry({ job }: { job: Job }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <article className="career-entry" id={`role-${job.id}`} aria-labelledby={`title-${job.id}`}>
      <header className="career-identity">
        <span className="career-engraving" aria-hidden="true"><span /></span>
        <div className="career-photo" aria-hidden="true">
          <div className="career-photo-print"><BadgePortrait id={job.id} ticket /></div>
        </div>
        <p className="career-period">{job.period}</p>
        <h3 id={`title-${job.id}`}>{job.company}</h3>
        <p className="career-role"><em>{job.role}</em></p>
      </header>
      <div className="career-copy">
        <p>{job.summary}</p>
        <button className="career-toggle" type="button" aria-expanded={expanded}
          aria-controls={`details-${job.id}`} onClick={() => setExpanded(open => !open)}>
          <span>Highlights &amp; tools<span className="sr-only"> at {job.company}</span></span>
          <Plus size={18} aria-hidden="true" />
        </button>
        <div className="career-details" id={`details-${job.id}`}>
          <div>
            <ul className="career-highlights">
              {job.highlights.map((line) => <li key={line}>{line}</li>)}
            </ul>
            <ul className="career-skills" aria-label="Selected tools">
              {job.tools.slice(0, 3).map((tool) => (
                <li key={tool}><ToolMark name={tool} />{tool}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function ExperienceSection() {
  return (
    <section id="experience" tabIndex={-1} className="career page-container" aria-labelledby="experience-title">
      <header className="career-heading">
        <span className="eyebrow"><span className="section-number">03 /</span> Experience</span>
        <h2 id="experience-title">Work <em>history.</em></h2>
        <CareerBadge />
      </header>

      <ol className="career-entries" role="list">
        {experience.map((job) => (
          <li key={job.id}><CareerEntry job={job} /></li>
        ))}
      </ol>
    </section>
  );
}
