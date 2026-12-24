import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ElephantPhoto } from "@/components/ui/elephant-photo";
import { isBlankCopy, shownCopy } from "@/lib/content/copy";
import { HomeSection, HomeSectionHeading } from "./home-section";

/**
 * Lucky Kali and Begam Kali (spec §1). Facts only from the spec;
 * Lucky's age is TODO(client) — public sources disagree.
 */
const ELEPHANTS = [
  { key: "lucky", slug: "lucky-kali", photo: "/lucky-kali.jpg" },
  { key: "begam", slug: "begam-kali", photo: "/begam-kali.jpg" },
] as const;

export function ElephantProfiles() {
  const t = useTranslations("Home.elephants");
  const readStory = shownCopy(t("readStory"));
  const sponsor = shownCopy(t("sponsor"));

  return (
    <HomeSection id="elephants-title">
      <HomeSectionHeading
        id="elephants-title"
        title={t("title")}
        description={t("adopt")}
      />
      <ul className="mt-7 grid gap-5 sm:grid-cols-2 sm:gap-6">
        {ELEPHANTS.map((elephant) => (
          <li
            key={elephant.key}
            className="flex flex-col overflow-hidden rounded-2xl bg-sand-50"
          >
            <ElephantPhoto
              src={elephant.photo}
              alt={t(`${elephant.key}.name`)}
              placeholder={t(`${elephant.key}.photoCaption`)}
              className="aspect-[4/3] w-full"
              sizes="(min-width: 76rem) 36rem, (min-width: 40rem) 50vw, 100vw"
            />
            <div className="flex flex-1 flex-col items-center gap-3 px-5 py-5 text-center sm:px-7">
              <h3 className="font-serif text-2xl text-forest-900">
                {t(`${elephant.key}.name`)}
              </h3>
              {!isBlankCopy(t(`${elephant.key}.facts`)) && (
                <p className="max-w-sm text-pretty leading-relaxed text-ink-700">
                  {t(`${elephant.key}.facts`)}
                </p>
              )}
              {(readStory || sponsor) && (
                <p className="mt-auto flex flex-wrap justify-center gap-x-5">
                  {readStory && (
                    <Link
                      href="/#elephants-title"
                      className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-forest-700 underline-offset-4 hover:underline"
                    >
                      {readStory} <span aria-hidden="true">→</span>
                    </Link>
                  )}
                  {sponsor && (
                    <Link
                      href={{ pathname: "/donate", query: { elephant: elephant.slug } }}
                      className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-donate-700 underline-offset-4 hover:underline"
                    >
                      {sponsor} <span aria-hidden="true">→</span>
                    </Link>
                  )}
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </HomeSection>
  );
}
