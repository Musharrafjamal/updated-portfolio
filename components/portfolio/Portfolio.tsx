"use client";

import {
  ArrowUpToLine, BookOpenText, BriefcaseBusiness, FileText,
  FolderOpen, GalleryHorizontalEnd, Github, Globe, History, Mail, MessagesSquare, UserRound,
} from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import TechStack from "./TechStack";
import ExperienceSection from "./ExperienceSection";
import ContactSection from "./ContactSection";
import PersonalBrand from "./PersonalBrand";
import ProjectFilm from "./ProjectFilm";
import PortfolioImage from "./PortfolioImage";
import { portrait } from "./portfolio-media";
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

export default function Portfolio({ intro }: { intro?: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [project, setProject] = useState<SelectedProject | null>(null);

  return (
    <div ref={root} className="portfolio" id="top" tabIndex={-1}>
      <PortfolioMotion root={root} />
      <div className="reading-progress" aria-hidden="true" />
      <header className="site-header">
        <a href="#top" className="wordmark" aria-label="Musharraf Jamal, back to top">
          <PersonalBrand />
        </a>
        <nav
          id="main-navigation"
          className="site-nav"
          aria-label="Main navigation"
        >
          {[
            { label: "Work", id: "work", Icon: FolderOpen },
            { label: "About", id: "about", Icon: UserRound },
            { label: "Contact", id: "contact", Icon: Mail },
          ].map(({ label, id, Icon }) => (
            <a
              href={`#${id}`}
              key={id}
              data-nav={id}
            >
              <Icon size={14} aria-hidden="true" />
              {label}
            </a>
          ))}
          <a
            href="/resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="mobile-resume text-link"
          >
            <FileText size={15} aria-hidden="true" /> <span className="text-link-label">Résumé</span>
          </a>
        </nav>
        <div className="header-right">
          <a
            href="/resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="header-resume text-link"
          >
            <FileText size={15} aria-hidden="true" /> <span className="text-link-label">Résumé</span>
          </a>
          <a href="#contact" className="header-contact" data-magnetic>
            Let’s talk <MessagesSquare size={16} aria-hidden="true" />
          </a>
        </div>
      </header>

      <main id="main-content" tabIndex={-1}>
        {intro ?? <section
          id="intro"
          className="hero page-container"
          aria-labelledby="hero-title"
        >
          <h1 id="hero-title" className="hero-title">
            <span className="hero-line">
              <span data-hero-line>Musharraf</span>
            </span>
            <span className="hero-line second-line">
              <span data-hero-line>
                Jamal<span className="name-period">.</span>
              </span>
              <span className="hero-asterisk-orbit" aria-hidden="true">
                <Asterisk className="hero-asterisk" />
              </span>
            </span>
          </h1>
          <div className="hero-portrait" data-hero-portrait>
            <div className="portrait-reveal">
              <div className="portrait-frame">
                {/* Compress the sunlit highlights while keeping detail in the shirt and skin. */}
                <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
                  <defs>
                    <filter id="street-light" colorInterpolationFilters="sRGB">
                      <feComponentTransfer>
                        <feFuncR type="table" tableValues=".025 .12 .25 .397 .526 .657 .783 .883 .984" />
                        <feFuncG type="table" tableValues=".026 .12 .247 .384 .513 .642 .763 .87 .968" />
                        <feFuncB type="table" tableValues=".03 .12 .242 .373 .499 .622 .745 .852 .949" />
                      </feComponentTransfer>
                      <feColorMatrix type="saturate" values="1.06" />
                    </filter>
                  </defs>
                </svg>
                <PortfolioImage
                  src={portrait}
                  fallbackLabel="Musharraf Jamal"
                  fallbackDescription="Portrait unavailable."
                  alt="Musharraf Jamal holding roses on a sunlit street"
                  width={portrait.width}
                  height={portrait.height}
                  priority
                  unoptimized
                />
                <span className="portrait-label">Always building.</span>
              </div>
            </div>
            <span className="portrait-note">
              the human
              <br />
              behind the code{" "}
              <svg viewBox="0 0 80 45" aria-hidden="true">
                <path
                  d="M2 3c20 25 43 30 65 17m-15-2 15 2-4 13"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
            </span>
          </div>
          <div className="hero-bottom" data-hero-reveal>
            <div className="hero-intro">
              <p>
                Engineer by trade.
                <br />
                <em>Designer at heart.</em>
              </p>
            </div>
            <a href="#work" className="hero-work-link text-link" data-magnetic>
              <span className="text-link-label">Selected work</span>
              <span className="round-arrow">
                <GalleryHorizontalEnd size={19} aria-hidden="true" />
              </span>
            </a>
          </div>
        </section>}

        <section
          id="work"
          tabIndex={-1}
          className="work-section"
          aria-labelledby="work-title"
        >
          <div className="section-heading page-container">
            <span className="eyebrow" data-reveal>
              <span className="section-number">01 /</span> Selected work
            </span>
            <div className="section-heading-row">
              <h2
                id="work-title"
                aria-label="Made with care."
                data-motion-heading
              >
                <span className="motion-line">
                  <span>Made with</span>
                </span>
                <span className="motion-line">
                  <em>care.</em>
                </span>
              </h2>
              <span className="work-index" data-reveal>
                {String(selectedProjects.length).padStart(2, "0")} PROJECTS
              </span>
            </div>
          </div>
          <div className="project-gallery page-container">
            {selectedProjects.map((item) => (
              <article
                className={`project-card cover-${item.slug}`}
                key={item.slug}
                data-project-reveal
              >
                <div className="project-scroll-scene">
                  {item.slug === "revizer" ? (
                    <ProjectFilm
                      onOpenDetails={() => setProject(item)}
                      detailsOpen={project !== null}
                    />
                  ) : (
                    <button
                      className="project-media"
                      onClick={() => setProject(item)}
                      aria-label={`Explore ${item.title} — ${item.number}`}
                      aria-haspopup="dialog"
                    >
                      <PortfolioImage
                        src={item.cover}
                        fallbackLabel={item.title}
                        alt={`${item.title} — ${item.tagline}`}
                        width={1536}
                        height={1024}
                        sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1600px) calc(50vw - 80px), 720px"
                      />
                      <span className="project-curtain" aria-hidden="true">
                        <item.Icon aria-hidden="true" />
                        <span>{item.number}</span>
                      </span>
                    </button>
                  )}
                  <div className="project-caption">
                    <button
                      type="button"
                      className="project-content-trigger"
                      onClick={() => setProject(item)}
                      aria-label={`Read about ${item.title}`}
                      aria-haspopup="dialog"
                    />
                    <div className="project-card-meta">
                      <span>
                        <item.Icon size={13} aria-hidden="true" /> {item.number} / {item.category}
                      </span>
                    </div>
                    <div className="project-name-row">
                      <h3>
                        <span>
                          {item.title}
                          {item.titleAccent && ` ${item.titleAccent}`}
                        </span>
                      </h3>
                      <span className="project-open" aria-hidden="true">
                        <BookOpenText aria-hidden="true" />
                      </span>
                    </div>
                    <p>{item.shortDescription}</p>
                    {item.slug === "revizer" && (
                      <>
                        <ul
                          className="revizer-features"
                          aria-label="Revizer features"
                        >
                          {item.highlights.map((highlight) => (
                            <li key={highlight}>{highlight}</li>
                          ))}
                        </ul>
                        <a
                          className="revizer-visit text-link"
                          href={item.cta.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Visit Revizer (opens in a new tab)"
                        >
                          <span className="text-link-label">Visit Revizer</span>
                          <Globe aria-hidden="true" />
                        </a>
                      </>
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
