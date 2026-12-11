"use client";

import { ArrowLeft, ArrowRight, Globe } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import PortfolioImage from "./PortfolioImage";
import ProjectFilm from "./ProjectFilm";
import { selectedProjects, type SelectedProject } from "./portfolio-data";

const featured = selectedProjects.find((project) => project.slug === "revizer");
const frames = selectedProjects.filter((project) => project.slug !== "revizer");
type OpenNotes = (project: SelectedProject) => void;

function Caption({ project, onOpen }: { project: SelectedProject; onOpen: OpenNotes }) {
  return (
    <div className="project-caption">
      <h3>
        <button type="button" className="project-title-link" onClick={() => onOpen(project)}
          aria-haspopup="dialog" aria-label={`Read project notes for ${project.title}`}>
          {project.title}{project.titleAccent && ` ${project.titleAccent}`}
        </button>
      </h3>
      <p>{project.shortDescription}</p>
      {project === featured && (
        <a className="revizer-visit text-link" href={project.cta.href}
          target="_blank" rel="noopener noreferrer" aria-label="Visit Revizer (opens in a new tab)">
          <Globe size={15} aria-hidden="true" />
          <span className="text-link-label">Visit Revizer</span>
        </a>
      )}
    </div>
  );
}

export default function ProjectGallery({ onOpen, detailsOpen }: { onOpen: OpenNotes; detailsOpen: boolean }) {
  const strip = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const track = strip.current;
    if (!track) return;
    const update = () => {
      setAtStart(track.scrollLeft <= 2);
      setAtEnd(track.scrollWidth - track.clientWidth - track.scrollLeft <= 2);
    };
    const resize = new ResizeObserver(update);
    resize.observe(track);
    track.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      resize.disconnect();
      track.removeEventListener("scroll", update);
    };
  }, []);

  function step(forward: boolean) {
    const track = strip.current;
    if (!track) return;
    const max = track.scrollWidth - track.clientWidth;
    const stops = Array.from(track.children, (frame) => Math.min((frame as HTMLElement).offsetLeft, max));
    const next = forward
      ? stops.find((left) => left > track.scrollLeft + 2)
      : stops.reverse().find((left) => left < track.scrollLeft - 2);
    if (next !== undefined) track.scrollTo({ left: next });
  }

  return (
    <div className="project-gallery page-container">
      {featured && (
        <article className="featured-project">
          <ProjectFilm detailsOpen={detailsOpen} onOpenDetails={() => onOpen(featured)} />
          <Caption project={featured} onOpen={onOpen} />
        </article>
      )}
      <div ref={strip} id="project-filmstrip" className="project-filmstrip" role="region"
        aria-label="More selected projects" tabIndex={0} data-lenis-prevent-horizontal
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
          event.preventDefault();
          step(event.key === "ArrowRight");
        }}>
        {frames.map((project) => (
          <article className="project-frame" key={project.slug}>
            <button type="button" className="project-media" onClick={() => onOpen(project)}
              aria-label={`Explore ${project.title}`} aria-haspopup="dialog">
              <PortfolioImage src={project.cover} fallbackLabel={project.title}
                alt={`${project.title} — ${project.tagline}`} width={1536} height={1024}
                sizes="(max-width: 700px) 80vw, (max-width: 1552px) 43vw, 620px" />
            </button>
            <Caption project={project} onOpen={onOpen} />
          </article>
        ))}
      </div>
      <div className="filmstrip-controls">
        <button type="button" aria-label="Previous project" aria-controls="project-filmstrip"
          disabled={atStart} onClick={() => step(false)}><ArrowLeft size={18} aria-hidden="true" /></button>
        <button type="button" aria-label="Next project" aria-controls="project-filmstrip"
          disabled={atEnd} onClick={() => step(true)}><ArrowRight size={18} aria-hidden="true" /></button>
      </div>
    </div>
  );
}
