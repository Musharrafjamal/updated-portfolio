"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export type MailStatus = "idle" | "sending" | "accepted" | "success" | "error";

export function useEnvelope(status: MailStatus, onArrival: () => void) {
  const stage = useRef<HTMLDivElement>(null);
  const control = useRef<(state: MailStatus) => void>();
  const arrived = useRef(onArrival);
  useEffect(() => {
    arrived.current = onArrival;
  }, [onArrival]);

  useEffect(() => {
    const root = stage.current!;
    const piece = root.querySelector<HTMLElement>(".mail-piece")!;
    const card = root.querySelector<HTMLElement>(".contact-form-panel")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let state: MailStatus = "idle";
    let entered = false;
    let flying = false;
    let opening: gsap.core.Timeline;
    let flight: gsap.core.Timeline;

    function dispatch() {
      // A fast response waits for the seal. A slow response holds the closed envelope.
      if (state !== "accepted" || flying || opening.progress() > 0) return;
      flying = true;
      root.dataset.arriving = "true";
      if (reduced.matches) flight.progress(1);
      else flight.play(0);
    }

    const context = gsap.context(() => {
      const layers = ".mail-layer";
      opening = gsap.timeline({ paused: true, onReverseComplete: dispatch });
      // The flap passes behind the sheet edge-on. The sheet changes depth only
      // after its bottom edge has cleared the pocket, in either direction.
      gsap.set(layers, { scale: 0.76, y: 0, yPercent: 0, rotation: 0 });
      gsap.set(card, { scale: 0.71, yPercent: 0, zIndex: 2 });
      gsap.set(".mail-lid", { zIndex: 5 });
      gsap.set(".mail-flap", { rotationX: 0, transformOrigin: "50% 0%" });
      gsap.set(".mail-seal", { scale: 1, opacity: 1 });
      opening
        .to(".mail-seal", { scale: 1.18, opacity: 0, duration: 0.18 }, 0)
        .to(
          layers,
          { scale: 0.58, yPercent: 27, duration: 0.64, ease: "power2.inOut" },
          0.1,
        )
        .to(
          card,
          { scale: 0.54, yPercent: 27, duration: 0.64, ease: "power2.inOut" },
          0.1,
        )
        .to(
          ".mail-flap",
          { rotationX: 178, duration: 0.62, ease: "power2.inOut" },
          0.16,
        )
        .set(".mail-lid", { zIndex: 1 }, 0.47)
        .to(card, { yPercent: -29, duration: 0.61, ease: "power2.inOut" }, 0.64)
        .set(card, { zIndex: 6 }, 1.25)
        .to(
          card,
          { scale: 1, yPercent: 0, duration: 0.68, ease: "power3.inOut" },
          1.25,
        )
        .to(
          ".mail-flap",
          { rotationX: 360, duration: 0.44, ease: "power2.inOut" },
          1.26,
        )
        .to(
          layers,
          {
            scale: 0.98,
            yPercent: 2,
            rotation: -4,
            duration: 0.68,
            ease: "power3.inOut",
          },
          1.25,
        )
        .fromTo(
          ".postmark",
          { opacity: 0, scale: 1.35, y: -18 },
          {
            opacity: 0.77,
            scale: 1,
            y: 0,
            duration: 0.24,
            ease: "back.out(1.6)",
            immediateRender: false,
          },
          1.78,
        );
      // Give the sealed envelope a beat on entry and before a fast send takes off.
      opening.shiftChildren(0.28);

      flight = gsap
        .timeline({ paused: true, onComplete: () => arrived.current() })
        .to(piece, {
          scale: 0.22,
          xPercent: -24,
          yPercent: 12,
          rotation: -14,
          duration: 0.46,
          ease: "power2.inOut",
        })
        .to(piece, {
          scale: 0.11,
          xPercent: 0,
          yPercent: -35,
          rotation: 6,
          duration: 0.56,
          ease: "power2.inOut",
        })
        .to(piece, {
          scale: 0.058,
          yPercent: -12,
          rotation: 0,
          duration: 0.34,
          ease: "power2.in",
        })
        .to(piece, { opacity: 0, duration: 0.09 }, "-=.09");
    }, root);

    function open(immediate = false) {
      entered = true;
      if (immediate || reduced.matches) opening.pause().progress(1, true);
      else opening.timeScale(1).play();
    }
    function revealOnFocus() {
      if (state === "idle" || state === "error") open(true);
    }
    function changeMotion() {
      if (!reduced.matches) return;
      if (flying) flight.progress(1);
      else if (state === "sending" || state === "accepted") {
        opening.pause().progress(0, true);
        dispatch();
      } else open(true);
    }
    // Let the seal come into view before opening, even on short screens.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (state !== "idle" || reduced.matches) return;
        const visibleHeight = Math.min(
          entry.boundingClientRect.height,
          window.innerHeight,
        );
        if (entry.intersectionRect.height >= visibleHeight * 0.68 && !entered)
          open();
        else if (
          !entry.isIntersecting &&
          entry.boundingClientRect.top > 0 &&
          !card.matches(":focus-within")
        ) {
          entered = false;
          opening.pause().progress(0, true);
        }
      },
      { threshold: Array.from({ length: 101 }, (_, i) => i / 100) },
    );
    observer.observe(root);
    card.addEventListener("focusin", revealOnFocus);
    reduced.addEventListener("change", changeMotion);
    if (reduced.matches) open(true);

    control.current = (next) => {
      const previous = state;
      state = next;
      card.inert =
        next === "sending" || next === "accepted" || next === "success";
      if (
        next === "sending" ||
        (next === "accepted" && previous !== "sending")
      ) {
        root.scrollIntoView({
          block: "center",
          behavior: reduced.matches ? "instant" : "smooth",
        });
        if (reduced.matches) opening.pause().progress(0, true);
        else opening.timeScale(1.3).reverse();
        dispatch();
      } else if (next === "accepted") dispatch();
      else if (next === "error") open();
      else if (next === "idle" && previous === "success") {
        flying = false;
        delete root.dataset.arriving;
        flight.pause().progress(0, true);
        open(true);
        card.querySelector("input")?.focus({ preventScroll: true });
      }
    };
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", changeMotion);
      card.removeEventListener("focusin", revealOnFocus);
      card.inert = false;
      delete root.dataset.arriving;
      context.revert();
    };
  }, []);
  useEffect(() => {
    control.current?.(status);
  }, [status]);
  return stage;
}
