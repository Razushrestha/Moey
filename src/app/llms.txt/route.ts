import { cacheLife, cacheTag } from "next/cache";
import { getPosts } from "@/lib/data/cached";
import { pageUrl } from "@/lib/seo/json-ld";

async function llmsBody() {
  "use cache";
  cacheLife("hours");
  cacheTag("posts");
  const posts = await getPosts();
  const news = posts
    .map((post) => `- [${post.title.en}](${pageUrl("en", `/news/${post.slug}`)}): ${post.excerpt.en}`)
    .join("\n");

  return `# Association Moey

> Association Moey is a Swiss non-profit founded in 2013 by Lena Quénard. It helps captive elephants in Asia, mainly in Nepal, through foot care, mahout training, food, shelter, and a hands-off sanctuary in Sauraha.

Association Moey opened its sanctuary in Sauraha, on the edge of Chitwan National Park, in 2024. Lucky Kali and Begam Kali live there without chains. Visits are observational: no riding, no shows.

## Key pages

- [Home](${pageUrl("en", "")})
- [About](${pageUrl("en", "/about")})
- [News](${pageUrl("en", "/news")})
- [Volunteer](${pageUrl("en", "/volunteer")})
- [Education](${pageUrl("en", "/education")}): launching soon
- [Contact](${pageUrl("en", "/contact")})
- [Donate](${pageUrl("en", "/donate")})

## News

${news || "- No published stories yet."}

## Contact

- Email: lena@association-moey.org
- Phone: 980-3514837
- Location: Ratnanagar, Bagmati Province 44200, Nepal
`;
}

export async function GET() {
  return new Response(await llmsBody(), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
