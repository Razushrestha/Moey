import { HeroSlides } from "@/components/home/hero-slides";
import { isBlankCopy } from "@/lib/content/copy";

/**
 * Shared page hero for public pages: same scrolling images as the homepage,
 * with centered heading and intro text.
 */
export function PageHero({
  titleId,
  title,
  description,
  descriptionClassName,
}: {
  titleId: string;
  title: string;
  description: string;
  descriptionClassName?: string;
}) {
  return (
    <section
      aria-labelledby={titleId}
      className="relative isolate flex min-h-[calc(100svh-4rem)] items-center overflow-hidden"
    >
      <HeroSlides />
      <div className="flex w-full flex-col items-start gap-4 px-4 py-16 pb-28 text-left sm:px-8 md:pb-16 lg:px-12">
        <div className="max-w-5xl">
          <h1
            id={titleId}
            className="font-serif text-[clamp(1.8rem,4.8vw,3.75rem)] leading-tight text-ink-900 [text-shadow:0_0_2px_rgb(239_238_233),0_0_18px_rgb(239_238_233_/_0.95),0_1px_1px_rgb(239_238_233)]"
          >
            {title}
          </h1>
          {!isBlankCopy(description) && (
            <p
              className={`mt-4 max-w-4xl text-lg leading-relaxed text-ink-900 [text-shadow:0_0_2px_rgb(239_238_233),0_0_14px_rgb(239_238_233_/_0.95),0_1px_1px_rgb(239_238_233)] ${descriptionClassName ?? ""}`}
            >
              {description}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
