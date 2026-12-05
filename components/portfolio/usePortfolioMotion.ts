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
  const glyphs = layers.map((layer) => layer.querySelector<SVGElement>(".stack-glyph")!);
  const tools = panels.map((panel) => Array.from(panel.querySelectorAll("li")));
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
    emblem.style.opacity = String(1 - phase(opening, .2, .7));
    layers.forEach((layer, i) => {
      const slot = (i - first + count) % count;
      const outgoing = slot === 0;
      const swing = outgoing ? travel : 0;
      const level = outgoing
        ? face(0) + (face(count - 1) - face(0)) * descend
        : face(slot) + (face(slot - 1) - face(slot)) * rise;
      // Exchange depth only while the moving plate is clear of the stack.
      layer.style.zIndex = String(outgoing && t >= .5 ? 0 : count - slot);
      layer.style.setProperty("--lift", `${(i - 2.5) * 5 * (1 - opening) + level * opening}%`);
      layer.style.setProperty("--slide", `${swing * 111}%`);
      layer.style.setProperty("--size", String(1 - .23 * swing));
      layer.style.setProperty("--bank", `${-34 * swing}deg`);
      layer.style.setProperty("--turn", `${4 - 45 * opening + 18 * swing}deg`);
      layer.style.setProperty("--tilt", `${29 + 27 * opening}deg`);
      layer.style.setProperty("--round", `${50 - 33 * opening}%`);
      const focus = outgoing ? 1 - phase(t, .23, .66) : slot === 1 ? phase(t, .33, .76) : 0;
      glyphs[i].style.opacity = String(focus * phase(opening, .35, .92));
    });

    panels.forEach((panel, i) => {
      const distance = i - step;
      const opacity = (distance > 0 ? phase(1 - distance, .45, .72) : 1 - phase(-distance, .18, .47))
        * phase(opening, .15, .68);
      panel.style.opacity = String(opacity);
      panel.style.pointerEvents = opacity > .5 ? "" : "none";
      panel.style.transform = `translateY(${Math.sign(distance) * (1 - opacity) * 20}px)`;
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
  const turn = gsap.quickTo(pose, "step", { duration: .92, ease: "sine.inOut", onUpdate: draw });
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
    for (const node of [...layers, ...glyphs, emblem, ...panels, ...tools.flat()]) {
      node.removeAttribute("style");
    }
    layers.forEach((layer, i) => {
      layer.style.setProperty("--slot", String(i));
      layer.style.zIndex = String(count - i);
    });
  };
}

function mountBadge(badge: HTMLElement, cards: HTMLElement[]) {
  const pose = { view: .45, compact: 0, step: 0 };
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

function animateCareerBadge(root: HTMLElement, sideBySide: boolean, compact: boolean, motion: boolean) {
  const section = root.querySelector<HTMLElement>("#experience");
  const badge = section?.querySelector<HTMLElement>(".career-badge");
  if (!section || !badge) return;
  const rows = Array.from(section.querySelectorAll<HTMLElement>(".career-entries > li"));
  const cards = Array.from(badge.querySelectorAll<HTMLElement>(".badge-print"));
  const { pose, render, dispose } = mountBadge(badge, cards);
  if (!motion && !sideBySide) return dispose;

  if (compact && motion) {
    gsap.set(section, { attr: { "data-badge": "compact" } });
    gsap.timeline({
      defaults: { duration: 1, ease: "power1.inOut" },
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: () => `+=${badge.offsetHeight + 36}`,
        invalidateOnRefresh: true,
        scrub: true,
      },
    })
      .fromTo(badge, {
        x: () => -(section.clientWidth - badge.offsetWidth) / 2,
        y: 0, scale: 1,
      }, {
        x: 0, y: () => 18 - badge.offsetTop,
        scale: () => 76 / badge.offsetWidth,
      }, 0)
      .to(section.querySelector("h2"), { scale: 0.7 }, 0)
      .fromTo(pose, { compact: 0 }, { compact: 1, duration: 0.35, onUpdate: render }, 0.53);
  }

  if (motion) {
    gsap.fromTo(pose, { view: 0 }, {
      view: 1, ease: "none", onUpdate: render,
      scrollTrigger: {
        trigger: sideBySide || compact ? section : badge,
        start: "top bottom", end: "bottom top", scrub: .4,
      },
    });
  }

  // Follow the nearest stationary row. One retargetable turn stays in sync
  // when scrolling reverses or skips a role before the previous turn finishes.
  const heading = section.querySelector<HTMLElement>(".career-heading")!;
  const turn = motion ? gsap.quickTo(pose, "step", {
    duration: .68, ease: "power2.out", onUpdate: render,
  }) : null;
  let active = -1;
  const syncRole = () => {
    let next = 0;
    if (sideBySide || compact) {
      const center = (window.innerHeight + (compact ? heading.offsetHeight : 0)) / 2;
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
    let lenis: Lenis | undefined;

    media.add(
      "(prefers-reduced-motion: no-preference) and (min-height: 580px) and (min-width: 701px), (prefers-reduced-motion: no-preference) and (min-height: 610px) and (max-width: 700px)",
      () => animateTechStack(element),
      element,
    );
    media.add({
      all: "all",
      sideBySide: "(min-width: 701px) and (min-height: 580px)",
      compact: "(max-width: 700px) and (min-height: 550px)",
      motion: "(prefers-reduced-motion: no-preference)",
    }, (context) => {
      const { sideBySide, compact, motion } = context.conditions!;
      return animateCareerBadge(element, sideBySide, compact, motion);
    }, element);

    media.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        lenis = new Lenis({
          duration: 1.25,
          smoothWheel: true,
          syncTouch: false,
          prevent: (node) => node.closest("dialog") !== null,
        });
        const activeLenis = lenis;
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
          activeLenis.scrollTo(top - padding);
        };
        element.addEventListener("click", navigate);
        activeLenis.on("scroll", ScrollTrigger.update);
        const tick = (time: number) => activeLenis.raf(time * 1000);
        gsap.ticker.add(tick);

        const header = element.querySelector<HTMLElement>(".site-header");
        if (header) {
          gsap.to(header, {
            yPercent: -30,
            ease: "none",
            scrollTrigger: { start: 0, end: () => header.offsetHeight, scrub: true },
          });
        }

        if (performance.now() < 2500 && window.scrollY < 80)
          gsap
            .timeline({ defaults: { ease: "power4.out" } })
            .from(
              "[data-hero-line]",
              { yPercent: 112, duration: 1.25, stagger: 0.13 },
              0.1,
            )
            .from(
              ".portrait-reveal",
              { y: 85, rotate: 16, scale: 0.82, duration: 1.4 },
              0.4,
            )
            .from(
              ".hero-asterisk",
              { rotate: -160, scale: 0.65, opacity: 0, duration: 1.4 },
              0.3,
            )
            .from(
              "[data-hero-reveal]",
              { y: 35, opacity: 0, duration: 1, stagger: 0.12 },
              0.5,
            );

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

        select<HTMLElement>(".career-entries > li").forEach((row) => {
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
          ScrollTrigger.create({
            trigger: ".craft-marquee",
            start: "top bottom",
            end: "bottom top",
            onToggle: (self) => (self.isActive ? tween.play() : tween.pause()),
            onUpdate: (self) => {
              gsap.to(tween, {
                timeScale: 1 + Math.min(Math.abs(self.getVelocity()) / 550, 3),
                duration: 0.5,
                overwrite: true,
              });
            },
          });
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

        // Contact stays usable throughout its entrance; only its framing moves.
        const contact = element.querySelector<HTMLElement>("#contact");
        if (contact) {
          gsap.from(".contact-talk-button", {
            rotation: -100,
            scale: 0.65,
            duration: 1.3,
            ease: "back.out(1.2)",
            scrollTrigger: {
              trigger: ".contact-heading-row",
              start: "top 86%",
              toggleActions: "play none none reverse",
            },
          });
          gsap.from("[data-contact-field]", {
            y: 55,
            duration: 1,
            stagger: 0.13,
            ease: "power4.out",
            scrollTrigger: {
              trigger: ".contact-form-panel",
              start: "top 89%",
              toggleActions: "play none none reverse",
            },
          });
        }

        const resizeObserver = new ResizeObserver(() => {
          window.clearTimeout(refreshTimer);
          refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 160);
        });
        let refreshTimer = 0;
        resizeObserver.observe(element.querySelector("main")!);
        const onDialog = (event: Event) => {
          if ((event.target as HTMLElement).tagName === "DIALOG") {
            if (element.querySelector("dialog[open]")) activeLenis.stop();
            else activeLenis.start();
          }
        };
        const dialogObserver = new MutationObserver(() => {
          if (element.querySelector("dialog[open]")) activeLenis.stop();
          else activeLenis.start();
        });
        const dialog = element.querySelector("dialog");
        if (dialog)
          dialogObserver.observe(dialog, {
            attributes: true,
            attributeFilter: ["open"],
          });
        element.addEventListener("close", onDialog, true);

        return () => {
          gsap.ticker.remove(tick);
          activeLenis.destroy();
          element.removeEventListener("click", navigate);
          lenis = undefined;
          resizeObserver.disconnect();
          dialogObserver.disconnect();
          element.removeEventListener("close", onDialog, true);
          clearTimeout(refreshTimer);
        };
      },
      element,
    );

    media.add(
      {
        desktop: "(min-width: 701px)",
        motion: "(prefers-reduced-motion: no-preference)",
      },
      (context) => {
        if (!context.conditions?.motion) return;
        const desktop = Boolean(context.conditions.desktop);

        select<HTMLElement>("[data-project-reveal]").forEach((card, index) => {
          const scene = card.querySelector<HTMLElement>(
            ".project-scroll-scene",
          )!;
          const curtain = card.querySelector(".project-curtain");
          const column = index === 0 ? 0 : (index - 1) % 2;
          // The trigger stays in normal flow. Only the complete composition moves;
          // its image has no crop, zoom or hover transform.
          const timeline = gsap.timeline({
            scrollTrigger: {
              trigger: card,
              start: "top 94%",
              end: "bottom 12%",
              scrub: desktop ? 0.7 : 0.4,
              invalidateOnRefresh: true,
            },
          });
          timeline.fromTo(
            scene,
            { y: desktop ? 180 + column * 65 : 110 },
            { y: 0, duration: 0.48, ease: "power3.out" },
            0,
          );
          if (curtain)
            timeline.fromTo(
              curtain,
              { y: 0, yPercent: 0 },
              { y: 0, yPercent: -101, duration: 0.34, ease: "power2.inOut" },
              0.09 + (desktop ? column * 0.035 : 0),
            );
          timeline
            .fromTo(
              card.querySelector(".project-card-meta > span"),
              { yPercent: 115 },
              { yPercent: 0, duration: 0.24, ease: "power3.out" },
              0.19,
            )
            .fromTo(
              card.querySelector("h3 > span"),
              { yPercent: 125 },
              { yPercent: 0, duration: 0.28, ease: "power3.out" },
              0.23,
            )
            .fromTo(
              card.querySelector(".project-caption > p"),
              { y: 20, opacity: 1 },
              { y: 0, opacity: 1, duration: 0.24, ease: "power2.out" },
              0.29,
            )
            .fromTo(
              card.querySelector(".project-open"),
              { y: 25, rotation: -45 },
              { y: 0, rotation: 0, duration: 0.3, ease: "power3.out" },
              0.24,
            )
            .to(
              scene,
              { y: desktop ? -55 : -24, duration: 0.3, ease: "none" },
              0.7,
            );
          const features = card.querySelector(".revizer-features");
          const visit = card.querySelector(".revizer-visit");
          if (features && visit) {
            timeline
              .fromTo(
                features,
                { y: 18, opacity: 1 },
                { y: 0, opacity: 1, duration: 0.26, ease: "power2.out" },
                0.32,
              )
              .fromTo(
                visit,
                { y: 18, opacity: 1 },
                { y: 0, opacity: 1, duration: 0.26, ease: "power2.out" },
                0.37,
              );
          }
        });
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
        const heroExit = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom top",
            scrub: wide ? 1.2 : 0.8,
          },
        });
        heroExit
          .to(
            ".hero-line:first-child",
            { xPercent: wide ? -15 : -9, y: wide ? -60 : 0 },
            0,
          )
          .to(
            ".hero-line.second-line",
            { xPercent: wide ? 18 : 9, y: wide ? -20 : 0 },
            0,
          )
          .to(
            ".hero-portrait",
            {
              y: wide ? -185 : -65,
              rotation: wide ? -12 : -6,
              scale: wide ? 0.86 : 1,
            },
            0,
          )
          .to(
            ".hero-asterisk-orbit",
            { rotation: wide ? 210 : 150, scale: wide ? 0.65 : 1 },
            0,
          );
        if (wide) {
          heroExit.to(".hero-bottom", { yPercent: -70 }, 0);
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
        const portrait = element.querySelector<HTMLElement>(".portrait-frame")!;
        gsap.set(portrait, { transformPerspective: 900 });
        const portraitX = gsap.quickTo(portrait, "rotationX", {
          duration: 0.65,
          ease: "power3.out",
        });
        const portraitY = gsap.quickTo(portrait, "rotationY", {
          duration: 0.65,
          ease: "power3.out",
        });
        const tiltPortrait = (event: PointerEvent) => {
          const bounds = portrait.getBoundingClientRect();
          portraitX((0.5 - (event.clientY - bounds.top) / bounds.height) * 9);
          portraitY(((event.clientX - bounds.left) / bounds.width - 0.5) * 9);
        };
        const resetPortrait = () => {
          portraitX(0);
          portraitY(0);
        };
        portrait.addEventListener("pointermove", tiltPortrait);
        portrait.addEventListener("pointerleave", resetPortrait);
        remove.push(() => {
          portrait.removeEventListener("pointermove", tiltPortrait);
          portrait.removeEventListener("pointerleave", resetPortrait);
        });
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

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          select<HTMLAnchorElement>("[data-nav]").forEach((link) => {
            const active = link.dataset.nav === entry.target.id;
            link.classList.toggle("is-active", active);
            if (active) link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
          });
        });
      },
      { rootMargin: "-15% 0px -65% 0px" },
    );
    select("#intro, #work, #about, #contact").forEach((section) =>
      observer.observe(section),
    );

    const context = gsap.context(() => {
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
    let refreshFrame = 0;
    const imageLoad = () => {
      cancelAnimationFrame(refreshFrame);
      refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());
    };
    const images = select<HTMLImageElement>("img");
    images.forEach((image) => image.addEventListener("load", imageLoad));
    document.fonts.ready.then(() => {
      if (element.isConnected) imageLoad();
    });

    return () => {
      media.revert();
      context.revert();
      observer.disconnect();
      cancelAnimationFrame(refreshFrame);
      images.forEach((image) => image.removeEventListener("load", imageLoad));
    };
  }, [root]);
}
