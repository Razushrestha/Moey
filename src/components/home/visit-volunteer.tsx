import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { shownCopy } from "@/lib/content/copy";

export function VisitVolunteer() {
  const t = useTranslations("Home.visit");
  const panels = [
    { key: "volunteer", href: "/volunteer" },
  ] as const;
  const visible = panels.flatMap((panel) => {
    const title = shownCopy(t(`${panel.key}.title`));
    const text = shownCopy(t(`${panel.key}.text`));
    const cta = shownCopy(t(`${panel.key}.cta`));
    if (!title && !text && !cta) return [];
    return [{ ...panel, title, text, cta }];
  });

  if (!visible.length) return null;

  return (
    <div className="border-b border-white/10">
      <div
        className={
          visible.length === 1
            ? "w-full px-4 py-8 sm:px-8 lg:px-12"
            : "grid w-full gap-4 px-4 py-8 sm:grid-cols-2 sm:px-8 lg:px-12"
        }
      >
        {visible.map((panel, index) => (
          <article
            key={panel.key}
            className="flex flex-col items-start gap-5 rounded-2xl border border-white/10 bg-white/5 px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-7"
          >
            <div className="max-w-2xl">
              {panel.title && (
                <h2
                  id={index === 0 ? "visit-card-title" : undefined}
                  className="font-serif text-2xl text-white"
                >
                  {panel.title}
                </h2>
              )}
              {panel.text && (
                <p className="mt-2 text-pretty leading-relaxed text-sand-200">
                  {panel.text}
                </p>
              )}
            </div>
            {panel.cta && (
              <Link
                href={panel.href}
                className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-forest-900 transition-colors hover:bg-sand-100 focus-visible:outline-white"
              >
                {panel.cta} <span aria-hidden="true">→</span>
              </Link>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
