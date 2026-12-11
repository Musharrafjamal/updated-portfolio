import Image from "next/image";
import { ArrowUpRight, CodeXml, FileText, Mail } from "lucide-react";
import { useEffect, useRef, useState } from "react";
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

function NavigationKey({ label, href, Icon, newTab }: (typeof keys)[number]) {
  const [pressed, setPressed] = useState(false);
  const startedAt = useRef(0);
  const releaseTimer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(releaseTimer.current), []);

  function press() {
    clearTimeout(releaseTimer.current);
    startedAt.current = performance.now();
    setPressed(true);
  }

  function release() {
    clearTimeout(releaseTimer.current);
    const remaining = 85 - (performance.now() - startedAt.current);
    if (remaining > 0) {
      releaseTimer.current = setTimeout(() => setPressed(false), remaining);
    } else {
      setPressed(false);
    }
  }

  return (
    <a
      className="nav-key"
      href={href}
      target={newTab ? "_blank" : undefined}
      rel={newTab ? "noopener noreferrer" : undefined}
      data-pressed={pressed || undefined}
      onPointerDown={(event) => {
        if (event.isPrimary && event.button === 0) press();
      }}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      onBlur={release}
      onClick={(event) => {
        // Native keyboard and assistive activations can have no pointer events.
        if (event.detail === 0) {
          press();
          release();
        }
      }}
    >
      <span className="key-face">
        <Icon aria-hidden="true" />
        {label}
        {newTab && <ArrowUpRight className="key-external" aria-hidden="true" />}
      </span>
      {newTab && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}

export default function KeyboardHero() {
  return (
    <section id="intro" className="keyboard-hero" aria-labelledby="hero-title">
      <nav className="key-row" aria-label="Main navigation">
        {keys.map((key) => (
          <NavigationKey key={key.href} {...key} />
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
    </section>
  );
}
