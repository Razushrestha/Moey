import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Section } from "@/components/ui/section";

export default function LocaleNotFound() {
  const t = useTranslations("NotFound");
  return (
    <Section labelledBy="not-found-title">
      <h1 id="not-found-title" className="font-serif text-4xl text-ink-900 sm:text-5xl">
        {t("title")}
      </h1>
      <p className="mt-4 max-w-xl text-lg text-ink-700">{t("body")}</p>
      <p className="mt-8">
        <Link href="/" className="font-semibold text-forest-800 hover:underline">
          {t("home")}
        </Link>
      </p>
    </Section>
  );
}
