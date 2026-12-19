import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { useLocale, useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getElephants } from "@/lib/data/cached";
import type { ElephantView } from "@/lib/data/types";
import { Section } from "@/components/ui/section";
import { ElephantPhoto } from "@/components/ui/elephant-photo";
import { PageHero } from "@/components/layout/page-hero";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata.pages.elephants" });
  return pageMetadata(locale, "/elephants", { title: t("title"), description: t("description") });
}

export default async function ElephantsPage() {
  const elephants = await getElephants();
  return <ElephantsView elephants={elephants} />;
}

function ElephantsView({ elephants }: { elephants: ElephantView[] }) {
  const t = useTranslations("ElephantsPage");
  const locale = useLocale() as "fr" | "en";

  return (
    <>
      <PageHero
        titleId="elephants-title"
        title={t("title")}
        description={t("intro")}
      />
      <Section>
        <div className="mx-auto max-w-5xl text-center">
          <h2 className="font-serif text-2xl text-ink-900">{t("adoptTitle")}</h2>
          <p className="mt-4 text-lg leading-relaxed text-ink-700">{t("support")}</p>
          <p className="mt-6 flex flex-wrap justify-center gap-4">
            <Link
              href="/donate"
              className="inline-flex h-12 items-center rounded-full bg-donate-600 px-8 font-semibold text-white transition-colors hover:bg-donate-700"
            >
              {t("sponsorCta")}
            </Link>
            <Link
              href={{ pathname: "/donate", query: { frequency: "once" } }}
              className="inline-flex h-12 items-center rounded-full border border-ink-900/15 bg-white px-8 font-semibold text-ink-900 transition-colors hover:border-ink-900/30"
            >
              {t("donateCta")}
            </Link>
          </p>
        </div>

        <ul className="mt-12 grid gap-12 sm:grid-cols-2">
          {elephants.map((elephant) => (
            <li key={elephant.slug} className="flex flex-col gap-5">
              <Link
                href={`/elephants/${elephant.slug}`}
                className="block transition-opacity hover:opacity-90"
              >
                <ElephantPhoto
                  src={elephant.photos[0]}
                  alt={elephant.name}
                  placeholder={t("photoCaption", { name: elephant.name })}
                  className="aspect-[4/3] w-full"
                />
              </Link>
              <div className="flex flex-col gap-3">
                <h2 className="font-serif text-2xl text-ink-900">{elephant.name}</h2>
                <p className="leading-relaxed text-ink-700">
                  {elephant.story[locale]}
                </p>
                <p className="flex flex-wrap gap-4">
                  <Link
                    href={`/elephants/${elephant.slug}`}
                    className="font-semibold text-forest-700 underline-offset-4 hover:underline"
                  >
                    {t("readStory")}
                    <span aria-hidden="true"> →</span>
                  </Link>
                  <Link
                    href={{ pathname: "/donate", query: { elephant: elephant.slug } }}
                    className="font-semibold text-donate-700 underline-offset-4 hover:underline"
                  >
                    {t("sponsor")}
                    <span aria-hidden="true"> →</span>
                  </Link>
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
