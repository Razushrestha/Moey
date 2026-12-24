import type { ReactNode } from "react";
import { isBlankCopy } from "@/lib/content/copy";

export function HomeSection({
  id,
  className = "bg-white",
  children,
}: {
  id: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className={`px-5 py-10 sm:px-8 sm:py-14 ${className}`}>
      <div className="mx-auto max-w-6xl">{children}</div>
    </section>
  );
}

export function HomeSectionHeading({
  id,
  title,
  description,
}: {
  id: string;
  title: string;
  description?: string;
}) {
  const showTitle = !isBlankCopy(title);
  const showDescription = !isBlankCopy(description);

  return (
    <div className="mx-auto max-w-2xl text-center">
      <h2
        id={id}
        className={showTitle ? "font-serif text-3xl text-balance text-forest-900 sm:text-4xl" : "sr-only"}
      >
        {showTitle ? title : "Section"}
      </h2>
      {showDescription && (
        <p className="mt-3 text-pretty leading-relaxed text-ink-700 sm:text-lg">
          {description}
        </p>
      )}
    </div>
  );
}
