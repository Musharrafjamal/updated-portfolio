import { useCallback, useEffect, useRef, type MouseEvent, type PointerEvent } from "react";
import { selectedProjects } from "./portfolio-data";

const count = selectedProjects.length;
const wrap = (value: number) => value - count * Math.floor(value / count);
export const projectIndex = (position: number) => wrap(Math.round(position));
export const offsetFrom = (index: number, position: number) =>
  wrap(index - position + count / 2) - count / 2;

// The prints meet edge to edge when they exchange depth. Each travels in
// one direction through the crossing, without bouncing back as it settles.
export function printPose(index: number, position: number) {
  const offset = offsetFrom(index, position);
  const distance = Math.abs(offset);
  const side = Math.sign(offset);
  const depth = Math.min(distance, 2);
  const outer = Math.max(depth - 1, 0);
  const tuck = Math.min(1, (count / 2 - distance) * 2);
  const spread = .525 * Math.sin(Math.min(depth, .5) * Math.PI) + .28 * outer;
  const x = side * spread * tuck;
  const y = (depth + outer) * 5;
  const angle = side * (depth * 9 - outer * 3) * tuck;
  const scale = 1 - .105 * distance;
  return {
    transform: `translate3d(${x * 100}%, ${y}%, 0) rotate(${angle}deg) scale(${scale})`,
    zIndex: count - Math.round(distance),
  };
}

type Drag = {
  id: number;
  left: number;
  top: number;
  start: number;
  unit: number;
  last: number;
  time: number;
  velocity: number;
  moved: boolean;
};

export function useProjectFan(position: number, select: (position: number) => void, expanded: boolean) {
  const deck = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const displayed = useRef(position);
  const frame = useRef(0);
  const reduced = useRef(false);
  const leaving = useRef<Animation | null>(null);

  const paint = useCallback((next: number) => {
    displayed.current = next;
    const cards = deck.current?.children;
    if (!cards) return;
    for (let i = 0; i < cards.length; i++) {
      const pose = printPose(i, next);
      const style = (cards[i] as HTMLElement).style;
      style.setProperty("--pose", pose.transform);
      if (style.zIndex !== String(pose.zIndex)) style.zIndex = String(pose.zIndex);
    }
  }, []);

  const settle = useCallback((target: number) => {
    const element = deck.current;
    if (!element) return;
    cancelAnimationFrame(frame.current);
    const start = displayed.current;
    const distance = target - start;
    leaving.current?.cancel();
    // Peel the outgoing print off the stack to reveal its successor. Keep it
    // above the other prints until the new one has come forward.
    if (expanded && !reduced.current && Number.isInteger(start) && projectIndex(start) !== projectIndex(target)) {
      const top = element.children[projectIndex(start)];
      leaving.current = top.animate([
        { transform: getComputedStyle(top).transform, opacity: 1, zIndex: count + 1 },
        { transform: `translate3d(${-12 * Math.sign(distance)}%, -11%, 0) rotate(${-8 * Math.sign(distance)}deg)`, opacity: 0, zIndex: count + 1 },
      ], { duration: 390, easing: "cubic-bezier(.25,.72,.25,1)" });
    }
    if (expanded || reduced.current || Math.abs(distance) < .001) {
      delete element.dataset.moving;
      paint(target);
      return;
    }
    element.dataset.moving = "";
    const duration = 260 + Math.min(Math.abs(distance), 2) * 270;
    const then = performance.now();
    const step = (now: number) => {
      const t = Math.max(0, Math.min(1, (now - then) / duration));
      const eased = 1 - (1 - t) ** 3 * (1 + 3 * t);
      paint(start + distance * eased);
      if (t < 1) frame.current = requestAnimationFrame(step);
      else delete element.dataset.moving;
    };
    frame.current = requestAnimationFrame(step);
  }, [paint, expanded]);

  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      reduced.current = preference.matches;
      if (!drag.current) settle(position);
    };
    sync();
    preference.addEventListener("change", sync);
    return () => {
      preference.removeEventListener("change", sync);
      cancelAnimationFrame(frame.current);
      leaving.current?.cancel();
    };
  }, [position, settle]);

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick.current = false;
    if (expanded || (event.target as Element).closest(".film-controls")) return;
    if (event.pointerType === "mouse") (event.target as Element).setPointerCapture(event.pointerId);
    drag.current = {
      id: event.pointerId, left: event.clientX, top: event.clientY, start: displayed.current,
      unit: Math.max(140, event.currentTarget.clientWidth * .62),
      last: event.clientX, time: event.timeStamp, velocity: 0, moved: false,
    };
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (!gesture || gesture.id !== event.pointerId) return;
    const dx = gesture.left - event.clientX;
    if (!gesture.moved) {
      const dy = Math.abs(event.clientY - gesture.top);
      if (event.pointerType !== "mouse" && dy >= 7 && dy > Math.abs(dx)) {
        drag.current = null;
        return;
      }
      if (Math.abs(dx) < 7) return;
      gesture.start = displayed.current;
      gesture.moved = true;
      suppressClick.current = true;
      event.currentTarget.dataset.moving = "";
      event.currentTarget.dataset.dragging = "";
    }
    gesture.velocity = (gesture.last - event.clientX) / Math.max(8, event.timeStamp - gesture.time);
    gesture.last = event.clientX;
    gesture.time = event.timeStamp;
    cancelAnimationFrame(frame.current);
    if (!reduced.current) frame.current = requestAnimationFrame(() => paint(gesture.start + dx / gesture.unit));
  }

  function finish(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (!gesture || gesture.id !== event.pointerId) return;
    drag.current = null;
    if (!gesture.moved) return;
    delete event.currentTarget.dataset.dragging;
    const dx = gesture.left - gesture.last;
    const speed = event.timeStamp - gesture.time < 85 ? gesture.velocity : 0;
    const shift = dx / gesture.unit;
    const flick = Math.abs(speed) > .35 && Math.abs(dx) > 12;
    const next = event.type === "pointerup" && (Math.abs(shift) > .24 || flick)
      ? position + Math.sign(dx) * Math.max(1, Math.round(Math.abs(shift)))
      : position;
    if (next === position) settle(position);
    else select(next);
  }

  function onClickCapture(event: MouseEvent<HTMLDivElement>) {
    if (suppressClick.current && event.detail) {
      event.preventDefault();
      event.stopPropagation();
    }
    suppressClick.current = false;
  }

  return {
    ref: deck,
    onPointerDown, onPointerMove, onPointerUp: finish, onPointerCancel: finish,
    onLostPointerCapture: finish, onClickCapture,
  };
}
