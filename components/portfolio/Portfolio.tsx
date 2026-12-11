"use client";

import {
  ArrowUpToLine, BookOpenText, BriefcaseBusiness, Github, Globe, History,
} from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type RefObject } from "react";
import TechStack from "./TechStack";
import ExperienceSection from "./ExperienceSection";
import ContactSection from "./ContactSection";
import KeyboardHero from "./KeyboardHero";
import ProjectFilm from "./ProjectFilm";
import PortfolioImage from "./PortfolioImage";
import {
  selectedProjects,
  type SelectedProject,
} from "./portfolio-data";
const PortfolioMotion = dynamic<{ root: RefObject<HTMLDivElement> }>(
  // Decorative motion must not take down the page if its download fails.
  () => import("./PortfolioMotion").catch(() => ({ default: () => null })),
  { ssr: false },
);

function Asterisk({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M50 5v90M5 50h90M18 18l64 64M18 82l64-64"
        stroke="currentColor"
        strokeWidth="14"
      />
    </svg>
  );
}

function ProjectDialog({
  project,
  onClose,
}: {
  project: SelectedProject | null;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!project) {
      ref.current?.close();
      return;
    }
    const previousOverflow = document.body.style.overflow;
    ref.current?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [project]);
  return (
    <dialog
      ref={ref}
      className="project-dialog"
      aria-labelledby="project-dialog-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      data-lenis-prevent
    >
      {project && (
        <div className="project-dialog-content">
          <button
            className="dialog-close"
            onClick={onClose}
            aria-label="Close project details"
          >
            <span /> <span />
          </button>
          <div className={`dialog-cover cover-${project.slug}`}>
            <PortfolioImage
              src={project.cover}
              fallbackLabel={project.title}
              alt={`${project.title} — editorial product presentation`}
              width={1536}
              height={1024}
              sizes="(max-width: 800px) calc(100vw - 32px), 850px"
              loading="eager"
            />
          </div>
          <div className="dialog-copy">
            <span className="eyebrow">{project.category}</span>
            <h2 id="project-dialog-title">
              {project.title}
              {project.titleAccent && ` ${project.titleAccent}`}
            </h2>
            <p className="dialog-intro">{project.shortDescription}</p>
            <p>{project.description}</p>
            <div className="dialog-facts">
              <div>
                <span className="eyebrow">My contribution</span>
                <p>{project.role}</p>
              </div>
              <div>
                <span className="eyebrow">Project status</span>
                <p>{project.status}</p>
              </div>
            </div>
            <div className="project-tags">
              {(project.stack || project.highlights).map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
            <a
              href={project.cta.href}
              target="_blank"
              rel="noopener noreferrer"
              className="pill-button ink-button"
            >
              {project.cta.label}
              {project.cta.variant === "github" ? <Github aria-hidden="true" /> : <Globe aria-hidden="true" />}
            </a>
            <p className="cover-caption">
              Cover art inspired by the product. Explore the live project for
              the actual experience.
            </p>
          </div>
        </div>
      )}
    </dialog>
  );
}

export default function Portfolio() {
  const root = useRef<HTMLDivElement>(null);
  const [project, setProject] = useState<SelectedProject | null>(null);

  useEffect(() => {
    const pockets = root.current?.querySelectorAll<HTMLElement>(".project-pocket");
    if (!pockets || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const pocket = entry.target as HTMLElement;
        const revealHeight = entry.boundingClientRect.height * 0.55;
        const viewportHeight = entry.rootBounds?.height ?? window.innerHeight;
        if (entry.isIntersecting && (entry.intersectionRatio >= 0.55 || revealHeight > viewportHeight)) {
          pocket.dataset.fold = "open";
        } else if (!entry.isIntersecting) {
          pocket.dataset.fold = "closed";
        }
      }
    }, { threshold: [0, 0.55] });
    pockets.forEach((pocket) => {
      pocket.dataset.fold = "closed";
      observer.observe(pocket);
    });
    return () => {
      observer.disconnect();
      pockets.forEach((pocket) => delete pocket.dataset.fold);
    };
  }, []);

  return (
    <div ref={root} className="portfolio" id="top" tabIndex={-1}>
      <PortfolioMotion root={root} />
      <div className="reading-progress" aria-hidden="true" />
      <main id="main-content" tabIndex={-1}>
        <KeyboardHero />

        <section
          id="work"
          tabIndex={-1}
          className="work-section"
          aria-labelledby="work-title"
        >
          <header className="project-heading page-container">
            <span className="eyebrow"><span className="section-number">01 /</span> Portfolio</span>
            <h2 id="work-title">Selected <em>work.</em></h2>
          </header>
          <div className="project-gallery page-container">
            {selectedProjects.map((item) => (
              <article className={`project-card cover-${item.slug}`} key={item.slug}>
                <div className="project-sheet">
                  <div className="project-pocket">
                    {item.slug === "revizer" ? (
                      <ProjectFilm
                        onOpenDetails={() => setProject(item)}
                        detailsOpen={project !== null}
                      />
                    ) : (
                      <button
                        type="button"
                        className="project-media"
                        onClick={() => setProject(item)}
                        aria-label={`Explore ${item.title}`}
                        aria-haspopup="dialog"
                      >
                        <PortfolioImage
                          src={item.cover}
                          fallbackLabel={item.title}
                          alt={`${item.title} — ${item.tagline}`}
                          width={1536}
                          height={1024}
                          sizes="(max-width: 700px) calc(100vw - 64px), (max-width: 1600px) 46vw, 700px"
                        />
                      </button>
                    )}
                    <div className="folder-hinge" aria-hidden="true">
                      <span className="folder-flap"><item.Icon aria-hidden="true" /></span>
                    </div>
                  </div>
                  <div className="project-caption">
                    <span className="project-category">{item.category}</span>
                    <h3>
                      <button
                        type="button"
                        className="project-title-link"
                        onClick={() => setProject(item)}
                        aria-label={`Read project notes for ${item.title}`}
                        aria-haspopup="dialog"
                      >
                        {item.title}{item.titleAccent && ` ${item.titleAccent}`}
                        <BookOpenText size={16} aria-hidden="true" />
                      </button>
                    </h3>
                    <p>{item.shortDescription}</p>
                    {item.slug === "revizer" && (
                      <a
                        className="revizer-visit text-link"
                        href={item.cta.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Visit Revizer (opens in a new tab)"
                      >
                        <Globe size={15} aria-hidden="true" />
                        <span className="text-link-label">Visit Revizer</span>
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <div className="craft-marquee" aria-hidden="true">
          <div className="marquee-track">
            {[0, 1, 2, 3].map((i) => (
              <span key={i}>
                Code with purpose <Asterisk /> Design with feeling <Asterisk />
              </span>
            ))}
          </div>
        </div>

        <section
          id="about"
          tabIndex={-1}
          className="about-section page-container"
          aria-labelledby="about-title"
        >
          <span className="eyebrow about-label" data-reveal>
            <span className="section-number">02 /</span> About
          </span>
          <div className="about-note">
            <h2 id="about-title" data-motion-heading>
              <span className="motion-line"><span>I build digital products</span></span>{" "}
              <span className="motion-line"><em>from idea to interaction.</em></span>
            </h2>
            <ul className="about-byline" aria-label="Professional background" data-reveal>
              <li>
                <BriefcaseBusiness size={15} aria-hidden="true" />
                <span>Solo founder of Revizer</span>
              </li>
              <li>
                <History size={15} aria-hidden="true" />
                <a className="text-link" href="#experience">
                  <span className="text-link-label">3 years of professional experience</span>
                </a>
              </li>
            </ul>
          </div>
        </section>

        <TechStack emblem={<Asterisk />} />

        <ExperienceSection />

        <ContactSection />
      </main>
      <footer className="site-footer page-container">
        <span>Built by Musharraf.</span>
        <a href="#top" className="back-top text-link" data-magnetic>
          <span className="text-link-label">Back to top</span> <ArrowUpToLine size={14} aria-hidden="true" />
        </a>
      </footer>
      <ProjectDialog project={project} onClose={() => setProject(null)} />
    </div>
  );
}
