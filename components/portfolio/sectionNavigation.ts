import type Lenis from "lenis";

const settle = "cubic-bezier(.22, 1, .36, 1)";
const sweep = "cubic-bezier(.55, .02, .23, 1)";

function offset(from: DOMRect, to: DOMRect) {
  const x = to.left + to.width / 2 - from.left - from.width / 2;
  const y = to.top + to.height / 2 - from.top - from.height / 2;
  return `translate3d(${x}px, ${y}px, 0)`;
}

export function bindSectionNavigation(root: HTMLElement, lenis: Lenis | null) {
  const passage = root.querySelector<HTMLElement>(".key-passage")!;
  const mark = passage.querySelector<HTMLElement>(".passage-mark")!;
  const stage = root.querySelector<HTMLElement>(".postcard-envelope")!;
  const animations: Animation[] = [];
  let listeners: AbortController | undefined;
  let scrollingToWork = false;

  function play(node: Element, frames: Keyframe[], duration: number, delay = 0, easing = settle) {
    const animation = node.animate(frames, { duration, delay, easing, fill: "both" });
    animations.push(animation);
    return animation;
  }

  function clear() {
    scrollingToWork = false;
    listeners?.abort();
    listeners = undefined;
    for (const animation of animations) {
      animation.onfinish = null;
      animation.cancel();
    }
    animations.length = 0;
    delete passage.dataset.section;
    if (stage.hasAttribute("data-landing")) {
      delete stage.dataset.landing;
      stage.dispatchEvent(new Event("envelope-arrived"));
    }
  }

  function interrupt() {
    if (scrollingToWork) {
      // Cancel the scroll as well as the print animations.
      if (lenis) {
        lenis.stop();
        lenis.start();
      } else window.scrollTo({ top: window.scrollY, behavior: "instant" });
    }
    clear();
  }

  // Deal the actual gallery prints, keeping the playing video in its frame.
  function work(section: HTMLElement) {
    const expanded = section.hasAttribute("data-expanded");
    if (!expanded) {
      section.querySelectorAll<HTMLElement>(".work-slot").forEach((slot) => {
        const order = Number(slot.style.getPropertyValue("--order"));
        const pose = slot.style.getPropertyValue("--pose");
        play(slot, [
          { transform: `translate3d(-3%, 14%, 0) rotate(${-6 + order * 2}deg) scale(.86)` },
          { transform: pose },
        ], 600, 160 + Math.abs(order) * 75, "cubic-bezier(.23, .84, .28, 1.06)");
      });
    }
    play(section.querySelector(".work-header")!, [
      { transform: "translateY(12px)" }, { transform: "none" },
    ], 460, 120);
    play(section.querySelector(expanded ? ".work-story" : ".work-caption")!, [
      { transform: "translateY(24px)", opacity: 0 }, { transform: "none", opacity: 1 },
    ], 520, 390).onfinish = clear;
  }

  // Expand from the pressed key. Move the document only when fully covered.
  function about(link: HTMLAnchorElement, section: HTMLElement, jump: () => void) {
    const disc = passage.querySelector<HTMLElement>(".passage-disc")!;
    const origin = link.querySelector("svg")!.getBoundingClientRect();
    const center = mark.getBoundingClientRect();
    const start = offset(center, origin);
    const spin = "translate3d(0, 0, 0) rotate(135deg) scale(1)";
    const cover = "translate3d(0, 0, 0) scale(1.48)";
    play(mark, [
      { transform: `${start} rotate(-10deg) scale(${origin.width / center.width})` },
      { transform: spin },
    ], 380, 0, sweep);
    play(disc, [
      { transform: `${start} scale(0)` }, { transform: cover },
    ], 380, 0, sweep).onfinish = () => {
      jump();
      // The About label is still rising into place when the page jumps.
      const label = section.querySelector(".section-number")!.getBoundingClientRect();
      const eyebrow = section.querySelector(".about-label")!;
      label.y -= new DOMMatrixReadOnly(getComputedStyle(eyebrow).transform).m42;
      const end = offset(center, label);
      play(mark, [
        { transform: spin }, { transform: `${end} rotate(315deg) scale(0)` },
      ], 460, 0, sweep);
      play(disc, [
        { transform: cover }, { transform: `${end} scale(0)` },
      ], 460, 0, sweep).onfinish = clear;
    };
  }

  function contact(jump: () => void) {
    const envelope = passage.querySelector<HTMLElement>(".passage-envelope")!;
    const folds = ["-58%, 0", "58%, 0", "0, 60%", "0, -64%"];
    folds.forEach((from, i) => {
      play(envelope.children[i], [
        { transform: `translate3d(${from}, 0)` }, { transform: "none" },
      ], 310, i * 32, sweep);
    });
    play(mark, [
      { transform: "rotate(-40deg) scale(1.5)", opacity: 0 },
      { transform: "rotate(0) scale(1)", opacity: 1 },
    ], 170, 280).onfinish = () => {
      stage.dataset.landing = "";
      jump();
      const paper = stage.querySelector(".mail-back")!.getBoundingClientRect();
      const seal = stage.querySelector(".mail-seal")!.getBoundingClientRect();
      const sheet = envelope.getBoundingClientRect();
      const stamp = mark.getBoundingClientRect();
      // The envelope changes aspect ratio on phones. Keep the seal circular.
      for (const [node, from, to] of [[envelope, sheet, paper], [mark, stamp, seal]] as const) {
        play(node, [
          { transform: "none" },
          { transform: `${offset(from, to)} scale(${to.width / from.width}, ${to.height / from.height})` },
        ], 430, 0, sweep);
      }
      play(passage, [{ opacity: 1 }, { opacity: 0 }], 110, 350).onfinish = clear;
    };
  }

  function backToTop(link: HTMLAnchorElement, jump: () => void) {
    const paper = passage.querySelector(".passage-paper")!;
    const arrow = passage.querySelector(".passage-arrow")!;
    const origin = link.querySelector(".back-arrow")!.getBoundingClientRect();
    const center = arrow.getBoundingClientRect();
    play(arrow, [
      { transform: `${offset(center, origin)} scale(${origin.width / center.width})` },
      { transform: "translate3d(0, 0, 0) scale(1)" },
    ], 370, 0, sweep);
    play(paper, [
      { transform: "translateY(100%)" }, { transform: "translateY(0)" },
    ], 370, 0, sweep).onfinish = () => {
      jump();
      play(arrow, [
        { transform: "translateY(0)" }, { transform: "translateY(-70vh)" },
      ], 340, 0, "cubic-bezier(.5, 0, .75, .45)");
      play(paper, [
        { transform: "translateY(0)" }, { transform: "translateY(-100%)" },
      ], 410, 0, sweep);
      const keys = root.querySelectorAll(".key-row .nav-key");
      keys.forEach((key, i) => {
        const rise = play(key, [
          { translate: "0 35%" }, { translate: "0 0" },
        ], 350, 160 + i * 38, "cubic-bezier(.2, 1.45, .35, 1)");
        if (i === keys.length - 1) rise.onfinish = clear;
      });
    };
  }

  function navigate(event: MouseEvent) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element
      ? event.target.closest<HTMLAnchorElement>('a[href^="#"]')
      : null;
    if (!link || link.target || link.hasAttribute("download")) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    event.preventDefault();
    interrupt();

    const go = (immediate = true) => {
      if (location.hash !== link.hash) history.pushState(null, "", link.hash);
      const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      let top = target.getBoundingClientRect().top - padding;
      if (target.id === "contact") {
        // Land inside the 65% opening threshold. In short landscape views,
        // frame the postcard itself if the heading cannot fit above it.
        const box = stage.getBoundingClientRect();
        const heading = target.querySelector(".compose-heading")!.getBoundingClientRect();
        top = Math.max(top, box.top + Math.min(box.height, innerHeight) / 2 - innerHeight * .62);
        if (top > heading.top) top = box.top - 12;
      }
      top += window.scrollY;
      target.focus({ preventScroll: true });
      if (lenis) lenis.scrollTo(top, { immediate, duration: target.id === "work" ? .8 : 1.05 });
      else window.scrollTo({ top, behavior: immediate ? "instant" : "smooth" });
    };

    const heroKey = link.matches(".key-row .nav-key") && ["work", "about", "contact"].includes(target.id);
    const footerLink = link.matches(".back-top") && target.id === "top";
    if (!(heroKey || footerLink) || !event.detail || !Element.prototype.animate) {
      go(!event.detail);
      return;
    }
    listeners = new AbortController();
    for (const type of ["pointerdown", "touchmove", "wheel", "keydown", "popstate", "pagehide"]) {
      window.addEventListener(type, interrupt, { signal: listeners.signal, passive: true, capture: true });
    }
    if (target.id === "work") {
      scrollingToWork = true;
      go(false);
      work(target);
    } else {
      passage.dataset.section = target.id;
      if (footerLink) backToTop(link, go);
      else if (target.id === "about") about(link, target, go);
      else contact(go);
    }
  }

  root.addEventListener("click", navigate);
  return () => {
    root.removeEventListener("click", navigate);
    interrupt();
  };
}
