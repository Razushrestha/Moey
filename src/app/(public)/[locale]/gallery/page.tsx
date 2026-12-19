import Image from "next/image";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { PhotoGrid, type GalleryPhoto } from "@/components/gallery/photo-grid";
import { HeroSlides } from "@/components/home/hero-slides";
import { getOfficialImages } from "@/lib/content/wordpress";

const GALLERY_IMAGES = [
  { src: "/IMG_3740.JPG", alt: "An elephant standing in the river near forest vegetation", caption: "Down by the river" },
  { src: "/night-shelter.jpg", alt: "Begam standing near her shelter site", caption: "Begam at the sanctuary" },
  { src: "/IMG_0140 (1).JPG", alt: "Lucky Kali standing near the sanctuary fence", caption: "Lucky Kali" },
  { src: "/IMG_0593.JPG", alt: "An elephant reaching for fruit prepared by the team", caption: "A moment at mealtime" },
  { src: "/IMG_6617.JPG", alt: "Close view of an elephant’s feet during care time", caption: "Everyday foot care" },
  { src: "/Elephant in a Lush Meadow.png", alt: "An elephant in a lush green meadow", caption: "A quiet moment in the meadow" },
] satisfies GalleryPhoto[];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata.pages.gallery" });
  return pageMetadata(locale, "/gallery", { title: t("title"), description: t("description") });
}

export default function GalleryPage() {
  const tNav = useTranslations("Nav");
  const t = useTranslations("GalleryPage");
  const archivePhotos = getOfficialImages("/en/photos").map((image, index) => ({
    ...image,
    alt: image.alt || (image.caption ? "" : t("archive.photoLabel", { number: index + 1 })),
  }));

  return (
    <>
      <section
        aria-labelledby="gallery-title"
        className="relative isolate grid min-h-[calc(100svh-8.5rem-2px-env(safe-area-inset-bottom))] place-items-center overflow-hidden bg-forest-900 text-center text-white md:min-h-[calc(100svh-4rem-1px)]"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-b from-black/40 via-black/60 to-forest-900/80" />
        <div className="mx-auto w-full max-w-6xl px-5 pt-14 pb-20 sm:px-8 [@media(max-height:34rem)]:pt-3 [@media(max-height:34rem)]:pb-16">
          <p className="text-xs font-semibold tracking-[0.2em] text-sand-50 uppercase sm:text-sm">{t("kicker")}</p>
          <h1 id="gallery-title" className="mt-4 font-serif text-[clamp(2.5rem,6.1vw,4.75rem)] leading-[1.05] text-balance">{tNav("gallery")}</h1>
          <p className="mx-auto mt-5 max-w-xl text-pretty leading-relaxed text-sand-50 sm:text-lg">{t("intro")}</p>
          <a
            href="#gallery-photos"
            className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-forest-900 transition-colors hover:bg-sand-100 focus-visible:outline-white"
          >
            {t("browse")} <span aria-hidden="true">↓</span>
          </a>
        </div>
        <HeroSlides intervalMs={6500} controls={{ pause: t("pausePhotos"), play: t("playPhotos") }} />
      </section>

      <section id="gallery-photos" aria-labelledby="gallery-photos-title" className="scroll-mt-20 bg-sand-50 px-5 py-10 sm:px-8 sm:py-14">
        <div className="mx-auto max-w-6xl">
          <GalleryHeading id="gallery-photos-title" kicker={t("featured.kicker")} title={t("featured.title")} description={t("featured.description")} />
          <PhotoGrid photos={GALLERY_IMAGES} featured />
          {archivePhotos.length > 0 && (
            <p className="mt-5 text-center">
              <a href="#gallery-archive" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-forest-700 underline-offset-4 hover:underline">
                {t("featured.archiveLink")} <span aria-hidden="true">↓</span>
              </a>
            </p>
          )}
        </div>
      </section>

      {archivePhotos.length > 0 && (
        <section id="gallery-archive" aria-labelledby="gallery-archive-title" className="scroll-mt-20 border-t border-sand-200 bg-white px-5 py-10 sm:px-8 sm:py-14">
          <div className="mx-auto max-w-6xl">
            <GalleryHeading id="gallery-archive-title" kicker={t("archive.kicker")} title={t("archive.title")} description={t("archive.description")} />
            <PhotoGrid photos={archivePhotos} />
          </div>
        </section>
      )}

      <aside aria-labelledby="gallery-facebook-title" className="bg-sand-50 px-5 py-8 text-center sm:px-8 sm:py-12">
        <div className="mx-auto flex max-w-6xl flex-col items-center rounded-2xl bg-forest-900 px-6 py-7 text-white sm:px-10 sm:py-9">
          <Image
            src="/facebook-association-moey.jpg"
            alt={t("facebook.photoAlt")}
            width={72}
            height={72}
            className="size-18 rounded-full border border-white/40 object-cover"
          />
          <h2 id="gallery-facebook-title" className="mt-3 font-serif text-2xl text-balance sm:text-3xl">{t("facebook.title")}</h2>
          <p className="mt-2 max-w-md text-pretty leading-relaxed text-sand-50">{t("facebook.description")}</p>
          <a
            href="https://www.facebook.com/asso.moey"
            className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/50 px-5 text-sm font-semibold transition-colors hover:bg-white/10 focus-visible:outline-white"
          >
            {t("facebook.link")} <span aria-hidden="true">↗</span>
          </a>
        </div>
      </aside>
    </>
  );
}

function GalleryHeading({ id, kicker, title, description }: { id: string; kicker: string; title: string; description: string }) {
  return (
    <header className="mx-auto mb-6 max-w-2xl text-center sm:mb-8">
      <p className="text-xs font-semibold tracking-[0.18em] text-forest-700 uppercase">{kicker}</p>
      <h2 id={id} className="mt-2 font-serif text-3xl text-balance text-forest-900 sm:text-4xl">{title}</h2>
      <p className="mx-auto mt-3 max-w-xl text-pretty leading-relaxed text-ink-700">{description}</p>
    </header>
  );
}
