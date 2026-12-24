import Image from "next/image";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getPost } from "@/lib/data/cached";
import type { PostView } from "@/lib/data/types";
import { OfficialContent } from "@/components/content/official-content";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbList, newsArticle } from "@/lib/seo/json-ld";

/*
 * Render on request so posts published through the admin are available without
 * a rebuild. The data lookup is still cached by getPost.
 */
export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  const resolvedLocale = locale as Locale;
  const description = (post.excerpt[resolvedLocale] || post.body[resolvedLocale]).slice(0, 160);
  return pageMetadata(locale, `/news/${slug}`, {
    title: post.title[resolvedLocale],
    description,
    type: "article",
    publishedTime: post.publishedAt,
    image: post.cover || "/logo.png",
  });
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) {
    notFound();
  }
  return <PostDetail post={post} />;
}

function PostDetail({ post }: { post: PostView }) {
  const t = useTranslations("NewsPage");
  const format = useFormatter();
  const locale = useLocale() as Locale;
  const title = post.title[locale];
  const paragraphs = post.body[locale].trim().split(/\r?\n\s*\r?\n/).filter(Boolean);
  const excerpt = post.excerpt[locale].trim();

  return (
    <>
      <JsonLd
        data={newsArticle(locale, {
          slug: post.slug,
          title,
          excerpt,
          body: post.body[locale],
          cover: post.cover,
          publishedAt: post.publishedAt,
        })}
      />
      <JsonLd
        data={breadcrumbList(locale, [
          { name: "Home", path: "" },
          { name: "News", path: "/news" },
          { name: title, path: `/news/${post.slug}` },
        ])}
      />
    <article aria-labelledby="post-title" className="bg-white px-5 pt-7 pb-10 sm:px-8 sm:pt-10 sm:pb-14">
      <div className="mx-auto max-w-5xl">
        <header className="mx-auto max-w-3xl text-center">
          <Link
            href="/news"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-forest-700 underline-offset-4 hover:underline"
          >
            <span aria-hidden="true">←</span> {t("backLink")}
          </Link>
          {post.publishedAt && (
            <time dateTime={post.publishedAt} className="mt-4 block text-sm font-medium text-ink-500">
              {format.dateTime(new Date(post.publishedAt), { dateStyle: "long", timeZone: "UTC" })}
            </time>
          )}
          <h1 id="post-title" className="mt-3 font-serif text-3xl text-balance wrap-anywhere text-forest-900 sm:text-5xl">
            {title}
          </h1>
          {excerpt && !post.isExcerptOnly && excerpt !== paragraphs[0] && (
            <p className="mx-auto mt-4 max-w-2xl text-pretty leading-relaxed wrap-anywhere text-ink-700 sm:text-lg">
              {excerpt}
            </p>
          )}
        </header>

        {post.cover && (
          <div className="relative mt-7 aspect-[4/3] overflow-hidden rounded-2xl bg-sand-50 sm:aspect-video">
            <Image
              src={post.cover}
              alt=""
              fill
              sizes="(min-width: 68rem) 64rem, 100vw"
              loading="eager"
              fetchPriority="high"
              className="object-cover"
            />
          </div>
        )}

        <div className="mx-auto mt-7 max-w-2xl space-y-4 text-pretty leading-relaxed wrap-anywhere text-ink-700 sm:text-lg">
          {post.isExcerptOnly && <p className="text-sm text-ink-500">Only the public summary is available for this archived story.</p>}
          {post.officialContent ? (
            <OfficialContent blocks={post.officialContent} omitImage={post.cover} />
          ) : paragraphs.map((paragraph, index) => (
            <p key={index} className="whitespace-pre-line">{paragraph}</p>
          ))}
        </div>

        <section
          aria-labelledby="news-support-title"
          className="mx-auto mt-8 max-w-2xl rounded-2xl bg-forest-50 px-5 py-6 text-center sm:px-8"
        >
          <h2 id="news-support-title" className="font-serif text-2xl text-forest-900">{t("donateTitle")}</h2>
          <p className="mt-2 leading-relaxed text-ink-700">{t("donateBody")}</p>
          <Link
            href="/donate"
            className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full bg-donate-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-donate-700"
          >
            {t("donateCta")}
          </Link>
        </section>
      </div>
    </article>
    </>
  );
}
