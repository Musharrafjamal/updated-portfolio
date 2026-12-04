"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

function animateTechStack(root: HTMLElement, sideBySide: boolean) {
  const section = root.querySelector<HTMLElement>("#stack");
  const sculpture = section?.querySelector<HTMLElement>(".stack-sculpture");
  if (!section || !sculpture) return;

  // The four discs open at different speeds, then turn back into a single stack.
  const layers = sculpture.querySelectorAll<HTMLElement>(".stack-layer");
  const unfold = gsap.timeline({
    scrollTrigger: {
      trigger: sideBySide ? section : sculpture,
      start: "top bottom",
      end: "bottom top",
      scrub: 0.45,
    },
  });
  layers.forEach((layer, index) => {
    const depth = 1.5 - index;
    unfold
      .fromTo(layer, {
        "--lift": `${depth * 5}%`,
        "--turn": "4deg",
        "--tilt": "28deg",
        "--round": "50%",
      }, {
        "--lift": `${depth * 23}%`,
        "--turn": `${-40 + depth * 5}deg`,
        "--tilt": "56deg",
        "--round": "17%",
        duration: sideBySide ? 0.22 : 0.42,
        ease: "power2.inOut",
      }, index * 0.025)
      .to(layer, {
        "--turn": `${-53 - depth * 6}deg`,
        "--lift": `${depth * 26}%`,
        duration: sideBySide ? 0.41 : 0.18,
        ease: "sine.inOut",
      }, sideBySide ? 0.3 : 0.5)
      .to(layer, {
        "--lift": `${depth * 6}%`,
        "--turn": "-100deg",
        "--tilt": "42deg",
        "--round": "50%",
        duration: 0.32,
        ease: "power2.inOut",
      }, 0.68);
  });
  unfold
    .fromTo(sculpture, { yPercent: 9 }, { yPercent: -9, duration: 1, ease: "none" }, 0)
    .fromTo(sculpture.querySelector(".stack-shadow"), { scale: 0.65, opacity: 0.3 },
      { scale: 1, opacity: 1, duration: 0.42 }, 0)
    .to(sculpture.querySelector(".stack-shadow"), { scale: 0.7, opacity: 0.35, duration: 0.32 }, 0.68);

  section.querySelectorAll<HTMLElement>(".stack-group").forEach((group) => {
    // Move by column widths so the marks fan out from the middle on every layout.
    gsap.timeline({
      scrollTrigger: { trigger: group, start: "top 98%", end: "top 69%", scrub: 0.28 },
    })
      .from(group.querySelector("h3 span"), { scaleX: 0, duration: 0.8, ease: "power2.out" }, 0)
      .from(group.querySelectorAll(".stack-featured li"), {
        xPercent: (index) => (1 - index) * 92,
        y: 16, opacity: 0, duration: 0.85, ease: "power3.out",
      }, 0)
      .from(group.querySelectorAll(".stack-mark"), {
        borderRadius: "50%", rotation: -18, scale: 0.78, duration: 0.7, ease: "power2.out",
      }, 0)
      .from(group.querySelectorAll(".stack-name"), {
        opacity: 0, y: 7, stagger: 0.05, duration: 0.42, ease: "power2.out",
      }, 0.22)
      .from(group.querySelectorAll(".stack-more li"), {
        opacity: 0, y: 8, stagger: 0.035, duration: 0.36, ease: "power2.out",
      }, 0.36);
  });
}

// Keep the printed CSS version in place until the first WebGL frame is ready.
function mountCalendar(calendar: HTMLElement, pages: HTMLElement[]) {
  const pose = { view: 0.45, compact: 0, turns: pages.map(() => ({ turn: 0 })) };
  const canvas = document.createElement("canvas");
  canvas.className = "calendar-model";
  let model: ReturnType<typeof import("./calendar-model").createCalendar> | undefined;
  let disposed = false;
  let frame = 0;
  const render = () => {
    if (!model || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      model?.draw(pose);
    });
  };
  const observer = new IntersectionObserver(async (entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    if (!canvas.getContext("webgl2", { alpha: true, antialias: true })) return;
    try {
      const [{ createCalendar }] = await Promise.all([import("./calendar-model"), document.fonts.ready]);
      if (disposed) return;
      model = createCalendar(canvas, pages);
      model.draw(pose);
      calendar.append(canvas);
    } catch {
      dispose();
    }
  }, { rootMargin: "500px 0px" });
  function dispose() {
    disposed = true;
    observer.disconnect();
    cancelAnimationFrame(frame);
    canvas.removeEventListener("webglcontextlost", dispose);
    canvas.remove();
    model?.dispose();
    model = undefined;
  }
  canvas.addEventListener("webglcontextlost", dispose);
  observer.observe(calendar);
  return { pose, render, dispose };
}

function animateCareerCalendar(root: HTMLElement, sideBySide: boolean, compact: boolean, motion: boolean) {
  const section = root.querySelector<HTMLElement>("#experience");
  const calendar = section?.querySelector<HTMLElement>(".career-calendar");
  if (!section || !calendar) return;

  const stand = calendar.querySelector(".calendar-stand");
  const rows = section.querySelectorAll(".career-entries > li");
  // The newest sheet is painted last, on top of the older months.
  const pages = Array.from(calendar.querySelectorAll<HTMLElement>(".calendar-page")).reverse();
  const { pose, render, dispose } = mountCalendar(calendar, pages);
  if (!motion && !sideBySide) return dispose;

  if (compact && motion) {
    gsap.set(section, { attr: { "data-calendar": "compact" } });
    gsap.timeline({
      defaults: { duration: 1, ease: "power1.inOut" },
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: () => `+=${calendar.offsetHeight + 36}`,
        invalidateOnRefresh: true,
        scrub: true,
      },
    })
      .fromTo(calendar, {
        x: () => -(section.clientWidth - calendar.offsetWidth) / 2,
        y: 0, scale: 1,
      }, {
        x: 0, y: () => 18 - calendar.offsetTop,
        scale: () => 76 / calendar.offsetWidth,
      }, 0)
      .to(section.querySelector("h2"), { scale: 0.7 }, 0)
      .fromTo(pages, { "--compact": 0 }, { "--compact": 1, duration: 0.35 }, 0.53)
      .fromTo(pose, { compact: 0 }, { compact: 1, duration: 0.35, onUpdate: render }, 0.53);
  }

  if (motion) {
    gsap.timeline({
      scrollTrigger: {
        trigger: sideBySide || compact ? section : calendar,
        start: "top bottom",
        end: "bottom top",
        scrub: 0.4,
      },
    })
      .fromTo(stand,
        { rotationX: 38, rotationY: 30, rotationZ: -9, scale: 0.83, yPercent: 10 },
        { rotationX: 9, rotationY: 13, rotationZ: -3, scale: 1, yPercent: 0, duration: 0.32, ease: "power2.out" })
      .to(stand, { rotationX: 5, rotationY: -9, rotationZ: 2, yPercent: -3, duration: 0.68, ease: "sine.inOut" })
      .fromTo(pose, { view: 0 }, { view: 1, duration: 1, ease: "none", onUpdate: render }, 0);
  }

  // A reversible turn always settles on a complete month, even if scrolling stops.
  pages.slice(0, -1).forEach((page, index) => {
    const flip = gsap.timeline({ paused: true })
      .to(pose.turns[index], { turn: 1, duration: 1.12, ease: "sine.inOut", onUpdate: render }, 0)
      .to(page, { rotationX: 102, duration: 0.78, ease: "power2.inOut" }, 0)
      .to(page, { "--curl": 1, duration: 0.56, ease: "sine.in" }, 0)
      .to(page, { autoAlpha: 0, duration: 0.14 }, 0.54);

    ScrollTrigger.create({
      trigger: sideBySide || compact ? rows[index + 1] : calendar,
      start: () => sideBySide || compact
        ? `top ${Math.min(window.innerHeight * 0.4, 320)}px`
        : `top ${30 - (index + 1) * 40 / rows.length}%`,
      end: "max",
      onEnter: () => motion ? flip.play() : flip.progress(1),
      onLeaveBack: () => motion ? flip.reverse() : flip.progress(0),
    });
  });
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

    media.add({
      all: "all",
      sideBySide: "(min-width: 701px) and (min-height: 580px)",
      compact: "(max-width: 700px) and (min-height: 550px)",
      motion: "(prefers-reduced-motion: no-preference)",
    }, (context) => {
      const { sideBySide, compact, motion } = context.conditions!;
      if (motion) animateTechStack(element, sideBySide);
      return animateCareerCalendar(element, sideBySide, compact, motion);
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
