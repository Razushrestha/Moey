import type { ReactNode } from "react";

/** Consistent section rhythm and container width across the site. */
export function Section({
  children,
  className,
  labelledBy,
}: {
  children: ReactNode;
  className?: string;
  /** id of the heading element that labels this section (a11y). */
  labelledBy?: string;
}) {
  return (
    <section aria-labelledby={labelledBy} className={`py-14 sm:py-20 ${className ?? ""}`}>
      <div className="w-full px-4 sm:px-8 lg:px-12">{children}</div>
    </section>
  );
}
