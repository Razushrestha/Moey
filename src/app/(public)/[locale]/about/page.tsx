import Image from "next/image";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { HeroSlides } from "@/components/home/hero-slides";
import { OfficialSections } from "@/components/content/official-content";

const MILESTONE_YEARS = ["2013", "2014", "2024"] as const;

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
  const story = t("blocks.moey.text").split("\n\n");

  return (
    <>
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
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-sand-50 sm:text-lg">
            {t("intro")}
          </p>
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
        className="scroll-mt-20 bg-white px-5 py-12 sm:px-8 sm:py-16"
      >
        <div className="mx-auto max-w-2xl">
          <h2
            id="moey-story-title"
            className="text-center font-serif text-3xl text-balance text-forest-900 sm:text-4xl"
          >
            {t("blocks.moey.title")}
          </h2>
          <div className="mt-6 space-y-4 text-pretty leading-relaxed text-ink-700 sm:text-lg">
            {story.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
        <div className="mx-auto mt-10 grid max-w-5xl gap-y-8 border-t border-sand-200 pt-8 text-center md:grid-cols-2 md:divide-x md:divide-sand-200">
          {(["experience", "mission"] as const).map((block) => (
            <section key={block} aria-labelledby={`about-${block}`} className="px-2 md:px-8">
              <h2 id={`about-${block}`} className="font-serif text-2xl text-forest-900">
                {t(`blocks.${block}.title`)}
              </h2>
              <p className="mx-auto mt-3 max-w-lg whitespace-pre-line text-pretty leading-relaxed text-ink-700">
                {t(`blocks.${block}.text`)}
              </p>
            </section>
          ))}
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
              href="/elephants"
              className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-forest-900 transition-colors hover:bg-sand-100 focus-visible:outline-white"
            >
              {t("sanctuaryCta")}
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="governance-title" className="bg-white px-5 py-10 text-center sm:px-8 sm:py-14">
        <div className="mx-auto max-w-2xl">
          <h2
            id="governance-title"
            className="font-serif text-2xl text-balance text-forest-900 sm:text-3xl"
          >
            {t("governance.title")}
          </h2>
          <p className="mt-3 text-pretty leading-relaxed text-ink-700">
            {t("governance.text")}
          </p>
          <Link
            href="/contact"
            className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-forest-700 underline underline-offset-4 hover:text-forest-900"
          >
            {t("governance.cta")}
            <span aria-hidden="true">→</span>
          </Link>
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
