import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PolicyPage } from "@/components/content/policy-page";
import { pageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "LegalPage.cookies" });
  return pageMetadata(locale, "/cookies", { title: t("title"), description: t("intro") });
}

export default function CookiesPage() {
  return <PolicyPage page="cookies" />;
}
