import Image from "next/image";
import { CodeXml, FileText, Mail } from "lucide-react";
import { portrait } from "./portfolio-media";
import "./keyboard-hero.css";

function PersonalMark() {
  return (
    <svg viewBox="0 0 100 100" fill="none" aria-hidden="true">
      <path
        d="M50 4v92M4 50h92M17 17l66 66M17 83l66-66"
        stroke="currentColor"
        strokeWidth="15"
      />
    </svg>
  );
}

const keys = [
  { label: "Work", href: "#work", Icon: CodeXml },
  { label: "About", href: "#about", Icon: PersonalMark },
  { label: "Contact", href: "#contact", Icon: Mail },
];

export default function KeyboardHero() {
  return (
    <section id="intro" className="keyboard-hero" aria-labelledby="hero-title">
      <nav className="key-row" aria-label="Main navigation">
        {keys.map(({ label, href, Icon }) => (
          <a key={href} className="nav-key" href={href}>
            <span className="key-face">
              <Icon aria-hidden="true" />
              {label}
            </span>
          </a>
        ))}
      </nav>
      <p className="key-intro">
        <Image
          src={portrait}
          alt=""
          width={52}
          height={52}
          priority
          sizes="52px"
        />
        Hi, I’m Musharraf Jamal.
      </p>
      <h1 id="hero-title">
        Engineer by trade.
        <br />
        <em>Designer at heart.</em>
      </h1>
      <a
        className="hero-resume"
        href="/resume.pdf"
        target="_blank"
        rel="noopener noreferrer"
      >
        <FileText size={17} aria-hidden="true" /> View résumé
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </section>
  );
}
