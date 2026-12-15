import { useTranslations } from "next-intl";
import { Section } from "@/components/ui/section";

export function PolicyPage({ page }: { page: "privacy" | "cookies" | "legal" }) {
  const t = useTranslations(`LegalPage.${page}`);
  const pending = useTranslations("LegalPage");
  const items = t.raw("items") as string[];

  return (
    <Section labelledBy="policy-title">
      <div className="max-w-2xl">
        <h1 id="policy-title" className="font-serif text-4xl text-ink-900 sm:text-5xl">
          {t("title")}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-700">{t("intro")}</p>
        <p className="mt-6 rounded-xl border border-sand-300 bg-sand-100 p-4 text-ink-800">
          {pending("pending")}
        </p>
        <ul className="mt-8 flex list-disc flex-col gap-3 pl-5 text-ink-800">
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
