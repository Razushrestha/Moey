import { getLocale } from "next-intl/server";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbList, faqPage } from "@/lib/seo/json-ld";

export async function PageSeo({
  name,
  path,
  faq,
}: {
  name: string;
  path: string;
  faq?: readonly { question: string; answer: string }[];
}) {
  const locale = await getLocale();
  return (
    <>
      <JsonLd
        data={breadcrumbList(locale, [
          { name: "Home", path: "" },
          { name, path },
        ])}
      />
      {faq?.length ? <JsonLd data={faqPage([...faq])} /> : null}
    </>
  );
}
