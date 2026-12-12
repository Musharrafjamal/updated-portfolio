"use client";

import { Github, Globe, X } from "lucide-react";
import { useEffect, useRef } from "react";
import ProjectPreview from "./ProjectPreview";
import type { SelectedProject } from "./portfolio-data";
import "./project-dialog.css";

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
              <ProjectPreview key={project.slug} project={project} />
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
