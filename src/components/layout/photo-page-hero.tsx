import { HeroSlides } from "@/components/home/hero-slides";
import { isBlankCopy } from "@/lib/content/copy";

type PhotoPageHeroProps = {
  titleId: string;
  kicker: string;
  title: string;
  description: string;
  action: { href: `#${string}`; label: string };
  controls?: { pause: string; play: string };
  intervalMs?: number;
};

/** Full-bleed photo hero with centered copy and an in-page action. */
export function PhotoPageHero({ titleId, kicker, title, description, action, controls, intervalMs = 6500 }: PhotoPageHeroProps) {
  return (
    <section
      aria-labelledby={titleId}
      className="relative isolate grid min-h-[calc(100svh-8.5rem-2px-env(safe-area-inset-bottom))] place-items-center overflow-hidden bg-forest-900 text-center text-white md:min-h-[calc(100svh-4rem-1px)]"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-b from-black/40 via-black/60 to-forest-900/80" />
      <div className="mx-auto w-full max-w-6xl px-5 pt-14 pb-20 sm:px-8 [@media(max-height:34rem)]:pt-3 [@media(max-height:34rem)]:pb-16">
        <p className="text-xs font-semibold tracking-[0.2em] text-sand-50 uppercase sm:text-sm">{kicker}</p>
        <h1 id={titleId} className="mt-4 font-serif text-[clamp(2.5rem,6.1vw,4.75rem)] leading-[1.05] text-balance">{title}</h1>
        {!isBlankCopy(description) && (
          <p className="mx-auto mt-5 max-w-xl text-pretty leading-relaxed text-sand-50 sm:text-lg">{description}</p>
        )}
        <a
          href={action.href}
          className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-forest-900 transition-colors hover:bg-sand-100 focus-visible:outline-white"
        >
          {action.label} <span aria-hidden="true">↓</span>
        </a>
      </div>
      <HeroSlides intervalMs={intervalMs} controls={controls} decorative />
    </section>
  );
}
