import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Section } from "@/components/ui/section";
import { PhotoPlaceholder } from "@/components/ui/photo-placeholder";

/** Visit and volunteer teasers (spec §5). Two contrasting panels, text first. */
export function VisitVolunteer() {
  const t = useTranslations("Home.visit");

  const panels = [
    {
      key: "visit",
      href: "/visit",
      article:
        "bg-forest-800 text-sand-50",
      body: "text-sand-200",
      link: "bg-white text-forest-900 hover:bg-sand-100",
    },
    {
      key: "volunteer",
      href: "/volunteer",
      article: "border border-ink-900/10 bg-white text-ink-900",
      body: "text-ink-700",
      link: "bg-forest-800 text-white hover:bg-forest-900",
    },
  ] as const;

  return (
    <Section labelledBy="visit-title">
      <h2 id="visit-title" className="font-serif text-3xl text-ink-900 sm:text-4xl">
        {t("title")}
      </h2>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {panels.map((panel) => (
          <article
            key={panel.key}
            className={`flex flex-col overflow-hidden rounded-3xl md:flex-row ${panel.article}`}
          >
            <div className="flex flex-1 flex-col gap-4 p-8">
              <h3 className="font-serif text-3xl">{t(`${panel.key}.title`)}</h3>
              <p className={`max-w-sm leading-relaxed ${panel.body}`}>
                {t(`${panel.key}.text`)}
              </p>
              <p className="mt-auto pt-2">
                <Link
                  href={panel.href}
                  className={`inline-flex h-11 items-center rounded-full px-5 font-semibold transition-colors ${panel.link}`}
                >
                  {t(`${panel.key}.cta`)}
                </Link>
              </p>
            </div>
            {/* TODO(client): sanctuary photos for visit / volunteer panels. */}
            <PhotoPlaceholder
              label={t(`${panel.key}.photoCaption`)}
              className="h-36 w-full md:h-auto md:w-44"
            />
          </article>
        ))}
      </div>
    </Section>
  );
}
