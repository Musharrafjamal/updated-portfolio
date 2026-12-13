"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

function animateTechStack(root: HTMLElement) {
  const section = root.querySelector<HTMLElement>("#stack");
  if (!section) return;
  const layers = Array.from(section.querySelectorAll<HTMLElement>(".stack-layer"));
  const panels = Array.from(section.querySelectorAll<HTMLElement>(".stack-group"));
  const rims = layers.map((layer) => layer.querySelector<HTMLElement>(".stack-rim")!);
  const faces = layers.map((layer) => layer.querySelector<HTMLElement>("span")!);
  const glyphs = layers.map((layer) => layer.querySelector<SVGElement>(".stack-glyph")!);
  const touch = matchMedia("(pointer: coarse)").matches;
  const tools = panels.map((panel) => touch ? [] : Array.from(panel.querySelectorAll("li")));
  const emblem = section.querySelector<HTMLElement>(".stack-emblem")!;
  const number = section.querySelector<HTMLElement>(".stack-number")!;
  const ticks = section.querySelectorAll<HTMLElement>(".stack-track i");
  const count = layers.length;
  section.dataset.sequence = "";

  const phase = (value: number, from: number, to: number) => {
    const t = Math.max(0, Math.min(1, (value - from) / (to - from)));
    return t * t * (3 - 2 * t);
  };
  const pose = { opening: 0, step: 0 };
  let displayed = -1;
  let lastOpening = -1;
  const lastSwing = layers.map(() => -1);
  const lastOpacity = panels.map(() => -1);
  const draw = () => {
    const { opening, step } = pose;
    const first = Math.floor(step);
    const t = step - first;
    const rise = phase(t, .38, .95);
    const travel = phase(t, 0, .38) * (1 - phase(t, .62, 1));
    const descend = phase(t, .24, .77);
    const face = (slot: number) => slot === 0 ? -43 : -10 + (slot - 1) * 14;

    const selected = Math.round(step);
    if (displayed !== selected) {
      displayed = selected;
      number.textContent = String(selected + 1).padStart(2, "0");
      ticks.forEach((tick, i) => { tick.dataset.filled = String(i <= selected); });
    }
    const unfolding = opening !== lastOpening;
    if (unfolding) emblem.style.opacity = String(1 - phase(opening, .2, .7));
    layers.forEach((layer, i) => {
      const slot = (i - first + count) % count;
      const outgoing = slot === 0;
      const swing = outgoing ? travel : 0;
      const level = outgoing
        ? face(0) + (face(count - 1) - face(0)) * descend
        : face(slot) + (face(slot - 1) - face(slot)) * rise;
      // Exchange depth only while the moving plate is clear of the stack.
      layer.style.zIndex = String(outgoing && t >= .5 ? 0 : count - slot);
      // Animate the two surfaces directly. Inherited custom properties would
      // invalidate the style of every descendant on every frame.
      const lift = (i - 2.5) * 5 * (1 - opening) + level * opening;
      layer.style.transform = `translate3d(${swing * 111}%, ${lift - 50}%, 0) scale(${1 - .23 * swing})`;
      if (unfolding) layer.style.borderRadius = `${50 - 33 * opening}%`;
      if (unfolding || swing !== lastSwing[i]) {
        const rotation = `rotateY(${-34 * swing}deg) rotateX(${29 + 27 * opening}deg) rotateZ(${4 - 45 * opening + 18 * swing}deg)`;
        rims[i].style.transform = rotation;
        faces[i].style.transform = rotation;
        lastSwing[i] = swing;
      }
      const focus = outgoing ? 1 - phase(t, .23, .66) : slot === 1 ? phase(t, .33, .76) : 0;
      glyphs[i].style.opacity = String(focus * phase(opening, .35, .92));
    });
    lastOpening = opening;

    panels.forEach((panel, i) => {
      const distance = i - step;
      const opacity = (distance > 0 ? phase(1 - distance, .45, .72) : 1 - phase(-distance, .18, .47))
        * phase(opening, .15, .68);
      if (!opacity && lastOpacity[i] === 0) return;
      lastOpacity[i] = opacity;
      panel.style.opacity = String(opacity);
      panel.style.pointerEvents = opacity > .5 ? "" : "none";
      panel.style.transform = `translate3d(0, ${Math.sign(distance) * (1 - opacity) * 20}px, 0)`;
      if (Math.abs(distance) >= 1) return;
      tools[i].forEach((tool, index) => {
        const delay = index * .013;
        const reveal = (distance > 0 ? phase(1 - distance, .5 + delay, .85 + delay) : 1)
          * phase(opening, .32 + delay, .83 + delay);
        tool.style.opacity = String(reveal);
        tool.style.transform = `translateY(${(1 - reveal) * 14}px)`;
      });
    });
  };

  // Let each turn finish even when the reader stops scrolling midway.
  const turn = gsap.quickTo(pose, "step", { duration: touch ? .58 : .92, ease: "sine.inOut", onUpdate: draw });
  let current = -1;
  const sync = (trigger: ScrollTrigger) => {
    const next = Math.round(trigger.progress * (count - 1));
    if (next === current) return;
    if (current < 0) {
      pose.step = next;
      draw();
    } else turn(next);
    current = next;
  };
  gsap.to(pose, {
    opening: 1, ease: "power1.inOut", onUpdate: draw,
    scrollTrigger: { trigger: section, start: "top 83%", end: "top 8%", scrub: .32 },
  });
  const sequence = ScrollTrigger.create({
    trigger: section, start: "top top", end: "bottom bottom", onUpdate: sync, onRefresh: sync,
  });
  sync(sequence);
  return () => {
    delete section.dataset.sequence;
    for (const node of [...layers, ...rims, ...faces, ...glyphs, emblem, ...panels, ...tools.flat()]) {
      node.removeAttribute("style");
    }
    layers.forEach((layer, i) => {
      layer.style.setProperty("--slot", String(i));
      layer.style.zIndex = String(count - i);
    });
  };
}

function mountBadge(badge: HTMLElement, cards: HTMLElement[]) {
  const pose = { view: .45, step: 0 };
  const canvas = document.createElement("canvas");
  canvas.className = "badge-model";
  let model: ReturnType<typeof import("./badge-model").createBadge> | undefined;
  let disposed = false;
  let frame = 0;
  const render = () => {
    if (frame || disposed) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (model) model.draw(pose);
      else cards.forEach((card, i) => {
        card.style.visibility = Math.round(pose.step) === i ? "visible" : "hidden";
      });
    });
  };
  const observer = new IntersectionObserver(async (entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    try {
      const photos = cards.map((card) => card.querySelector("img")!);
      photos.forEach((photo) => { photo.loading = "eager"; });
      if (!canvas.getContext("webgl2", { alpha: true, antialias: true })) return;
      const [{ createBadge }] = await Promise.all([
        import("./badge-model"), document.fonts.ready, ...photos.map((photo) => photo.decode()),
      ]);
      if (disposed) return;
      model = createBadge(canvas, badge, photos);
      model.draw(pose);
      badge.append(canvas);
    } catch {
      // The printed cards also follow the active role if WebGL or an asset fails.
      releaseModel();
    }
  }, { rootMargin: "500px 0px" });
  function releaseModel() {
    canvas.remove();
    model?.dispose();
    model = undefined;
    render();
  }
  function dispose() {
    disposed = true;
    observer.disconnect();
    cancelAnimationFrame(frame);
    canvas.removeEventListener("webglcontextlost", releaseModel);
    releaseModel();
    cards.forEach((card) => card.style.removeProperty("visibility"));
  }
  canvas.addEventListener("webglcontextlost", releaseModel);
  observer.observe(badge);
  return { pose, render, dispose };
}

function animateCareerTickets(root: HTMLElement) {
  const section = root.querySelector<HTMLElement>("#experience");
  if (!section) return;
  gsap.from(section.querySelector("#experience-title"), {
    y: 28, opacity: 0, duration: .65, ease: "power3.out",
    scrollTrigger: { trigger: section, start: "top 94%", toggleActions: "play none none reverse" },
  });

  const rows = section.querySelectorAll<HTMLElement>(".career-entries > li");
  // Watch the stationary row. Let a turn finish through small scroll reversals
  // and only rearm it when the entire ticket is below the viewport again.
  const observer = new IntersectionObserver((entries) => {
    for (const { target, intersectionRatio, isIntersecting, boundingClientRect } of entries) {
      if (intersectionRatio >= .08 || boundingClientRect.top < 0) {
        target.setAttribute("data-ticket", "entered");
      } else if (!isIntersecting) {
        target.setAttribute("data-ticket", "waiting");
      }
    }
  }, { threshold: [0, .08] });
  rows.forEach((row) => {
    row.dataset.ticket = "waiting";
    observer.observe(row);
    // The engraved rings drift with the scroll while the copy stays put.
    gsap.fromTo(row.querySelector(".career-engraving span"), { y: 32 }, {
      y: -32, ease: "none",
      scrollTrigger: { trigger: row, start: "top bottom", end: "bottom top", scrub: .35 },
    });
  });
  return () => {
    observer.disconnect();
    rows.forEach((row) => delete row.dataset.ticket);
  };
}

function animateCareerBadge(root: HTMLElement, sideBySide: boolean, motion: boolean) {
  const section = root.querySelector<HTMLElement>("#experience");
  const badge = section?.querySelector<HTMLElement>(".career-badge");
  if (!section || !badge) return;
  const rows = Array.from(section.querySelectorAll<HTMLElement>(".career-entries > li"));
  const cards = Array.from(badge.querySelectorAll<HTMLElement>(".badge-print"));
  const { pose, render, dispose } = mountBadge(badge, cards);
  if (!motion && !sideBySide) return dispose;

  if (motion) {
    rows.forEach((row) => {
      const card = row.querySelector(".career-entry");
      const skills = row.querySelector(".career-skills");
      // Measure the stationary row. Hold the card still through the reading area.
      gsap.timeline({
        scrollTrigger: { trigger: row, start: "top bottom", end: "bottom top", scrub: 0.32 },
      })
        .from(card, { y: 32, scale: 0.965, opacity: 0, duration: 0.2, ease: "sine.out" }, 0)
        .fromTo(row.querySelector(".career-engraving span"), { y: 20 }, {
          y: -20, duration: 1, ease: "none",
        }, 0)
        .to(card, { y: -24, scale: 0.975, opacity: 0, duration: 0.16, ease: "sine.in" }, 0.84);

      gsap.from(row.querySelectorAll(".career-skills li"), {
        y: 10,
        opacity: 0,
        stagger: 0.045,
        duration: 0.32,
        ease: "power2.out",
        scrollTrigger: { trigger: skills, start: "top 98%", toggleActions: "play none none reverse" },
      });
    });

    gsap.fromTo(pose, { view: 0 }, {
      view: 1, ease: "none", onUpdate: render,
      scrollTrigger: {
        trigger: sideBySide ? section : badge,
        start: "top bottom", end: "bottom top", scrub: .4,
      },
    });
  }

  // Follow the nearest stationary row. One retargetable turn stays in sync
  // when scrolling reverses or skips a role before the previous turn finishes.
  const turn = motion ? gsap.quickTo(pose, "step", {
    duration: .68, ease: "power2.out", onUpdate: render,
  }) : null;
  let active = -1;
  const syncRole = () => {
    let next = 0;
    if (sideBySide) {
      const center = window.innerHeight / 2;
      let nearest = Infinity;
      rows.forEach((row, index) => {
        const rect = row.getBoundingClientRect();
        const distance = Math.abs(rect.top + rect.height / 2 - center);
        if (distance < nearest) {
          nearest = distance;
          next = index;
        }
      });
    } else {
      // In short landscape views the badge scrolls away with the heading.
      const progress = (.3 - badge.getBoundingClientRect().top / window.innerHeight) / .4;
      next = gsap.utils.clamp(0, rows.length - 1, Math.floor(progress * rows.length));
    }
    if (next === active) return;
    if (turn && active !== -1) turn(next);
    else {
      pose.step = next;
      render();
    }
    active = next;
  };
  ScrollTrigger.create({
    trigger: section,
    start: "top bottom",
    end: "bottom top",
    onUpdate: syncRole,
    onRefresh: syncRole,
  });
  syncRole();
  return dispose;
}

export function usePortfolioMotion(root: RefObject<HTMLDivElement>) {
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const media = gsap.matchMedia();
    const select = <T extends Element = HTMLElement>(selector: string) =>
      Array.from(element.querySelectorAll<T>(selector));

    media.add(
      "(prefers-reduced-motion: no-preference) and (min-height: 580px) and (min-width: 701px), (prefers-reduced-motion: no-preference) and (min-height: 610px) and (max-width: 700px)",
      () => animateTechStack(element),
      element,
    );
    media.add({
      desktop: "(min-width: 701px)",
      sideBySide: "(min-height: 580px)",
      motion: "(prefers-reduced-motion: no-preference)",
    }, (context) => {
      const { desktop, sideBySide, motion } = context.conditions!;
      if (desktop) return animateCareerBadge(element, sideBySide, motion);
      if (motion) return animateCareerTickets(element);
    }, element);

    media.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        // Touch scrolling already drives ScrollTrigger through native events.
        const activeLenis = matchMedia("(hover: hover) and (pointer: fine)").matches
          ? new Lenis({ lerp: .12, smoothWheel: true, syncTouch: false })
          : null;
        // Let one scroller handle each anchor so native fragment scrolling
        // cannot interrupt the animated trip to the section.
        const navigate = (event: MouseEvent) => {
          if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
              event.ctrlKey || event.shiftKey || event.altKey) return;
          const link = event.target instanceof Element
            ? event.target.closest<HTMLAnchorElement>('a[href^="#"]')
            : null;
          if (!link || link.target || link.hasAttribute("download")) return;
          const target = document.getElementById(link.hash.slice(1));
          if (!target) return;
          event.preventDefault();
          if (location.hash !== link.hash) history.pushState(null, "", link.hash);
          const top = window.scrollY + target.getBoundingClientRect().top;
          const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
          target.focus({ preventScroll: true });
          if (activeLenis) activeLenis.scrollTo(top - padding, { duration: 1.05 });
          else window.scrollTo({ top: top - padding, behavior: "smooth" });
        };
        element.addEventListener("click", navigate);
        const tick = (time: number) => activeLenis?.raf(time * 1000);
        if (activeLenis) {
          activeLenis.on("scroll", ScrollTrigger.update);
          gsap.ticker.add(tick);
        }

        select<HTMLElement>("[data-reveal]").forEach((item) => {
          gsap.from(item, {
            y: 65,
            opacity: 0,
            duration: 1,
            ease: "power4.out",
            scrollTrigger: {
              trigger: item,
              start: "top 88%",
              toggleActions: "play none none reverse",
            },
          });
        });

        const footer = element.querySelector(".site-footer");
        if (footer) {
          gsap.timeline({
            scrollTrigger: { trigger: footer, start: "top 94%", toggleActions: "play none none reverse" },
          })
            .from(".footer-signature", { opacity: 0, y: 22, duration: .62, ease: "power3.out" })
            .from(".footer-mark", { scale: .55, rotation: -168, duration: .86, ease: "power3.out" }, .08)
            .from(".footer-keys .nav-key", {
              y: 34, opacity: 0, stagger: .065, duration: .52, ease: "back.out(1.55)",
            }, .12);
        }

        // The masks keep large typography crisp while each line travels into view.
        select<HTMLElement>("[data-motion-heading]").forEach((heading) => {
          gsap.from(heading.querySelectorAll(".motion-line > *"), {
            yPercent: 125,
            rotate: 4,
            duration: 1,
            stagger: 0.12,
            ease: "power4.out",
            scrollTrigger: {
              trigger: heading,
              start: "top 92%",
              end: "top 36%",
              scrub: 0.65,
            },
          });
        });

        const marquee = element.querySelector<HTMLElement>(".marquee-track");
        if (marquee) {
          const tween = gsap.to(marquee, {
            xPercent: -50,
            repeat: -1,
            duration: 26,
            ease: "none",
            paused: true,
          });
          const speed = gsap.quickTo(tween, "timeScale", { duration: .5 });
          gsap.fromTo(
            ".craft-marquee",
            { rotation: -4, scale: 1.08 },
            {
              rotation: 3,
              scale: 1.08,
              ease: "none",
              scrollTrigger: {
                trigger: ".craft-marquee",
                start: "top bottom",
                end: "bottom top",
                scrub: 1.2,
                onToggle: (self) => (self.isActive ? tween.play() : tween.pause()),
                onUpdate: (self) => speed(1 + Math.min(Math.abs(self.getVelocity()) / 550, 3)),
                onScrubComplete: () => speed(1),
              },
            },
          );
          gsap.to(".marquee-track svg", {
            rotation: 180,
            ease: "none",
            scrollTrigger: {
              trigger: ".craft-marquee",
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
            },
          });
        }

        // Media has reserved space. Only remeasure triggers when the layout
        // actually changes, e.g. after a visitor expands an experience ticket.
        let refreshTimer = 0;
        const main = element.querySelector("main")!;
        let height = main.offsetHeight;
        let width = main.offsetWidth;
        const resizeObserver = new ResizeObserver(([{ contentRect }]) => {
          if (Math.round(contentRect.height) === height && Math.round(contentRect.width) === width) return;
          height = Math.round(contentRect.height);
          width = Math.round(contentRect.width);
          window.clearTimeout(refreshTimer);
          refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 160);
        });
        resizeObserver.observe(main);
        return () => {
          gsap.ticker.remove(tick);
          activeLenis?.destroy();
          element.removeEventListener("click", navigate);
          resizeObserver.disconnect();
          clearTimeout(refreshTimer);
        };
      },
      element,
    );

    media.add(
      {
        wide: "(min-width: 801px) and (min-height: 680px)",
        motion: "(prefers-reduced-motion: no-preference)",
      },
      (context) => {
        if (!context.conditions?.motion) return;
        const wide = context.conditions.wide;
        if (wide) {
          select<HTMLElement>("[data-motion-heading]").forEach(
            (heading, index) => {
              gsap.fromTo(
                heading,
                { x: index % 2 ? 35 : -35 },
                {
                  x: index % 2 ? -35 : 35,
                  ease: "none",
                  scrollTrigger: {
                    trigger: heading,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: 1.3,
                  },
                },
              );
            },
          );
        }
      },
      element,
    );

    media.add(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
      () => {
        const remove: (() => void)[] = [];
        select<HTMLElement>("[data-magnetic]").forEach((item) => {
          const xTo = gsap.quickTo(item, "x", {
            duration: 0.45,
            ease: "power3.out",
          });
          const yTo = gsap.quickTo(item, "y", {
            duration: 0.45,
            ease: "power3.out",
          });
          const move = (event: PointerEvent) => {
            const bounds = item.getBoundingClientRect();
            xTo((event.clientX - bounds.left - bounds.width / 2) * 0.13);
            yTo((event.clientY - bounds.top - bounds.height / 2) * 0.13);
          };
          const leave = () => {
            xTo(0);
            yTo(0);
          };
          item.addEventListener("pointermove", move);
          item.addEventListener("pointerleave", leave);
          remove.push(() => {
            item.removeEventListener("pointermove", move);
            item.removeEventListener("pointerleave", leave);
          });
        });

        return () => remove.forEach((cleanup) => cleanup());
      },
      element,
    );

    const context = gsap.context(() => {
      if (CSS.supports("animation-timeline: scroll()")) return;
      gsap.to(".reading-progress", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: element,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
        },
      });
    }, element);

    return () => {
      media.revert();
      context.revert();
    };
  }, [root]);
}
