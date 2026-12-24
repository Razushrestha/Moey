import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { HeroSlides } from "@/components/home/hero-slides";
import { PageSeo } from "@/components/seo/page-seo";
import { EDUCATION_FAQS } from "@/lib/seo/faqs";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata.pages.education" });
  return pageMetadata(locale, "/education", { title: t("title"), description: t("description") });
}

export default function EducationPage() {
  const t = useTranslations("EducationPage");

  return (
    <>
      <PageSeo name="Education" path="/education" faq={EDUCATION_FAQS} />
    <section
      aria-labelledby="education-title"
      className="relative isolate grid min-h-[calc(100svh-8.5rem-2px-env(safe-area-inset-bottom))] place-items-center overflow-hidden bg-forest-900 text-center text-white md:min-h-[calc(100svh-4rem-1px)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-b from-black/35 via-black/60 to-forest-900/85"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-[28rem] w-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-sand-50/15 blur-3xl [animation:education-glow_7s_ease-in-out_infinite]"
      />
      <div className="mx-auto w-full max-w-4xl px-5 pt-16 pb-20 sm:px-8 [@media(max-height:34rem)]:pt-3 [@media(max-height:34rem)]:pb-16">
        <p className="text-xs font-semibold tracking-[0.28em] text-sand-50 uppercase sm:text-sm [animation:education-rise_700ms_ease-out_both]">
          {t("kicker")}
        </p>
        <h1
          id="education-title"
          className="mt-5 font-serif text-[clamp(2.4rem,6vw,4.5rem)] leading-[1.05] text-balance [animation:education-rise_800ms_ease-out_80ms_both]"
        >
          {t("title")}
        </h1>
        <div className="mx-auto mt-8 max-w-xl rounded-[2rem] border border-white/15 bg-white/10 px-6 py-8 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.7)] backdrop-blur-md sm:px-10 [animation:education-rise_900ms_ease-out_140ms_both]">
          <p className="font-serif text-[clamp(2rem,5vw,3.4rem)] leading-none text-white">
            {t("launching")}
          </p>
          <div aria-hidden="true" className="mx-auto mt-5 h-px w-16 bg-white/40" />
          <Link
            href="/contact"
            className="mt-7 inline-flex min-h-11 items-center justify-center rounded-full bg-white px-6 text-sm font-semibold text-forest-900 transition-colors hover:bg-sand-100 focus-visible:outline-white"
          >
            {t("contactCta")}
          </Link>
        </div>
      </div>
      <HeroSlides
        intervalMs={6500}
        controls={{ pause: t("pausePhotos"), play: t("playPhotos") }}
        decorative
      />
    </section>
    </>
  );
}
