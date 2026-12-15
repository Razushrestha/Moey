import { useTranslations } from "next-intl";
import { Section } from "@/components/ui/section";

/**
 * Trust block (spec §5). Word Animal Protection listing and King Baudouin
 * Foundation support are stated as text only.
 * TODO(client): confirm exact wording and permission to show logos — logos
 * are intentionally NOT displayed until permission is granted.
 * TODO(client): "Where your money goes" figures must be client-supplied.
 */
export function TrustBlock() {
  const t = useTranslations("Home.trust");

  return (
    <Section labelledBy="trust-title" className="py-10 sm:py-14">
      <div className="rounded-2xl border border-ink-900/10 bg-sand-100 p-8 sm:p-10">
        <h2 id="trust-title" className="font-serif text-2xl text-ink-900">
          {t("title")}
        </h2>
        <ul className="mt-6 grid gap-6 sm:grid-cols-2">
          <li className="flex flex-col gap-1">
            <p className="font-semibold text-ink-900">{t("wap.title")}</p>
            <p className="text-sm leading-relaxed text-ink-700">{t("wap.text")}</p>
          </li>
          <li className="flex flex-col gap-1">
            <p className="font-semibold text-ink-900">{t("kbf.title")}</p>
            <p className="text-sm leading-relaxed text-ink-700">{t("kbf.text")}</p>
          </li>
        </ul>
        <p className="mt-6 text-sm italic text-ink-500">{t("moneyNote")}</p>
      </div>
    </Section>
  );
}
