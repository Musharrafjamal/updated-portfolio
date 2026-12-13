"use client";

import { ArrowUp, BriefcaseBusiness, History } from "lucide-react";
import dynamic from "next/dynamic";
import { useRef, type RefObject } from "react";
import TechStack from "./TechStack";
import ExperienceSection from "./ExperienceSection";
import ContactSection from "./ContactSection";
import KeyboardHero from "./KeyboardHero";
import ProjectGallery from "./ProjectGallery";
import SiteFooter from "./SiteFooter";
import "./section-navigation.css";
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

  return (
    <div ref={root} className="portfolio" id="top" tabIndex={-1}>
      <PortfolioMotion root={root} />
      <div className="reading-progress" aria-hidden="true" />
      <main id="main-content" tabIndex={-1}>
        <KeyboardHero />

        <ProjectGallery />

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
      <SiteFooter emblem={<Asterisk />} />
      <div className="key-passage" aria-hidden="true">
        <div className="passage-paper" />
        <span className="passage-arrow"><ArrowUp /></span>
        <div className="passage-disc" />
        <div className="passage-envelope">
          <i className="fold-left" />
          <i className="fold-right" />
          <i className="fold-bottom" />
          <i className="fold-top" />
        </div>
        <div className="passage-mark"><Asterisk /></div>
      </div>
    </div>
  );
}
