"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import PortfolioImage from "./PortfolioImage";
import ProjectFilm from "./ProjectFilm";
import { projectName, selectedProjects } from "./portfolio-data";
import { offsetFrom, printPose, projectIndex, useProjectFan } from "./useProjectFan";
import "./project-gallery.css";

const total = selectedProjects.length;

export default function ProjectGallery({ standalone = false }: { standalone?: boolean }) {
  const section = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [position, setPosition] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const gestures = useProjectFan(position, setPosition, expanded);
  const current = projectIndex(position);
  const project = selectedProjects[current];
  const name = projectName(project);
  const Heading = standalone ? "h1" : "h2";

  function reveal(button: HTMLButtonElement) {
    trigger.current = button;
    setExpanded(true);
  }

  function close() {
    if (section.current?.querySelector(".work-notes:focus-within")) {
      section.current.focus({ preventScroll: true });
    }
    setExpanded(false);
    requestAnimationFrame(() => {
      const previous = trigger.current;
      const target = previous?.isConnected && previous.tabIndex >= 0
        ? previous : section.current?.querySelector<HTMLButtonElement>(".work-view");
      target?.focus({ preventScroll: true });
    });
  }

  useEffect(() => {
    if (expanded) heading.current?.focus({ preventScroll: true });
  }, [expanded]);

  useEffect(() => {
    const work = section.current;
    if (!work) return;
    const navigate = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented || document.fullscreenElement) return;
      if (event.target === document.body) {
        const bounds = work.getBoundingClientRect();
        if (bounds.top > innerHeight / 2 || bounds.bottom < innerHeight / 2) return;
      } else if (!work.contains(event.target as Node)) return;
      if (event.key === "Escape" && expanded) {
        close();
        return;
      }
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      if ((event.target as Element).closest("input, video")) return;
      event.preventDefault();
      if ((event.target as Element).closest(".work-fan")) work.focus({ preventScroll: true });
      setPosition((last) => last + (event.key === "ArrowRight" ? 1 : -1));
    };
    document.addEventListener("keydown", navigate);
    return () => document.removeEventListener("keydown", navigate);
  }, [expanded]);

  return (
    <section id="work" tabIndex={-1} className="work-section" ref={section}
      aria-labelledby="work-title" data-standalone={standalone || undefined} data-expanded={expanded || undefined}>
      <header className="work-header page-container">
        <div>
          {standalone ? (
            <a href="/" className="work-home text-link">
              <ArrowLeft size={16} aria-hidden="true" /><span className="text-link-label">Musharraf Jamal</span>
            </a>
          ) : (
            <span className="eyebrow"><span className="section-number">01 /</span> Portfolio</span>
          )}
          <Heading id="work-title">Selected <em>work.</em></Heading>
        </div>
        <div className="work-controls">
          <button aria-label="Previous project" type="button" className="work-step"
            onClick={() => setPosition(p => p - 1)}><ArrowLeft aria-hidden="true" /></button>
          <span className="work-counter" aria-hidden="true">
            <span key={current}>{project.number}</span> / {String(total).padStart(2, "0")}
          </span>
          <button aria-label="Next project" type="button" className="work-step"
            onClick={() => setPosition(p => p + 1)}><ArrowRight aria-hidden="true" /></button>
        </div>
      </header>
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {current + 1} of {total}. {name}. {project.shortDescription}
      </p>

      <div className="work-stage page-container">
        <div className="work-rail">
          <div className="work-fan" {...gestures}>
            {selectedProjects.map((item, index) => {
              const active = index === current;
              const film = item.slug === "revizer";
              const offset = offsetFrom(index, position);
              const pose = printPose(index, 0);
              return (
                <div key={item.slug} className="work-slot" data-active={active || undefined}
                  style={{ "--pose": pose.transform, zIndex: pose.zIndex, "--order": offset } as CSSProperties}>
                  <div className="work-sleeve">
                    <div className={film ? "work-print film-print" : "work-print"}>
                      {film ? <ProjectFilm active={active} /> : (
                        <PortfolioImage src={item.cover} alt={item.image.alt} fallbackLabel={projectName(item)}
                          width={1536} height={1024} draggable={false}
                          sizes="(max-width: 623px) 78vw, (max-width: 760px) 486px, (max-width: 980px) 51vw, (max-width: 1680px) 44vw, 740px" />
                      )}
                      <button type="button" className="work-cover" tabIndex={active ? 0 : -1}
                        aria-label={active ? (expanded ? "Return to gallery" : `Explore ${name}`) : `Show ${projectName(item)}`}
                        aria-expanded={active ? expanded : undefined} aria-controls={active ? "work-notes" : undefined}
                        onClick={event => {
                          if (!active) setPosition(position + offset);
                          else if (expanded) close();
                          else reveal(event.currentTarget);
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="work-caption" ref={node => { if (node) node.inert = expanded; }}>
          <div className="work-copy" key={current}>
            <h3><button type="button" tabIndex={expanded ? -1 : 0} onClick={event => reveal(event.currentTarget)}
              aria-controls="work-notes" aria-expanded={expanded}>{name}</button></h3>
            <p>{project.shortDescription}</p>
          </div>
          <button type="button" className="work-view pill-button ink-button" tabIndex={expanded ? -1 : 0}
            aria-controls="work-notes" aria-expanded={expanded} onClick={event => reveal(event.currentTarget)}>
            View project <ArrowUpRight aria-hidden="true" />
          </button>
        </div>

        <article className="work-notes" id="work-notes" aria-hidden={!expanded} aria-labelledby="work-name">
          <div className="work-paper">
            <div className="work-story" key={current}>
              <span className="eyebrow">{project.category}</span>
              <h3 id="work-name" tabIndex={-1} ref={heading}>{name}</h3>
              <p>{project.description}</p>
            </div>
            <div className="work-actions">
              <a href={project.cta.href} target="_blank" rel="noopener noreferrer" className="pill-button ink-button"
                tabIndex={expanded ? 0 : -1}>
                {project.cta.variant === "github" && <Github aria-hidden="true" />}
                {project.cta.label} <ArrowUpRight aria-hidden="true" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              <button className="work-back text-link" type="button" tabIndex={expanded ? 0 : -1} onClick={close}>
                <ArrowLeft size={16} aria-hidden="true" /><span className="text-link-label">Back to gallery</span>
              </button>
            </div>
            <dl className="work-facts" key={project.slug}>
              <div><dt>My role</dt><dd>{project.role}</dd></div>
              <div><dt>Status</dt><dd>{project.status}</dd></div>
              <div>
                <dt>{project.stack ? "Built with" : "Highlights"}</dt>
                <dd>{(project.stack || project.highlights).join(" · ")}</dd>
              </div>
            </dl>
          </div>
        </article>
      </div>
    </section>
  );
}
