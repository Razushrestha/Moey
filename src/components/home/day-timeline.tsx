import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Section } from "@/components/ui/section";
import { PhotoPlaceholder } from "@/components/ui/photo-placeholder";

/**
 * "Fund a day with Lucky and Begam" (spec §2): each moment of the day leads
 * to a way to give.
 * TODO(client): confirm the order and details of the day (spec §2).
 */
const MOMENTS = [
  {
    key: "morning",
    href: { pathname: "/donate" as const, query: { designation: "feed-day" } },
  },
  {
    key: "midday",
    href: { pathname: "/donate" as const, query: { designation: "vet-care" } },
  },
  {
    key: "afternoon",
    href: { pathname: "/donate" as const, query: { frequency: "monthly" } },
  },
  {
    key: "night",
    href: { pathname: "/donate" as const, query: { designation: "night-shelter" } },
  },
] as const;

export function DayTimeline() {
  const t = useTranslations("Home.timeline");

  return (
    <Section labelledBy="timeline-title" className="bg-white">
      <div className="flex max-w-2xl flex-col gap-4">
        <h2
          id="timeline-title"
          className="font-serif text-3xl text-ink-900 sm:text-4xl"
        >
          {t("title")}
        </h2>
        <p className="text-lg leading-relaxed text-ink-700">{t("intro")}</p>
      </div>

      <ol className="mt-12 flex flex-col gap-14">
        {MOMENTS.map((moment, index) => (
          <li
            key={moment.key}
            className="relative grid gap-6 border-l-2 border-forest-200 pl-6 sm:pl-10 md:grid-cols-2 md:items-center md:gap-10"
          >
            {/* Timeline dot */}
            <span
              aria-hidden="true"
              className="absolute -left-[7px] top-1 h-3 w-3 rounded-full bg-forest-600"
            />
            <div className={`flex flex-col gap-4 ${index % 2 === 1 ? "md:order-2" : ""}`}>
              <p className="text-sm font-semibold uppercase tracking-[0.15em] text-forest-700">
                {t(`moments.${moment.key}.label`)}
              </p>
              <h3 className="font-serif text-2xl text-ink-900">
                {t(`moments.${moment.key}.title`)}
              </h3>
              <p className="leading-relaxed text-ink-700">
                {t(`moments.${moment.key}.text`)}
              </p>
              <p>
                <Link
                  href={moment.href}
                  className="font-semibold text-donate-700 underline-offset-4 hover:underline"
                >
                  {t(`moments.${moment.key}.cta`)}
                  <span aria-hidden="true"> →</span>
                </Link>
              </p>
            </div>
            {/* TODO(client): one association photo per moment of the day. */}
            <PhotoPlaceholder
              label={t(`moments.${moment.key}.photoCaption`)}
              className={`aspect-[3/2] w-full ${index % 2 === 1 ? "md:order-1" : ""}`}
            />
          </li>
        ))}
      </ol>
    </Section>
  );
}
