import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { isBlankCopy, shownCopy } from "@/lib/content/copy";
import { HomeSection, HomeSectionHeading } from "./home-section";

/**
 * "Fund a day with Lucky and Begam" (spec §2): each moment of the day leads
 * to a way to give.
 * TODO(client): confirm the order and details of the day (spec §2).
 */
const MOMENTS = [
  {
    key: "morning",
    href: { pathname: "/donate" as const, query: { designation: "feed-day" } },
    photo: {
      src: "/morning-meal.jpg",
      alt: "An elephant's trunk reaching into a bowl of watermelon",
    },
  },
  {
    key: "midday",
    href: { pathname: "/donate" as const, query: { designation: "vet-care" } },
    photo: {
      src: "/foot-care.jpg",
      alt: "An elephant's feet standing on grass and dirt",
    },
  },
  {
    key: "afternoon",
    href: { pathname: "/donate" as const, query: { frequency: "monthly" } },
    photo: {
      src: "/IMG_3740.JPG",
      alt: "An elephant standing in a river near forest vegetation",
    },
  },
  {
    key: "night",
    href: { pathname: "/donate" as const, query: { designation: "night-shelter" } },
    photo: {
      src: "/night-shelter.jpg",
      alt: "An elephant standing in a fenced enclosure with leafy branches on the ground",
    },
  },
] as const;

export function DayTimeline() {
  const t = useTranslations("Home.timeline");

  return (
    <HomeSection id="timeline-title" className="bg-sand-50">
      <HomeSectionHeading
        id="timeline-title"
        title={t("title")}
        description={t("intro")}
      />
      <ol className="mt-7 grid gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
        {MOMENTS.map((moment) => (
          <li
            key={moment.key}
            className="flex flex-col items-center border-t border-sand-300 pt-3 text-center"
          >
            <p className="mb-3 text-xs font-semibold tracking-widest text-forest-700 uppercase">
              {t(`moments.${moment.key}.label`)}
            </p>
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl">
              <Image
                src={moment.photo.src}
                alt={moment.photo.alt}
                fill
                sizes="(min-width: 76rem) 18rem, (min-width: 64rem) 25vw, (min-width: 40rem) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            <h3 className="mt-4 font-serif text-xl text-balance text-forest-900">
              {t(`moments.${moment.key}.title`)}
            </h3>
            <p className="mt-2 mb-2 max-w-sm text-pretty leading-relaxed text-ink-700 lg:text-sm">
              {t(`moments.${moment.key}.text`)}
            </p>
            {!isBlankCopy(t(`moments.${moment.key}.cta`)) && (
              <p className="mt-auto">
                <Link
                  href={moment.href}
                  className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-donate-700 underline-offset-4 hover:underline"
                >
                  {shownCopy(t(`moments.${moment.key}.cta`))} <span aria-hidden="true">→</span>
                </Link>
              </p>
            )}
          </li>
        ))}
      </ol>
    </HomeSection>
  );
}
