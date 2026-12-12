"use client";

import { Globe } from "lucide-react";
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

function alignProject(section: HTMLElement, stage: HTMLElement, travel: number, index: number) {
  const inset = parseFloat(getComputedStyle(stage).top);
  const top = window.scrollY + section.getBoundingClientRect().top - inset + travel * index / (frames.length - 1);
  if (Math.abs(window.scrollY - top) <= 1) return;
  const request = new CustomEvent("filmstrip:navigate", { detail: top, bubbles: true, cancelable: true });
  if (section.dispatchEvent(request)) window.scrollTo({ top, behavior: "smooth" });
}

export default function ProjectGallery({ onOpen, detailsOpen }: { onOpen: OpenNotes; detailsOpen: boolean }) {
  const runway = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const [sequence, setSequence] = useState(false);
  const [active, setActive] = useState(0);
  const [settled, setSettled] = useState(0);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 380px)");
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
    const rail = viewport.querySelector<HTMLElement>(".project-filmstrip");
    if (!rail) return;
    viewport.scrollLeft = 0;
    let travel = 0;
    let inset = 0;
    let target = 0;
    let displayed = 0;
    let animation = 0;
    let lastPaint = 0;
    let current = -1;
    let touching = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const last = frames.length - 1;

    const position = () => (inset - section.getBoundingClientRect().top) / travel;
    const settle = () => {
      const progress = position();
      if (touching || progress <= 0 || progress >= 1 || document.querySelector("dialog[open]")) return;
      alignProject(section, scene, travel, Math.round(progress * last));
    };
    const scheduleSettle = () => {
      clearTimeout(timer);
      if (!touching && target > 0 && target < last) timer = setTimeout(settle, 180);
    };
    const draw = (frame: number) => {
      rail.style.setProperty("--frame", String(frame));
      const next = Math.round(frame);
      // The rail changes its active hit target at halfway. Commit the count at alignment.
      if (current === -1 || (frame === target && Math.abs(frame - next) * travel / last <= 1)) {
        setSettled(next);
      }
      if (next === current) return;
      current = next;
      if (viewport.contains(document.activeElement) && viewport !== document.activeElement) {
        viewport.focus({ preventScroll: true });
      }
      setActive(next);
    };
    const animate = (now: number) => {
      const elapsed = Math.min(now - lastPaint, 50);
      lastPaint = now;
      // Blend uneven touch-scroll events over a few frames without adding momentum.
      displayed += (target - displayed) * (1 - Math.exp(-elapsed / 36));
      if (Math.abs(target - displayed) < 0.0015) displayed = target;
      draw(displayed);
      animation = displayed === target ? 0 : requestAnimationFrame(animate);
    };
    const render = () => {
      const frame = Math.max(0, Math.min(1, position())) * last;
      if (frame === target && current !== -1) return;
      target = frame;
      if (current === -1) {
        displayed = frame;
        draw(frame);
      } else if (!animation) {
        lastPaint = performance.now();
        animation = requestAnimationFrame(animate);
      }
    };
    const measure = () => {
      travel = Math.max(1, section.offsetHeight - scene.offsetHeight);
      inset = parseFloat(getComputedStyle(scene).top);
      render();
    };
    const onScroll = () => {
      render();
      scheduleSettle();
    };
    const onTouch = (event: TouchEvent) => {
      touching = event.touches.length > 0;
      scheduleSettle();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(section);
    observer.observe(scene);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure, { passive: true });
    window.addEventListener("touchstart", onTouch, { passive: true });
    window.addEventListener("touchend", onTouch, { passive: true });
    window.addEventListener("touchcancel", onTouch, { passive: true });
    measure();
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(animation);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      window.removeEventListener("touchstart", onTouch);
      window.removeEventListener("touchend", onTouch);
      window.removeEventListener("touchcancel", onTouch);
      observer.disconnect();
      rail.style.removeProperty("--frame");
    };
  }, [sequence]);

  useEffect(() => {
    const track = strip.current;
    if (sequence || !track) return;
    const cards = Array.from(track.querySelectorAll<HTMLElement>(".project-frame"));
    let initial = true;
    const update = () => {
      const max = track.scrollWidth - track.clientWidth;
      let nearest = 0;
      let distance = Infinity;
      cards.forEach((card, index) => {
        const gap = Math.abs(Math.min(card.offsetLeft, max) - track.scrollLeft);
        if (gap < distance) {
          nearest = index;
          distance = gap;
        }
      });
      setActive(nearest);
      if (initial || distance <= 1) setSettled(nearest);
      initial = false;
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
      alignProject(section, stage.current, travel, index);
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
        style={{ "--steps": frames.length - 1 } as CSSProperties}>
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
                  style={{ "--project-ink": project.accent, "--slide-index": index } as CSSProperties}
                  ref={(node) => { if (node) node.inert = sequence && index !== active; }}>
                  <button type="button" className="project-media" onClick={() => onOpen(project)}
                    aria-label={`Explore ${project.title}`} aria-haspopup="dialog">
                    <PortfolioImage src={project.cover} fallbackLabel={project.title}
                      alt={`${project.title} — ${project.tagline}`} width={1536} height={1024}
                    sizes="(max-width: 700px) 86vw, (max-width: 1250px) 70vw, 860px" />
                  </button>
                  <Caption project={project} onOpen={onOpen} />
                </article>
              ))}
            </div>
          </div>
          <p className="filmstrip-position">
            <span className="sr-only">Project {settled + 1} of {frames.length}</span>
            <span className="filmstrip-count-window" aria-hidden="true">
              <span className="filmstrip-count-roll" style={{ "--count-index": settled } as CSSProperties}>
                {frames.map((project, index) => (
                  <span key={project.slug}>{String(index + 1).padStart(2, "0")}</span>
                ))}
              </span>
            </span>
            <span aria-hidden="true"> / {String(frames.length).padStart(2, "0")}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
