"use client";

import { ArrowLeft, ArrowRight, Globe } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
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
  const runway = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const [sequence, setSequence] = useState(false);
  const [active, setActive] = useState(0);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 280px)");
    const sync = () => setSequence(query.matches && frames.length > 1);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const section = runway.current;
    const scene = stage.current;
    const viewport = strip.current;
    if (!sequence || !section || !scene || !viewport) return;
    viewport.scrollLeft = 0;
    let travel = 0;
    let current = -1;
    const update = () => {
      const progress = Math.max(0, Math.min(1, -section.getBoundingClientRect().top / travel));
      const next = Math.round(progress * (frames.length - 1));
      if (next === current) return;
      current = next;
      if (viewport.contains(document.activeElement) && viewport !== document.activeElement) {
        viewport.focus({ preventScroll: true });
      }
      setActive(next);
    };
    const measure = () => {
      travel = Math.max(1, section.offsetHeight - scene.offsetHeight);
      update();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(section);
    observer.observe(scene);
    window.addEventListener("scroll", update, { passive: true });
    measure();
    return () => {
      window.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [sequence]);

  useEffect(() => {
    const track = strip.current;
    if (sequence || !track) return;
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
  }, [sequence]);

  function step(forward: boolean) {
    const track = strip.current;
    if (!track) return;
    if (sequence && runway.current && stage.current) {
      const section = runway.current;
      const index = Math.max(0, Math.min(frames.length - 1, active + (forward ? 1 : -1)));
      const travel = section.offsetHeight - stage.current.offsetHeight;
      const top = window.scrollY + section.getBoundingClientRect().top + travel * index / (frames.length - 1);
      const request = new CustomEvent("filmstrip:navigate", { detail: top, bubbles: true, cancelable: true });
      if (section.dispatchEvent(request)) window.scrollTo({ top, behavior: "instant" });
      return;
    }
    const max = track.scrollWidth - track.clientWidth;
    const stops = Array.from(track.querySelectorAll(".project-frame"), (frame) => Math.min((frame as HTMLElement).offsetLeft, max));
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
      <div ref={runway} className="filmstrip-runway" data-sequence={sequence || undefined}
        style={{ "--frame": active, "--steps": frames.length - 1 } as CSSProperties}>
        <div className="filmstrip-stage" ref={stage}>
          <div ref={strip} id="project-filmstrip" className="filmstrip-window" role="region"
            aria-label="More selected projects" tabIndex={0} data-lenis-prevent-horizontal
            onKeyDown={(event) => {
              if (event.target !== event.currentTarget || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
              event.preventDefault();
              step(event.key === "ArrowRight");
            }}>
            <div className="project-filmstrip">
              {frames.map((project, index) => (
                <article className="project-frame" key={project.slug}
                  ref={(node) => { if (node) node.inert = sequence && index !== active; }}>
                  <button type="button" className="project-media" onClick={() => onOpen(project)}
                    aria-label={`Explore ${project.title}`} aria-haspopup="dialog">
                    <PortfolioImage src={project.cover} fallbackLabel={project.title}
                      alt={`${project.title} — ${project.tagline}`} width={1536} height={1024}
                      sizes="(max-width: 700px) 85vw, (max-width: 1200px) 76vw, 960px" />
                  </button>
                  <Caption project={project} onOpen={onOpen} />
                </article>
              ))}
            </div>
          </div>
          <div className="filmstrip-controls">
            {sequence && <span className="filmstrip-position" aria-label={`Project ${active + 1} of ${frames.length}`}>
              {String(active + 1).padStart(2, "0")} / {String(frames.length).padStart(2, "0")}
            </span>}
            <button type="button" aria-label="Previous project" aria-controls="project-filmstrip"
              disabled={sequence ? active === 0 : atStart} onClick={() => step(false)}><ArrowLeft size={18} aria-hidden="true" /></button>
            <button type="button" aria-label="Next project" aria-controls="project-filmstrip"
              disabled={sequence ? active === frames.length - 1 : atEnd} onClick={() => step(true)}><ArrowRight size={18} aria-hidden="true" /></button>
          </div>
        </div>
      </div>
    </div>
  );
}
