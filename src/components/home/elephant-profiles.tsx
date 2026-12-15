import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Section } from "@/components/ui/section";
import { PhotoPlaceholder } from "@/components/ui/photo-placeholder";

/**
 * Lucky Kali and Begam Kali (spec §1). Facts only from the spec;
 * Lucky's age is TODO(client) — public sources disagree.
 */
const ELEPHANTS = [
  { key: "lucky", slug: "lucky-kali" },
  { key: "begam", slug: "begam-kali" },
] as const;

export function ElephantProfiles() {
  const t = useTranslations("Home.elephants");

  return (
    <Section labelledBy="elephants-title">
      <h2
        id="elephants-title"
        className="font-serif text-3xl text-ink-900 sm:text-4xl"
      >
        {t("title")}
      </h2>

      <ul className="mt-10 grid gap-10 sm:grid-cols-2">
        {ELEPHANTS.map((elephant) => (
          <li key={elephant.key} className="flex flex-col gap-5">
            {/* TODO(client): portrait photo of each elephant. */}
            <PhotoPlaceholder
              label={t(`${elephant.key}.photoCaption`)}
              className="aspect-[4/5] w-full"
            />
            <div className="flex flex-col gap-3">
              <h3 className="font-serif text-2xl text-ink-900">
                {t(`${elephant.key}.name`)}
              </h3>
              <p className="leading-relaxed text-ink-700">
                {t(`${elephant.key}.facts`)}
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
