import { useEffect, useRef, useState, type PointerEvent } from "react";
import PortfolioImage from "./PortfolioImage";
import type { SelectedProject } from "./portfolio-data";

const previews: Record<string, { label: string; yaw: number; pitch: number }> = {
  revizer: { label: "Revizer voice-study recorder", yaw: -.29, pitch: .09 },
  greenloom: { label: "Greenloom audit terminal with an approval stamp", yaw: -.34, pitch: .12 },
  snaplock: { label: "Snaplock metal backup drive", yaw: .39, pitch: .15 },
  mistribulao: { label: "Mistribulao service ratchet", yaw: -.28, pitch: .12 },
  millet: { label: "Millet Fresh Field grain pouch", yaw: .26, pitch: .02 },
};

export default function ProjectPreview({ project }: { project: SelectedProject }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const controls = useRef<{ rotate: (x: number, y: number) => void; reset: () => void } | null>(null);
  const drag = useRef<{ id: number; x: number; y: number; started: boolean } | null>(null);
  const preview = previews[project.slug];

  useEffect(() => {
    const element = surface.current;
    const drawing = canvas.current;
    if (!preview || !element || !drawing) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let released = false;
    let dispose: (() => void) | undefined;

    void import("./project-models").then(({ createProjectModel }) => {
      if (released) return;
      const model = createProjectModel(drawing, project.slug);
      let yaw = preview.yaw;
      let pitch = preview.pitch;
      let targetYaw = yaw;
      let targetPitch = pitch;
      let frame = 0;
      let previousPaint = 0;

      const draw = (now: number) => {
        const elapsed = Math.min(50, now - previousPaint);
        previousPaint = now;
        const move = reduced.matches ? 1 : 1 - Math.exp(-elapsed / 34);
        yaw += (targetYaw - yaw) * move;
        pitch += (targetPitch - pitch) * move;
        const settled = Math.abs(targetYaw - yaw) < .001 && Math.abs(targetPitch - pitch) < .001;
        if (settled) {
          yaw = targetYaw;
          pitch = targetPitch;
        }
        model.draw(yaw, pitch);
        frame = settled ? 0 : requestAnimationFrame(draw);
      };

      const update = () => {
        if (frame) return;
        previousPaint = performance.now();
        frame = requestAnimationFrame(draw);
      };

      controls.current = {
        rotate(x, y) {
          targetYaw += x;
          targetPitch = Math.max(-.68, Math.min(.68, targetPitch + y));
          update();
        },
        reset() {
          const turn = 2 * Math.PI;
          targetYaw = preview.yaw + Math.round((yaw - preview.yaw) / turn) * turn;
          targetPitch = preview.pitch;
          update();
        },
      };
      const resize = () => {
        if (!element.clientWidth || !element.clientHeight) return;
        model.resize(element.clientWidth, element.clientHeight);
        model.draw(yaw, pitch);
      };
      const observer = new ResizeObserver(resize);
      observer.observe(element);
      const lost = () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
        controls.current = null;
        setReady(false);
      };
      drawing.addEventListener("webglcontextlost", lost);
      dispose = () => {
        observer.disconnect();
        cancelAnimationFrame(frame);
        controls.current = null;
        drawing.removeEventListener("webglcontextlost", lost);
        model.dispose();
      };
      resize();
      setReady(true);
    }).catch(() => {
      dispose?.();
      if (!released) setReady(false);
    });
    return () => {
      released = true;
      dispose?.();
    };
  }, [preview, project.slug]);

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!ready || !event.isPrimary || event.button !== 0) return;
    const started = event.pointerType !== "touch";
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, started };
    event.currentTarget.setPointerCapture(event.pointerId);
    if (started) event.currentTarget.dataset.dragging = "";
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    if (!start.started) {
      if (Math.abs(x) < 6 || Math.abs(x) <= Math.abs(y)) return;
      start.started = true;
      event.currentTarget.dataset.dragging = "";
    }
    const speed = Math.PI * 2 / Math.max(260, event.currentTarget.clientWidth);
    controls.current?.rotate(x * speed, y * speed * .38);
    start.x = event.clientX;
    start.y = event.clientY;
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    delete event.currentTarget.dataset.dragging;
  }

  return (
    <figure className="project-preview">
      <div
        ref={surface}
        className="project-preview-viewport"
        data-interactive={ready || undefined}
        tabIndex={ready ? 0 : undefined}
        role={ready ? "group" : undefined}
        aria-label={ready ? preview?.label : undefined}
        aria-describedby={ready ? "project-preview-help" : undefined}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
        onKeyDown={(event) => {
          if (!ready || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home"].includes(event.key)) return;
          event.preventDefault();
          if (event.key === "Home") {
            controls.current?.reset();
            return;
          }
          const yaw = event.key === "ArrowLeft" ? -.26 : event.key === "ArrowRight" ? .26 : 0;
          const pitch = event.key === "ArrowUp" ? -.15 : event.key === "ArrowDown" ? .15 : 0;
          controls.current?.rotate(yaw, pitch);
        }}
      >
        {!ready && (
          <PortfolioImage
            src={project.cover}
            fallbackLabel={project.title}
            alt={`Product mockup for ${project.title}`}
            width={1536}
            height={1024}
            sizes="(max-width: 740px) 76vw, (max-width: 1120px) 43vw, 480px"
            loading="eager"
          />
        )}
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      {ready && (
        <figcaption>
          <span className="project-preview-drag">Drag to rotate</span>
          <span className="project-preview-swipe">Swipe sideways to rotate</span>
          <span id="project-preview-help" className="sr-only">
            Use the arrow keys to rotate or Home to reset the view.
          </span>
        </figcaption>
      )}
    </figure>
  );
}
