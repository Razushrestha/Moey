import { useTranslations } from "next-intl";
import { Section } from "@/components/ui/section";
import { PageHero } from "@/components/layout/page-hero";

export function PolicyPage({ page }: { page: "privacy" | "cookies" | "legal" }) {
  const t = useTranslations(`LegalPage.${page}`);
  const pending = useTranslations("LegalPage");
  const items = t.raw("items") as string[];

  return (
    <>
      <PageHero titleId="policy-title" title={t("title")} description={t("intro")} />
      <Section>
        <div className="mx-auto max-w-2xl">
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
    </>
  );
}
