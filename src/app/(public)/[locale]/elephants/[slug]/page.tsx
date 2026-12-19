import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { useLocale, useTranslations } from "next-intl";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getElephant, getElephants } from "@/lib/data/cached";
import type { ElephantView } from "@/lib/data/types";
import { Section } from "@/components/ui/section";
import { ElephantPhoto } from "@/components/ui/elephant-photo";
import { VideoFacade } from "@/components/ui/video-facade";

export async function generateStaticParams() {
  const elephants = await getElephants();
  return elephants.map((elephant) => ({ slug: elephant.slug }));
}

/*
 * Blocking route (like news/[slug]): params are read outside <Suspense> on
 * purpose, so unknown slugs return a real 404 status (a streamed <Suspense>
 * boundary would send 200 before notFound() runs). Seeded slugs above stay
 * statically generated; elephants added later via the Phase 6 admin render
 * on demand without a rebuild.
 */
export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const elephant = await getElephant(slug);
  if (!elephant) return {};
  const story = elephant.story[locale as "fr" | "en"];
  return pageMetadata(locale, `/elephants/${slug}`, {
    title: elephant.name,
    description: story.slice(0, 160),
  });
}

export default async function ElephantDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { slug } = await params;
  const elephant = await getElephant(slug);
  if (!elephant) {
    notFound();
  }
  return <ElephantDetail elephant={elephant} />;
}

function ElephantDetail({ elephant }: { elephant: ElephantView }) {
  const t = useTranslations("ElephantDetail");
  const locale = useLocale() as "fr" | "en";

  return (
    <>
      <Section labelledBy="elephant-title">
        <div className="grid gap-10 md:grid-cols-2">
          <ElephantPhoto
            src={elephant.photos[0]}
            alt={elephant.name}
            placeholder={t("photoCaption", { name: elephant.name })}
            className="aspect-[4/3] w-full"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
          <div className="flex flex-col gap-6">
            <div>
              <Link
                href="/elephants"
                className="text-sm font-medium text-ink-500 underline-offset-4 hover:underline"
              >
                <span aria-hidden="true">← </span>
                {t("backLink")}
              </Link>
            </div>
            <h1
              id="elephant-title"
              className="font-serif text-4xl text-ink-900 sm:text-5xl"
            >
              {elephant.name}
            </h1>
            <div className="flex flex-col gap-3">
              <h2 className="text-sm font-semibold uppercase tracking-[0.15em] text-forest-700">
                {t("storyTitle")}
              </h2>
              <p className="whitespace-pre-line leading-relaxed text-ink-700">
                {elephant.story[locale]}
              </p>
            </div>
            <div className="flex flex-col gap-3 rounded-xl bg-forest-50 p-6">
              <h2 className="text-sm font-semibold uppercase tracking-[0.15em] text-forest-700">
                {t("needsTitle")}
              </h2>
              <p className="leading-relaxed text-ink-700">
                {elephant.needs[locale]}
              </p>
            </div>
            <p className="mt-2">
              <Link
                href={{ pathname: "/donate", query: { elephant: elephant.slug } }}
                className="inline-flex h-12 items-center justify-center rounded-full bg-donate-600 px-8 font-semibold text-white transition-colors hover:bg-donate-700"
              >
                {t("sponsorCta", { name: elephant.name })}
              </Link>
            </p>
          </div>
        </div>
      </Section>

      {elephant.videoUrl && (
        <Section className="pt-0" labelledBy="video-title">
          <h2 id="video-title" className="mb-6 font-serif text-2xl text-ink-900">
            {t("videoTitle")}
          </h2>
          <div className="w-full max-w-5xl">
            <VideoFacade
              url={elephant.videoUrl}
              title={t("videoTitle")}
              playLabel={t("playVideo")}
              placeholderLabel={t("videoPlaceholder")}
            />
          </div>
        </Section>
      )}
    </>
  );
}
