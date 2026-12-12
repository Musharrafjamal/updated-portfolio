"use client";

import { Github, Globe, X } from "lucide-react";
import { useEffect, useRef, type PointerEvent } from "react";
import PortfolioImage from "./PortfolioImage";
import type { SelectedProject } from "./portfolio-data";
import "./project-dialog.css";

function ProjectPreview({ project }: { project: SelectedProject }) {
  function tilt(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") return;
    const scene = event.currentTarget;
    const bounds = scene.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    scene.style.setProperty("--pointer-roll", `${x * 14}deg`);
    scene.style.setProperty("--pointer-pitch", `${y * -12}deg`);
  }

  return (
    <figure
      className="project-preview"
      onPointerMove={tilt}
      onPointerLeave={(event) => {
        event.currentTarget.style.removeProperty("--pointer-roll");
        event.currentTarget.style.removeProperty("--pointer-pitch");
      }}
    >
      <div className="project-preview-rig">
        <span className="project-preview-layer project-preview-base" aria-hidden="true" />
        <span className="project-preview-layer project-preview-middle" aria-hidden="true" />
        <div className="project-preview-face">
          <PortfolioImage
            src={project.cover}
            fallbackLabel={project.title}
            alt={`Product mockup for ${project.title}`}
            width={1536}
            height={1024}
            sizes="(max-width: 740px) 76vw, (max-width: 1120px) 43vw, 480px"
            loading="eager"
          />
        </div>
      </div>
    </figure>
  );
}

export default function ProjectDialog({
  project,
  onClose,
}: {
  project: SelectedProject | null;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const scroll = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!project) {
      dialog.close();
      return;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    scroll.current?.scrollTo(0, 0);
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [project]);

  return (
    <dialog
      ref={ref}
      className="project-dialog"
      aria-labelledby="project-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      data-lenis-prevent
    >
      {project && (
        <>
          <button type="button" className="dialog-close" onClick={onClose} aria-label="Close project details">
            <X size={19} aria-hidden="true" />
          </button>
          <div ref={scroll} className="project-dialog-scroll" data-project={project.slug}>
            <div className="project-dialog-intro">
              <header className="project-notes-heading">
                <span className="project-dialog-category">{project.category}</span>
                <h2 id="project-dialog-title">
                  {project.title}{project.titleAccent && ` ${project.titleAccent}`}
                </h2>
                <p>{project.shortDescription}</p>
                <a
                  href={project.cta.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pill-button ink-button"
                >
                  {project.cta.variant === "github" ? <Github aria-hidden="true" /> : <Globe aria-hidden="true" />}
                  {project.cta.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </header>
              <ProjectPreview project={project} />
            </div>
            <div className="project-dialog-notes">
              <p>{project.description}</p>
              <dl>
                <div>
                  <dt>My contribution</dt>
                  <dd>{project.role}</dd>
                </div>
                <div>
                  <dt>Project status</dt>
                  <dd>{project.status}</dd>
                </div>
              </dl>
              <ul aria-label={project.stack ? "Technology stack" : "Project highlights"}>
                {(project.stack || project.highlights).map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}
