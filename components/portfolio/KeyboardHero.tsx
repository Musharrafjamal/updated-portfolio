import Image from "next/image";
import { CodeXml, FileText, Mail } from "lucide-react";
import NavigationKey from "./NavigationKey";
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
  { label: "Résumé", href: "/resume.pdf", Icon: FileText, newTab: true },
];

export default function KeyboardHero() {
  return (
    <section id="intro" className="keyboard-hero" aria-labelledby="hero-title">
      <nav className="key-row" aria-label="Main navigation">
        {keys.map((key) => (
          <NavigationKey key={key.href} {...key} />
        ))}
      </nav>
      <p className="key-intro">
        <span className="key-portrait" aria-hidden="true">
          <Image
            src={portrait}
            alt=""
            width={288}
            height={288}
            priority
            sizes="(max-width: 480px) 63vw, (max-width: 960px) 288px, 52px"
          />
          <span className="portrait-sticker"><PersonalMark /></span>
        </span>
        <span className="key-greeting">Hi, I’m Musharraf Jamal.</span>
      </p>
      <h1 id="hero-title">
        Engineer by trade.
        <br />
        <em>Designer at heart.</em>
      </h1>
    </section>
  );
}
