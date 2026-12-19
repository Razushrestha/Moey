import snapshot from "./wordpress.json";
import type { PostView } from "@/lib/data/types";

type Inline = { text: string; href?: string };

export type OfficialBlock =
  | { type: "paragraph" | "heading" | "quote"; content: Inline[] }
  | { type: "list"; ordered: boolean; items: Inline[][] }
  | { type: "table"; rows: Inline[][][] }
  | { type: "image"; src: string; alt: string; caption?: string };

export type OfficialPage = {
  path: string;
  title: string;
  cover: string;
  blocks: OfficialBlock[];
};

type ArchiveStory = {
  slug: string;
  title: { en: string; fr: string };
  excerpt: { en: string; fr: string };
  cover: string;
  publishedAt: string;
  isExcerptOnly: boolean;
  sourcePaths: string[];
  en: OfficialBlock[];
  fr: OfficialBlock[];
};

export const officialPages = snapshot.pages as Record<string, OfficialPage>;
const archive = snapshot.archive as ArchiveStory[];

function plain(blocks: OfficialBlock[]): string {
  return blocks.flatMap((block) => {
    if ("content" in block) return [block.content.map((run) => run.text).join("")];
    if (block.type === "list") return block.items.map((row) => row.map((run) => run.text).join(""));
    if (block.type === "table") {
      return block.rows.map((row) => row.map((cell) => cell.map((run) => run.text).join("")).join(" | "));
    }
    return block.caption ? [block.caption] : [];
  }).join("\n\n");
}

export const officialPosts: PostView[] = archive.map((story) => ({
  slug: story.slug,
  title: story.title,
  excerpt: story.excerpt,
  body: { en: plain(story.en), fr: plain(story.fr) },
  cover: story.cover,
  publishedAt: story.publishedAt,
  officialContent: story.en,
  isExcerptOnly: story.isExcerptOnly,
}));

export function getOfficialPage(path: string): OfficialPage | undefined {
  return officialPages[path];
}

export function getOfficialImages(path: string) {
  const images = officialPages[path]?.blocks.filter((block) => block.type === "image") ?? [];
  return [...new Map(images.map((image) => [image.src, image])).values()];
}
