import Image from "next/image";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getPosts } from "@/lib/data/cached";
import type { PostView } from "@/lib/data/types";
import { HeroSlides } from "@/components/home/hero-slides";
import type { Locale } from "@/i18n/routing";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbList, newsCollection } from "@/lib/seo/json-ld";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata.pages.news" });
  return pageMetadata(locale, "/news", {
    title: t("title"),
    description: t("description"),
  });
}

export default async function NewsPage() {
  const posts = await getPosts();
  return <NewsView posts={posts} />;
}

function NewsView({ posts }: { posts: PostView[] }) {
  const t = useTranslations("NewsPage");
  const locale = useLocale() as Locale;
  const [featured, ...stories] = posts;

  return (
    <>
      <JsonLd
        data={newsCollection(
          locale,
          posts.map((post) => ({ slug: post.slug, title: post.title[locale] })),
        )}
      />
      <JsonLd
        data={breadcrumbList(locale, [
          { name: "Home", path: "" },
          { name: "News", path: "/news" },
        ])}
      />
      <section
        aria-labelledby="news-title"
        className="relative isolate grid min-h-[calc(100svh-8.5rem-2px-env(safe-area-inset-bottom))] place-items-center overflow-hidden bg-forest-900 text-center text-white md:min-h-[calc(100svh-4rem-1px)]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-b from-black/40 via-black/60 to-forest-900/80"
        />
        <div className="mx-auto w-full max-w-6xl px-5 pt-14 pb-20 sm:px-8 [@media(max-height:34rem)]:pt-3 [@media(max-height:34rem)]:pb-16">
          <p className="text-xs font-semibold tracking-[0.2em] text-sand-50 uppercase sm:text-sm">
            {t("kicker")}
          </p>
          <h1
            id="news-title"
            className="mt-4 font-serif text-[clamp(2.5rem,6.1vw,4.75rem)] leading-[1.05] text-balance"
          >
            {t("title")}
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-pretty leading-relaxed text-sand-50 sm:text-lg">
            {t("intro")}
          </p>
          <a
            href="#stories"
            className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-forest-900 transition-colors hover:bg-sand-100 focus-visible:outline-white"
          >
            {t("browseStories")} <span aria-hidden="true">↓</span>
          </a>
        </div>
        <HeroSlides
          intervalMs={6500}
          controls={{ pause: t("pausePhotos"), play: t("playPhotos") }}
        />
      </section>

      <section
        id="stories"
        aria-labelledby="stories-title"
        className="scroll-mt-24 bg-sand-50 px-5 py-10 sm:px-8 sm:py-14"
      >
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <h2 id="stories-title" className="font-serif text-3xl text-forest-900 sm:text-4xl">
              {t("storiesTitle")}
            </h2>
            {!featured && (
              <>
                <p className="mt-3 text-pretty leading-relaxed text-ink-700">{t("empty")}</p>
                <Link
                  href="/gallery"
                  className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-forest-700 underline underline-offset-4"
                >
                  {t("galleryCta")} <span aria-hidden="true">→</span>
                </Link>
              </>
            )}
          </div>

          {featured && (
            <div className="mt-7">
              <StoryCard post={featured} featured />
              {stories.length > 0 && (
                <ul className={`mt-5 grid gap-5 sm:grid-cols-2 ${stories.length >= 3 ? "lg:grid-cols-3" : ""}`}>
                  {stories.map((post) => (
                    <li key={post.slug}>
                      <StoryCard post={post} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

function StoryCard({ post, featured = false }: { post: PostView; featured?: boolean }) {
  const t = useTranslations("NewsPage");
  const format = useFormatter();
  const locale = useLocale() as Locale;
  const titleId = `story-title-${post.slug}`;
  const showSplit = featured && Boolean(post.cover);

  return (
    <article className="h-full">
      <Link
        href={`/news/${post.slug}`}
        aria-labelledby={titleId}
        className={`group h-full overflow-hidden rounded-2xl border border-sand-200 bg-white ${
          showSplit ? "grid md:grid-cols-[1.1fr_0.9fr]" : "flex flex-col"
        }`}
      >
        {post.cover && (
          <div className={`relative aspect-[3/2] overflow-hidden ${showSplit ? "md:aspect-auto" : ""}`}>
            <Image
              src={post.cover}
              alt=""
              fill
              sizes={
                featured
                  ? "(min-width: 76rem) 40rem, (min-width: 48rem) 56vw, 100vw"
                  : "(min-width: 40rem) 50vw, 100vw"
              }
              className="object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.025]"
            />
          </div>
        )}
        <div
          className={`flex flex-1 flex-col items-center text-center ${
            featured ? "justify-center px-6 py-8 sm:px-10" : "p-5 sm:px-7"
          } ${showSplit ? "md:min-h-80" : ""}`}
        >
          <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs font-semibold text-forest-700">
            {featured && <span className="tracking-widest uppercase">{t("featured")}</span>}
            {post.publishedAt && (
              <time dateTime={post.publishedAt}>
                {format.dateTime(new Date(post.publishedAt), { dateStyle: "long", timeZone: "UTC" })}
              </time>
            )}
          </div>
          <h3
            id={titleId}
            className={`font-serif text-balance wrap-anywhere text-forest-900 ${featured ? "mt-3 text-2xl sm:text-3xl" : "mt-1 text-xl"}`}
          >
            {post.title[locale]}
          </h3>
          <p className="mt-3 mb-4 max-w-md text-pretty leading-relaxed wrap-anywhere text-ink-700">
            {post.excerpt[locale]}
          </p>
          <span
            aria-hidden="true"
            className={`inline-flex items-center gap-2 text-sm font-semibold text-forest-700 underline-offset-4 group-hover:underline group-focus-visible:underline ${featured ? "" : "mt-auto"}`}
          >
            {t("readStory")} <span>→</span>
          </span>
        </div>
      </Link>
    </article>
  );
}
