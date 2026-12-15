/**
 * Import published posts from a WordPress WXR export.
 *
 *   node scripts/import-wordpress.mjs export.xml
 *   node scripts/import-wordpress.mjs export.xml --apply
 *
 * Without --apply, nothing is written. With --apply, MONGODB_URI is required.
 * Language comes from a /fr/ or /en/ prefix on the item link. Dated posts
 * with no prefix are listed and skipped — their language is not guessed.
 * HTML is stored as plain text. Image files are not downloaded: the script
 * prints their WordPress URLs so they can be uploaded to Cloudinary before
 * WordPress.com is cancelled. Cover images are left empty on purpose.
 */

import { readFileSync } from "node:fs";
import mongoose from "mongoose";

const file = process.argv[2];
const apply = process.argv.includes("--apply");

if (!file || file.startsWith("--")) {
  console.error("Usage: node scripts/import-wordpress.mjs <export.xml> [--apply]");
  process.exit(1);
}

function field(item, tag) {
  const pattern = new RegExp(
    `<${tag}[^>]*>(?:<!\\[CDATA\\[([\\s\\S]*?)\\]\\]>|([^<]*))</${tag}>`,
  );
  const match = item.match(pattern);
  return (match?.[1] ?? match?.[2] ?? "").trim();
}

function plainText(value) {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#8217;/g, "’")
    .replace(/\s+/g, " ")
    .trim();
}

function languageOf(link) {
  try {
    const path = new URL(link).pathname;
    if (path.startsWith("/en/") || path === "/en") return "en";
    if (path.startsWith("/fr/") || path === "/fr") return "fr";
  } catch {
    return null;
  }
  return null;
}

function imageUrls(html) {
  return [...html.matchAll(/<img[^>]+src="([^"]+)"/g)].map((match) => match[1]);
}

const xml = readFileSync(file, "utf8");
const posts = xml
  .split("<item>")
  .slice(1)
  .map((chunk) => chunk.split("</item>")[0])
  .map((item) => ({
    type: field(item, "wp:post_type"),
    status: field(item, "wp:status"),
    slug: field(item, "wp:post_name"),
    title: plainText(field(item, "title")),
    body: plainText(field(item, "content:encoded")),
    date: field(item, "wp:post_date_gmt"),
    link: field(item, "link"),
    images: imageUrls(field(item, "content:encoded")),
  }))
  .filter((item) => item.type === "post" && item.status === "publish" && item.slug);

const ready = [];
const skipped = [];
for (const post of posts) {
  const locale = languageOf(post.link);
  if (!locale) {
    skipped.push(post);
    continue;
  }
  ready.push({ ...post, locale });
}

console.log(`${ready.length} published posts have a /fr or /en link and can be imported.`);
console.log(`${skipped.length} published posts have no locale prefix and were skipped.`);
for (const post of skipped) {
  console.log(`  skip ${post.link || post.slug}`);
}
for (const post of ready) {
  console.log(`  ${post.locale} ${post.slug} — ${post.title.slice(0, 80)}`);
  for (const image of post.images) console.log(`    image ${image}`);
}

if (!apply) {
  console.log("Dry run. Pass --apply to write posts. Images are never downloaded.");
  process.exit(0);
}

if (!process.env.MONGODB_URI) {
  console.error("MONGODB_URI is not set. Nothing was written.");
  process.exit(1);
}

const localized = { fr: { type: String, default: "" }, en: { type: String, default: "" } };
const Post =
  mongoose.models.Post ??
  mongoose.model(
    "Post",
    new mongoose.Schema(
      {
        slug: { type: String, required: true, unique: true },
        title: localized,
        excerpt: localized,
        body: localized,
        cover: { type: String, default: "" },
        publishedAt: Date,
      },
      { timestamps: true },
    ),
  );

await mongoose.connect(process.env.MONGODB_URI);
for (const post of ready) {
  const excerpt = post.body.slice(0, 200);
  await Post.updateOne(
    { slug: post.slug },
    {
      $set: {
        [`title.${post.locale}`]: post.title,
        [`excerpt.${post.locale}`]: excerpt,
        [`body.${post.locale}`]: post.body,
        publishedAt: post.date ? new Date(`${post.date.replace(" ", "T")}Z`) : new Date(),
      },
      $setOnInsert: { slug: post.slug, cover: "" },
    },
    { upsert: true },
  );
}
await mongoose.disconnect();
console.log(`Wrote ${ready.length} posts. Covers were left empty.`);
