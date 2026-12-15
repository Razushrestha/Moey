import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { useLocale, useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getPosts } from "@/lib/data/cached";
import type { PostView } from "@/lib/data/types";
import { Section } from "@/components/ui/section";
import { PhotoPlaceholder } from "@/components/ui/photo-placeholder";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata.pages.news" });
  return pageMetadata(locale, "/news", { title: t("title"), description: t("description") });
}

export default async function NewsPage() {
  const posts = await getPosts();
  return <NewsView posts={posts} />;
}

function NewsView({ posts }: { posts: PostView[] }) {
  const t = useTranslations("NewsPage");
  const locale = useLocale() as "fr" | "en";

  return (
    <Section labelledBy="news-title">
      <div className="max-w-2xl">
        <h1 id="news-title" className="font-serif text-4xl text-ink-900 sm:text-5xl">
          {t("title")}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-700">{t("intro")}</p>
      </div>

      {posts.length === 0 ? (
        /* Honest empty state — no articles may be invented (spec §13). */
        <p className="mt-12 max-w-xl leading-relaxed text-ink-700">{t("empty")}</p>
      ) : (
        <ul className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <li key={post.slug} className="flex flex-col gap-4">
              <Link
                href={`/news/${post.slug}`}
                className="block transition-opacity hover:opacity-90"
              >
                {/* TODO(client): article cover photos (association's own). */}
                <PhotoPlaceholder
                  label={t("coverCaption")}
                  className="aspect-[3/2] w-full"
                />
              </Link>
              <div className="flex flex-col gap-2">
                {post.publishedAt && (
                  <p className="text-sm text-ink-500">
                    {new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(
                      new Date(post.publishedAt),
                    )}
                  </p>
                )}
                <h2 className="font-serif text-xl text-ink-900">
                  <Link
                    href={`/news/${post.slug}`}
                    className="underline-offset-4 hover:underline"
                  >
                    {post.title[locale]}
                  </Link>
                </h2>
                <p className="leading-relaxed text-ink-700">
                  {post.excerpt[locale]}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
