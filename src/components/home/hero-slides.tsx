"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";

const slides = [
  {
    src: "/Elephant Bathing in a Lush River.png",
    alt: "An elephant standing in a river",
    imageClassName: "object-cover object-right md:object-center",
  },
  {
    src: "/Elephant in a Lush Meadow.png",
    alt: "An elephant standing in a green meadow",
    imageClassName: "object-cover object-center",
  },
] as const;

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(onChange: () => void) {
  const motion = window.matchMedia(REDUCED_MOTION_QUERY);
  motion.addEventListener("change", onChange);
  return () => motion.removeEventListener("change", onChange);
}

function prefersReducedMotion() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/**
 * Full-bleed hero photos. They stay still when the visitor asks for reduced motion.
 */
export function HeroSlides({
  intervalMs = 1500,
  controls,
  decorative = Boolean(controls),
}: {
  intervalMs?: number;
  controls?: { pause: string; play: string };
  decorative?: boolean;
} = {}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    prefersReducedMotion,
    () => true,
  );

  useEffect(() => {
    if (paused || reducedMotion) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      setIndex((current) => (current + 1) % slides.length);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs, paused, reducedMotion]);

  return (
    <>
      <div
        aria-hidden={decorative || undefined}
        className="absolute inset-0 -z-20 overflow-hidden"
      >
        <div
          data-testid="hero-photo-track"
          className="flex h-full transition-transform duration-500 ease-in-out"
          style={{
            width: `${slides.length * 100}%`,
            transform: `translateX(-${(index * 100) / slides.length}%)`,
          }}
        >
          {slides.map((slide, slideIndex) => (
            <div
              key={slide.src}
              className="relative h-full shrink-0"
              style={{ width: `${100 / slides.length}%` }}
            >
              <Image
                src={slide.src}
                alt={decorative ? "" : slide.alt}
                fill
                preload={slideIndex === 0}
                fetchPriority={slideIndex === 0 ? "high" : "low"}
                loading={slideIndex === 0 ? undefined : "eager"}
                sizes="100vw"
                quality={100}
                className={slide.imageClassName}
              />
            </div>
          ))}
        </div>
      </div>
      {controls && (
        <button
          type="button"
          disabled={reducedMotion}
          onClick={() => setPaused((current) => !current)}
          className="absolute right-4 bottom-4 z-10 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-white/60 bg-black/70 px-4 text-xs font-semibold text-white hover:bg-black focus-visible:outline-white motion-reduce:hidden sm:right-8 sm:bottom-6"
        >
          <svg
            aria-hidden="true"
            className="size-3"
            viewBox="0 0 12 12"
            fill="currentColor"
          >
            {paused ? (
              <path d="M3 1l8 5-8 5z" />
            ) : (
              <path d="M2 1h2.5v10H2zm5.5 0H10v10H7.5z" />
            )}
          </svg>
          {paused ? controls.play : controls.pause}
        </button>
      )}
    </>
  );
}
