import { ArrowUpRight, type LucideProps } from "lucide-react";
import { useEffect, useRef, useState, type ComponentType } from "react";
import "./keycap.css";

type KeyProps = {
  label: string;
  href: string;
  Icon: ComponentType<LucideProps>;
  newTab?: boolean;
};

export default function NavigationKey({ label, href, Icon, newTab }: KeyProps) {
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
        <Icon aria-hidden={true} />
        {label}
        {newTab && <ArrowUpRight className="key-external" aria-hidden="true" />}
      </span>
      {newTab && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}
