import Image from "next/image";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { HeroSlides } from "@/components/home/hero-slides";
import { OfficialSections } from "@/components/content/official-content";
import { isBlankCopy } from "@/lib/content/copy";
import { PageSeo } from "@/components/seo/page-seo";

const MILESTONE_YEARS = ["2013", "2014", "2024"] as const;

const FOUNDER_INTERVIEWS = [
  "https://english.onlinekhabar.com/its-time-for-nepali-tourism-entrepreneurs-to-make-a-decision-about-the-future-of-elephants.html",
  "https://www.theelephantsoul.com/blogel/expat-entrepreneur-of-the-month-lena-quenard",
  "https://english.onlinekhabar.com/service-or-visa-misuse-a-story-of-foreigners-involvement-in-animal-care-in-nepal-and-subsequent-threats.html",
] as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata.pages.about" });
  return pageMetadata(locale, "/about", {
    title: t("title"),
    description: t("description"),
  });
}

export default function AboutPage() {
  const t = useTranslations("AboutPage");
  const story = t("blocks.moey.text")
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  return (
    <>
      <PageSeo name="About" path="/about" />
      <section
        aria-labelledby="about-title"
        className="relative isolate grid min-h-[calc(100svh-8.5rem-2px-env(safe-area-inset-bottom))] place-items-center overflow-hidden bg-forest-900 text-center text-white md:min-h-[calc(100svh-4rem-1px)]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-black/55"
        />
        <div className="mx-auto w-full max-w-6xl px-5 pt-16 pb-20 sm:px-8 [@media(max-height:34rem)]:pt-3 [@media(max-height:34rem)]:pb-16">
          <p className="text-xs font-semibold tracking-[0.2em] text-sand-50 uppercase sm:text-sm">
            {t("kicker")}
          </p>
          <h1
            id="about-title"
            className="mt-4 font-serif text-[clamp(2.5rem,6.1vw,4.75rem)] leading-[1.05] text-balance"
          >
            {t("title")}
          </h1>
          {!isBlankCopy(t("intro")) && (
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-sand-50 sm:text-lg">
              {t("intro")}
            </p>
          )}
          <a
            href="#moey-story"
            className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-forest-900 transition-colors hover:bg-sand-100 focus-visible:outline-white"
          >
            {t("storyCta")}
            <span aria-hidden="true">↓</span>
          </a>
        </div>
        <HeroSlides
          intervalMs={6500}
          controls={{ pause: t("pausePhotos"), play: t("playPhotos") }}
        />
      </section>

      <section aria-label={t("milestones.label")} className="border-b border-sand-200 bg-sand-50">
        <ol className="mx-auto grid max-w-5xl divide-y divide-sand-200 px-5 text-center sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-8 sm:py-6">
          {MILESTONE_YEARS.map((year) => (
            <li key={year} className="px-3 py-4 sm:py-2">
              <time dateTime={year} className="font-serif text-2xl text-forest-900 sm:text-3xl">
                {year}
              </time>
              <p className="mt-1 text-sm leading-snug text-ink-700">
                {t(`milestones.${year}`)}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section
        id="moey-story"
        aria-labelledby="moey-story-title"
        className="scroll-mt-24 bg-sand-50 px-5 py-14 sm:px-8 sm:py-20"
      >
        <div className="mx-auto grid max-w-6xl items-center gap-8 rounded-3xl bg-white p-6 shadow-[0_24px_60px_-36px_rgba(26,58,58,0.35)] ring-1 ring-sand-200 sm:p-8 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-12 lg:p-10">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-[0.18em] text-forest-700 uppercase">
              {t("kicker")}
            </p>
            <h2
              id="moey-story-title"
              className="mt-3 font-serif text-3xl text-balance text-forest-900 sm:text-4xl"
            >
              {t("blocks.moey.title")}
            </h2>
            <div
              aria-hidden="true"
              className="mt-4 h-px w-16 bg-forest-700/40"
            />
            <div className="mt-6 space-y-4 text-pretty leading-relaxed text-ink-700 sm:text-lg">
              {story.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
          <figure className="relative min-w-0 overflow-hidden rounded-2xl bg-sand-100 shadow-[0_18px_40px_-24px_rgba(26,58,58,0.45)]">
            <div className="relative aspect-[8/5]">
              <Image
                src="/Asian Elephant in a Lush Forest.png"
                alt={t("moeyPhotoAlt")}
                fill
                sizes="(min-width: 76rem) 36rem, (min-width: 64rem) 48vw, 100vw"
                className="object-cover object-center"
              />
            </div>
          </figure>
        </div>
        <div className="mx-auto mt-10 grid max-w-5xl border-y border-sand-200 md:grid-cols-2 md:grid-rows-[auto_1fr]">
          {(["experience", "mission"] as const).map((block) => {
            const items = t(`blocks.${block}.text`)
              .replace(/\r\n/g, "\n")
              .split("\n")
              .map((item) => item.replace(/\s+/g, " ").trim())
              .filter(Boolean);
            return (
              <section
                key={block}
                aria-labelledby={`about-${block}`}
                className="grid grid-rows-[auto_1fr] px-4 py-8 not-last:border-b border-sand-200 md:row-span-2 md:grid-rows-subgrid md:px-8 md:not-last:border-r md:not-last:border-b-0"
              >
                <h2 id={`about-${block}`} className="text-center font-serif text-2xl text-forest-900">
                  {t(`blocks.${block}.title`)}
                </h2>
                <div className="mt-4">
                  {items.length > 1 ? (
                    <ul className="mx-auto w-full max-w-md list-disc space-y-3 pl-5 text-left text-pretty leading-relaxed text-ink-700">
                      {items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mx-auto w-full max-w-md text-left text-pretty leading-relaxed text-ink-700">
                      {items[0]}
                    </p>
                  )}
                  {block === "experience" && (
                    <div className="mt-6">
                      <h3
                        id="about-interviews"
                        className="text-center text-xs font-semibold tracking-[0.18em] text-forest-700 uppercase"
                      >
                        {t("interviews.label")}
                      </h3>
                      <ul className="mt-3 space-y-2">
                        {FOUNDER_INTERVIEWS.map((href, index) => (
                          <li key={href}>
                            <a
                              href={href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-3 rounded-xl border border-sand-200 bg-sand-50 px-3 py-3 text-left transition-colors hover:border-forest-200 hover:bg-white"
                            >
                              <span className="flex w-[5.75rem] shrink-0 flex-col sm:w-28">
                                <span className="text-sm font-semibold leading-snug text-forest-900">
                                  {t(`interviews.items.${index}.source`)}
                                </span>
                                <span className="text-xs text-ink-500">
                                  {t("interviews.kind")}
                                </span>
                              </span>
                              <span className="min-w-0 flex-1 text-sm leading-snug font-medium text-forest-700">
                                {t(`interviews.items.${index}.title`)}
                              </span>
                              <span aria-hidden="true" className="shrink-0 text-base text-ink-500">
                                ↗
                              </span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="sanctuary-title" className="bg-sand-50 px-5 py-10 sm:px-8 sm:py-14">
        <div className="mx-auto grid max-w-6xl overflow-hidden rounded-2xl bg-forest-900 md:grid-cols-2">
          <div className="relative aspect-[4/3] min-h-0 md:aspect-auto">
            <Image
              src="/IMG_3740.JPG"
              alt={t("sanctuaryPhotoAlt")}
              fill
              sizes="(min-width: 76rem) 36rem, (min-width: 48rem) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="flex flex-col items-center justify-center px-6 py-9 text-center text-white sm:px-10 md:min-h-88 md:py-12">
            <h2 id="sanctuary-title" className="font-serif text-3xl text-balance sm:text-4xl">
              {t("blocks.sanctuary.title")}
            </h2>
            <p className="mt-4 max-w-md text-pretty leading-relaxed text-sand-50">
              {t("blocks.sanctuary.text")}
            </p>
            <Link
              href="/#elephants-title"
              className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-forest-900 transition-colors hover:bg-sand-100 focus-visible:outline-white"
            >
              {t("sanctuaryCta")}
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>
      <OfficialSections
        id="association-resources"
        title="More about Association Moey"
        pages={[
          "/en/the-organization-in-a-nutshell",
          "/en/how-it-began",
          "/en/our-founder",
          "/en/our-work-in-the-media",
          "/en/sponsors",
        ]}
      />
    </>
  );
}
