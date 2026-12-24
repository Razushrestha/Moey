import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { PostView } from "@/lib/data/types";
import { isBlankCopy, shownCopy } from "@/lib/content/copy";
import { HomeSection, HomeSectionHeading } from "./home-section";

/** The three latest published stories from the archive and CMS. */
export function LatestNews({ posts }: { posts: PostView[] }) {
  const t = useTranslations("Home.news");
  const locale = useLocale() as "fr" | "en";

  return (
    <HomeSection id="news-title" className="bg-sand-50">
      <HomeSectionHeading
        id="news-title"
        title={t("title")}
        description={posts.length ? t("intro") : t("empty")}
      />
      {posts.length > 0 && (
        <ul className="mt-7 grid gap-4 md:grid-cols-3">
          {posts.slice(0, 3).map((post) => (
            <li key={post.slug}>
              <Link
                href={`/news/${post.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-xl border border-sand-200 bg-white text-center"
              >
                {post.cover && (
                  <div className="relative aspect-[3/2] w-full overflow-hidden">
                    <Image
                      src={post.cover}
                      alt=""
                      fill
                      sizes="(min-width: 76rem) 24rem, (min-width: 48rem) 33vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="px-5 py-5">
                  <h3 className="font-serif text-xl text-balance text-forest-900 underline-offset-4 group-hover:underline">
                    {post.title[locale]}
                  </h3>
                  <p className="mt-2 text-sm text-pretty leading-relaxed text-ink-700">
                    {post.excerpt[locale]}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {!isBlankCopy(t("allNews")) && (
        <p className="mt-4 text-center">
          <Link
            href="/news"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-forest-700 underline-offset-4 hover:underline"
          >
            {shownCopy(t("allNews"))} <span aria-hidden="true">→</span>
          </Link>
        </p>
      )}
    </HomeSection>
  );
}
