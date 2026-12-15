import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { useLocale, useTranslations } from "next-intl";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getPost } from "@/lib/data/cached";
import type { PostView } from "@/lib/data/types";
import { Section } from "@/components/ui/section";
import { PhotoPlaceholder } from "@/components/ui/photo-placeholder";

/*
 * No generateStaticParams here: with Cache Components it must return at
 * least one result, and seedPosts is intentionally empty (news articles
 * must be real, never invented). The route is blocking instead: each
 * article is rendered at request time (data still cached via cached.ts),
 * so posts published via the Phase 6 admin work without a rebuild.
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
  const resolvedLocale = locale as "fr" | "en";
  return pageMetadata(locale, `/news/${slug}`, {
    title: post.title[resolvedLocale],
    description: post.excerpt[resolvedLocale].slice(0, 160),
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
  const locale = useLocale() as "fr" | "en";

  return (
    <Section labelledBy="post-title">
      <article className="mx-auto max-w-3xl">
        <div>
          <Link
            href="/news"
            className="text-sm font-medium text-ink-500 underline-offset-4 hover:underline"
          >
            <span aria-hidden="true">← </span>
            {t("backLink")}
          </Link>
        </div>
        {post.publishedAt && (
          <p className="mt-6 text-sm text-ink-500">
            {new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(
              new Date(post.publishedAt),
            )}
          </p>
        )}
        <h1
          id="post-title"
          className="mt-2 font-serif text-4xl text-ink-900 sm:text-5xl"
        >
          {post.title[locale]}
        </h1>
        {/* TODO(client): article cover photo (association's own). */}
        <PhotoPlaceholder
          label={t("coverCaption")}
          className="mt-8 aspect-[21/9] w-full"
        />
        <p className="mt-8 whitespace-pre-line text-lg leading-relaxed text-ink-700">
          {post.body[locale]}
        </p>
        <div className="mt-12 rounded-2xl bg-sand-100 p-6 sm:p-8">
          <p className="font-serif text-xl text-ink-900">{t("donateTitle")}</p>
          <p className="mt-2 leading-relaxed text-ink-700">{t("donateBody")}</p>
          <p className="mt-4">
            <Link
              href="/donate"
              className="inline-flex h-12 items-center justify-center rounded-full bg-donate-600 px-8 font-semibold text-white transition-colors hover:bg-donate-700"
            >
              {t("donateCta")}
            </Link>
          </p>
        </div>
      </article>
    </Section>
  );
}
