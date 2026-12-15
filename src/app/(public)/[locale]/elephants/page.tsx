import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { useLocale, useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getElephants } from "@/lib/data/cached";
import type { ElephantView } from "@/lib/data/types";
import { Section } from "@/components/ui/section";
import { PhotoPlaceholder } from "@/components/ui/photo-placeholder";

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
    <Section labelledBy="elephants-title">
      <div className="max-w-2xl">
        <h1
          id="elephants-title"
          className="font-serif text-4xl text-ink-900 sm:text-5xl"
        >
          {t("title")}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-700">{t("intro")}</p>
      </div>

      <ul className="mt-12 grid gap-12 sm:grid-cols-2">
        {elephants.map((elephant) => (
          <li key={elephant.slug} className="flex flex-col gap-5">
            <Link
              href={`/elephants/${elephant.slug}`}
              className="block transition-opacity hover:opacity-90"
            >
              {/* TODO(client): elephant photos (association's own). */}
              <PhotoPlaceholder
                label={t("photoCaption", { name: elephant.name })}
                className="aspect-[4/5] w-full"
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
  );
}
