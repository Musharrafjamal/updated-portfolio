"use client";

import {
  ArrowUpToLine, BriefcaseBusiness, History,
} from "lucide-react";
import dynamic from "next/dynamic";
import { useRef, useState, type RefObject } from "react";
import TechStack from "./TechStack";
import ExperienceSection from "./ExperienceSection";
import ContactSection from "./ContactSection";
import KeyboardHero from "./KeyboardHero";
import ProjectGallery from "./ProjectGallery";
import ProjectDialog from "./ProjectDialog";
import type { SelectedProject } from "./portfolio-data";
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

export default function Portfolio() {
  const root = useRef<HTMLDivElement>(null);
  const [project, setProject] = useState<SelectedProject | null>(null);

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
          <ProjectGallery onOpen={setProject} detailsOpen={project !== null} />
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
