import Image from "next/image";
import { useTranslations } from "next-intl";
import wapLogo from "../../../public/world-animal-protection.png";
import kbfLogo from "../../../public/king-baudouin-foundation.png";
import { HomeSection, HomeSectionHeading } from "./home-section";

/** Recognition and reporting from the official Association Moey site. */
export function TrustBlock() {
  const t = useTranslations("Home.trust");
  const supporters = [
    {
      key: "wap",
      logo: wapLogo,
      alt: "World Animal Protection",
      className: "h-24 w-24",
    },
    {
      key: "kbf",
      logo: kbfLogo,
      alt: "King Baudouin Foundation",
      className: "h-16 w-auto max-w-[14rem]",
    },
  ] as const;

  return (
    <HomeSection id="trust-title">
      <HomeSectionHeading id="trust-title" title={t("title")} />
      <ul className="mx-auto mt-6 grid max-w-4xl divide-y divide-sand-200 border-y border-sand-200 text-center sm:grid-cols-2 sm:divide-x sm:divide-y-0">
        {supporters.map((supporter) => (
          <li key={supporter.key} className="flex flex-col items-center px-3 py-6 sm:px-7">
            <div className="flex h-24 items-center justify-center">
              <Image
                src={supporter.logo}
                alt={supporter.alt}
                className={`object-contain ${supporter.className}`}
              />
            </div>
            <h3 className="mt-4 font-serif text-xl text-forest-900">{t(`${supporter.key}.title`)}</h3>
          </li>
        ))}
      </ul>
    </HomeSection>
  );
}
