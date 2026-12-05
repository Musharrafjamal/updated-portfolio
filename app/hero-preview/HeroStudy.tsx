import Image from "next/image";
import { CodeXml, GalleryHorizontalEnd, PenTool } from "lucide-react";
import {
  portrait,
  projectCovers,
} from "@/components/portfolio/portfolio-media";
import "./studies.css";

type Concept = "journal" | "cinema" | "keys" | "prints";

function WorkLink() {
  return (
    <a className="study-work" href="#work">
      <GalleryHorizontalEnd size={17} aria-hidden="true" />
      Selected work
    </a>
  );
}

function Photo() {
  return (
    <Image
      src={portrait}
      alt="Musharraf Jamal holding roses on a sunlit street"
      priority
      unoptimized
    />
  );
}

function Star() {
  return (
    <svg className="study-star" aria-hidden="true" viewBox="0 0 100 100">
      <path
        d="M50 4v92M4 50h92M17 17l66 66M17 83l66-66"
        stroke="currentColor"
        strokeWidth="15"
      />
    </svg>
  );
}

function Journal() {
  return (
    <div className="journal-desk">
      <div className="journal-book">
        <div className="journal-page journal-copy">
          <Star />
          <h1>
            Musharraf
            <br />
            <em>Jamal.</em>
          </h1>
          <p>
            Engineer by trade.
            <br />
            Designer at heart.
          </p>
          <WorkLink />
        </div>
        <div className="journal-page journal-photo">
          <figure>
            <Photo />
            <figcaption>Out in the world.</figcaption>
          </figure>
          <span className="journal-ribbon" aria-hidden="true" />
        </div>
      </div>
      <div className="journal-pencil" aria-hidden="true">
        <i />
      </div>
    </div>
  );
}

function Cinema() {
  return (
    <div className="cinema-frame">
      <div className="cinema-photo">
        <Photo />
      </div>
      <div className="cinema-copy">
        <Star />
        <h1>
          Musharraf
          <br />
          <em>Jamal.</em>
        </h1>
        <p>Engineer by trade. Designer at heart.</p>
        <WorkLink />
      </div>
    </div>
  );
}

function Keys() {
  return (
    <>
      <div className="key-row" aria-hidden="true">
        <div className="study-key">
          <span>
            <CodeXml />
          </span>
        </div>
        <div className="study-key">
          <span>
            <Star />
          </span>
        </div>
        <div className="study-key">
          <span>
            <PenTool />
          </span>
        </div>
      </div>
      <div className="key-intro">
        <Photo /> Hi, I’m Musharraf Jamal.
      </div>
      <h1>
        Engineer by trade.
        <br />
        <em>Designer at heart.</em>
      </h1>
      <WorkLink />
    </>
  );
}

function Prints() {
  return (
    <>
      <h1>
        Musharraf <em>Jamal.</em>
      </h1>
      <p>Engineer by trade. Designer at heart.</p>
      <div className="print-fan">
        {(
          ["mistribulao", "revizer", "portrait", "snaplock", "millet"] as const
        ).map((id, i) => (
          <figure key={id} className={`print print-${i}`}>
            {id === "portrait" ? (
              <Photo />
            ) : (
              <Image src={projectCovers[id]} alt="" priority unoptimized />
            )}
          </figure>
        ))}
      </div>
      <WorkLink />
    </>
  );
}

export default function HeroStudy({ concept }: { concept: Concept }) {
  const Study = {
    journal: Journal,
    cinema: Cinema,
    keys: Keys,
    prints: Prints,
  }[concept];
  return (
    <section id="intro" className={`hero-study study-${concept}`}>
      <Study />
    </section>
  );
}
