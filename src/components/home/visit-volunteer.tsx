import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Section } from "@/components/ui/section";
import { PhotoPlaceholder } from "@/components/ui/photo-placeholder";

/** Visit and volunteer teasers (spec §5; enquiry pages arrive in Phase 3). */
export function VisitVolunteer() {
  const t = useTranslations("Home.visit");

  const panels = [
    { key: "visit", href: "/visit" },
    { key: "volunteer", href: "/volunteer" },
  ] as const;

  return (
    <Section labelledBy="visit-title">
      <h2 id="visit-title" className="sr-only">
        {t("title")}
      </h2>
      <div className="grid gap-10 md:grid-cols-2">
        {panels.map((panel) => (
          <article key={panel.key} className="flex flex-col gap-5">
            {/* TODO(client): sanctuary photos for visit / volunteer panels. */}
            <PhotoPlaceholder
              label={t(`${panel.key}.photoCaption`)}
              className="aspect-[3/2] w-full"
            />
            <h3 className="font-serif text-2xl text-ink-900">
              {t(`${panel.key}.title`)}
            </h3>
            <p className="leading-relaxed text-ink-700">
              {t(`${panel.key}.text`)}
            </p>
            <p className="mt-auto">
              <Link
                href={panel.href}
                className="font-semibold text-forest-700 underline-offset-4 hover:underline"
              >
                {t(`${panel.key}.cta`)}
                <span aria-hidden="true"> →</span>
              </Link>
            </p>
          </article>
        ))}
      </div>
    </Section>
  );
}
