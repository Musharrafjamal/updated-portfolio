"use client";

import { Maximize, Pause, Play, RotateCw, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { filmPoster } from "./portfolio-media";

function source() {
  const connection = (navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  }).connection;
  const compact = matchMedia("(max-width: 700px)").matches || connection?.saveData ||
    /^(slow-2g|2g|3g)$/.test(connection?.effectiveType ?? "");
  return compact ? "/videos/revizer/product-film-mobile-v1.mp4" : "/videos/revizer/product-film-hd-v1.mp4";
}

function timestamp(seconds: number) {
  return Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");
}

export default function ProjectFilm({ active }: { active: boolean }) {
  const film = useRef<HTMLVideoElement>(null);
  const scrub = useRef<HTMLInputElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const manual = useRef<boolean | null>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const video = film.current;
    if (!video || !active) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const sync = () => {
      if (visible && !document.hidden && (manual.current ?? !reduced.matches)) {
        if (!video.src) video.src = source();
        // A browser may block autoplay. The play button still works in place.
        void video.play().catch(() => {});
      } else video.pause();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .2;
      sync();
    }, { threshold: .2 });
    observer.observe(video);
    const syncControls = () => { video.controls = document.fullscreenElement === video; };
    document.addEventListener("fullscreenchange", syncControls);
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("fullscreenchange", syncControls);
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
      video.pause();
    };
  }, [active]);

  function toggle() {
    const video = film.current;
    if (!video) return;
    manual.current = video.paused || failed;
    if (!manual.current) return video.pause();
    if (!video.src) video.src = source();
    if (failed) {
      setFailed(false);
      video.load();
    }
    void video.play().catch(() => {});
  }

  function updateProgress() {
    const video = film.current;
    const input = scrub.current;
    if (!video || !input || !time.current || !Number.isFinite(video.duration)) return;
    const label = timestamp(video.currentTime);
    input.value = String(video.currentTime);
    input.max = String(video.duration);
    input.setAttribute("aria-valuetext", label + " of " + timestamp(video.duration));
    input.style.setProperty("--played", (video.currentTime / video.duration) * 100 + "%");
    if (time.current.textContent !== label) time.current.textContent = label;
  }

  const action = failed ? "Retry" : playing ? "Pause" : "Play";
  return (
    <>
      <video ref={film} className="revizer-film" poster={filmPoster.src} muted={muted} loop playsInline
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setFailed(true)}
        onTimeUpdate={updateProgress} onLoadedMetadata={updateProgress} aria-label="Revizer product film" />
      <div className="film-controls" aria-hidden={!active} role="group" aria-label="Revizer film controls">
        <button type="button" tabIndex={active ? 0 : -1} aria-label={action + " Revizer film"} onClick={toggle}>
          {failed ? <RotateCw /> : playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
        </button>
        <span ref={time} aria-hidden="true">0:00</span>
        <input type="range" ref={scrub} aria-label="Seek Revizer film" tabIndex={active ? 0 : -1}
          min="0" max="60" step=".1" defaultValue="0"
          onChange={event => {
            if (film.current?.readyState) film.current.currentTime = event.currentTarget.valueAsNumber;
            updateProgress();
          }} />
        <button type="button" tabIndex={active ? 0 : -1} aria-label={(muted ? "Unmute" : "Mute") + " Revizer film"}
          onClick={() => setMuted(value => !value)}>
          {muted ? <VolumeX /> : <Volume2 />}
        </button>
        <button type="button" tabIndex={active ? 0 : -1} aria-label="Full screen Revizer film" onClick={() => {
          const video = film.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
          if (!video) return;
          if (!video.src) toggle();
          if (video.requestFullscreen) void video.requestFullscreen().catch(() => video.webkitEnterFullscreen?.());
          else video.webkitEnterFullscreen?.();
        }}>
          <Maximize />
        </button>
      </div>
    </>
  );
}
