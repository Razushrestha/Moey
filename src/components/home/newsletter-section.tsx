import { useTranslations } from "next-intl";
import { Section } from "@/components/ui/section";
import { NewsletterForm } from "./newsletter-form";

/** Newsletter signup section (spec §5; secondary goal). */
export function NewsletterSection() {
  const t = useTranslations("Home.newsletter");

  return (
    <Section labelledBy="newsletter-title" className="bg-brand-50">
      <div className="flex max-w-2xl flex-col gap-4">
        <h2
          id="newsletter-title"
          className="font-serif text-3xl text-ink-900 sm:text-4xl"
        >
          {t("title")}
        </h2>
        <p className="text-lg leading-relaxed text-ink-700">{t("text")}</p>
        <div className="mt-2">
          <NewsletterForm />
        </div>
        <p id="newsletter-note" className="text-sm text-ink-500">
          {t("privacy")}
        </p>
      </div>
    </Section>
  );
}
