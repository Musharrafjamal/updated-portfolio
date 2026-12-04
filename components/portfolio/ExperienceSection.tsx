import type { ReactNode } from "react";
import { experience } from "@/lib/experience";
import ToolMark from "./ToolMark";
import "./experience.css";

const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function CalendarPage({ period }: { period: string }) {
  const [shortMonth, year] = period.split(" ");
  const month = months.findIndex((name) => name.startsWith(shortMonth));
  const firstWeekday = (new Date(Date.UTC(Number(year), month, 1)).getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(Number(year), month + 1, 0)).getUTCDate();

  return (
    <div className="calendar-page" data-date={`${shortMonth}\n${year}`}>
      <div className="calendar-month">
        <em>{months[month]}</em>
        <span>{year}</span>
      </div>
      <div className="calendar-grid">
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((day) => <b key={day}>{day}</b>)}
        {Array.from({ length: days }, (_, index) => (
          <span key={index} style={index === 0 ? { gridColumnStart: firstWeekday + 1 } : undefined}>
            {index + 1}
          </span>
        ))}
      </div>
    </div>
  );
}

function CareerCalendar({ emblem }: { emblem: ReactNode }) {
  return (
    <div className="career-calendar" aria-hidden="true">
      <div className="calendar-stand">
        <div className="calendar-paper">
          {experience.slice().reverse().map((job) => <CalendarPage key={job.id} period={job.period} />)}
        </div>
        <div className="calendar-binding">
          {Array.from({ length: 6 }, (_, index) => <span key={index} />)}
        </div>
        <div className="calendar-foot">{emblem}</div>
      </div>
    </div>
  );
}

export default function ExperienceSection({ emblem }: { emblem: ReactNode }) {
  return (
    <section id="experience" tabIndex={-1} className="career page-container" aria-labelledby="experience-title">
      <header className="career-heading">
        <span className="eyebrow"><span className="section-number">03 /</span> Experience</span>
        <h2 id="experience-title">Work <em>history.</em></h2>
        <CareerCalendar emblem={emblem} />
      </header>

      <ol className="career-entries" role="list">
        {experience.map((job) => (
          <li key={job.id}>
            <article className="career-entry" id={`role-${job.id}`} aria-labelledby={`title-${job.id}`}>
              <header className="career-identity">
                <span className="career-engraving" aria-hidden="true"><span /></span>
                <p className="career-period">{job.period}</p>
                <h3 id={`title-${job.id}`}>{job.company}</h3>
                <p className="career-role"><em>{job.role}</em></p>
              </header>
              <div className="career-copy">
                <p>{job.summary}</p>
                <ul className="career-highlights">
                  {job.highlights.map((line) => <li key={line}>{line}</li>)}
                </ul>
                <ul className="career-skills" aria-label="Selected tools">
                  {job.tools.slice(0, 3).map((tool) => (
                    <li key={tool}><ToolMark name={tool} />{tool}</li>
                  ))}
                </ul>
              </div>
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}
