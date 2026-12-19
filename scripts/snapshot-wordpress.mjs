/**
 * Import the public Association Moey WordPress site as local, structured content.
 * Run from the repository root: node scripts/snapshot-wordpress.mjs
 * No database writes; downloaded media are stored under public/wordpress.
 */
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseFragment } from "parse5";
import sharp from "sharp";

const origin = "https://association-moey.org";
const api = "https://public-api.wordpress.com/rest/v1.1/sites/association-moey.org/posts/";
const media = new Map();
const output = "src/lib/content";
const translations = JSON.parse(await readFile(`${output}/wordpress-translations.json`, "utf8"));
const ignored = new Set(["script", "style", "noscript", "form", "input", "button", "svg", "object", "nav", "header", "footer"]);
const isOfficial = (host) => host === "association-moey.org" ||
  host === "www.association-moey.org" ||
  host === "associationmoey.wordpress.com" ||
  host === "associationmoey.files.wordpress.com";

function urlOf(value) {
  try {
    const url = new URL(value, origin);
    if (url.protocol === "http:") url.protocol = "https:";
    return url.protocol === "https:" || url.protocol === "mailto:" || url.protocol === "tel:" ? url : null;
  } catch {
    return null;
  }
}

function attr(node, name) {
  return node.attrs?.find((item) => item.name === name)?.value;
}

function text(node) {
  if (node.nodeName === "#text") return node.value;
  if (ignored.has(node.tagName)) return "";
  if (node.tagName === "br") return "\n";
  return (node.childNodes ?? []).map(text).join("");
}

const clean = (value) => value.replace(/[ \t\f\u00a0]+/g, " ").replace(/ *\n */g, "\n").trim();

function plain(html) {
  return clean(text(parseFragment(html || "")));
}

function localAsset(value, type) {
  const url = urlOf(value);
  if (!url || !isOfficial(url.hostname) || !/\.(?:png|jpe?g|gif|webp|pdf)$/i.test(url.pathname)) {
    return null;
  }
  url.search = "";
  url.hash = "";
  const key = `${type}:${url.href}`;
  if (!media.has(key)) {
    const slug = path.posix.basename(url.pathname).toLowerCase().replace(/\.[^.]+$/, "")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
    const hash = createHash("sha256").update(url.href).digest("hex").slice(0, 10);
    const src = `/wordpress/${slug || type}-${hash}.${type === "pdf" ? "pdf" : "webp"}`;
    media.set(key, { src, url: url.href, type });
  }
  return media.get(key).src;
}

function href(value) {
  if (!value || value.startsWith("#")) return undefined;
  const url = urlOf(value);
  if (!url || url.username || url.password) return undefined;
  if (/\.pdf$/i.test(url.pathname)) return localAsset(url.href, "pdf") ?? url.href;
  if (url.hostname === "association-moey.org" || url.hostname === "www.association-moey.org") {
    return (url.pathname.replace(/\/$/, "") || "/") + url.search + url.hash;
  }
  return url.href;
}

function runs(node, link) {
  if (node.nodeName === "#text") return [{ text: node.value, ...(link ? { href: link } : {}) }];
  if (ignored.has(node.tagName) || node.tagName === "img") return [];
  if (node.tagName === "br") return [{ text: "\n" }];
  const target = node.tagName === "a" ? href(attr(node, "href")) : link;
  return (node.childNodes ?? []).flatMap((child) => runs(child, target));
}

function inline(node) {
  const result = [];
  for (const run of runs(node)) {
    const normalized = run.text.replace(/[ \t\f\u00a0]+/g, " ");
    const last = result.at(-1);
    if (last && last.href === run.href) last.text += normalized;
    else result.push({ ...run, text: normalized });
  }
  if (result.length) {
    result[0].text = result[0].text.trimStart();
    result.at(-1).text = result.at(-1).text.trimEnd();
  }
  return result.filter((run) => run.text);
}

function descendants(node, tag) {
  return (node.childNodes ?? []).flatMap((child) =>
    child.tagName === tag ? [child] : descendants(child, tag));
}

function blocks(html) {
  const result = [];

  function add(textBlock, node) {
    const content = inline(node);
    if (content.some((segment) => segment.text.trim())) result.push({ type: textBlock, content });
  }

  function visit(node, caption) {
    const tag = node.tagName;
    if (ignored.has(tag) || attr(node, "hidden") !== undefined) return;
    if (tag === "img") {
      const source = attr(node, "data-orig-file") || attr(node, "data-src") || attr(node, "src");
      const src = source && localAsset(source, "image");
      if (src) result.push({ type: "image", src, alt: attr(node, "alt") || "", ...(caption ? { caption } : {}) });
      return;
    }
    if (tag === "iframe" || tag === "video") {
      const url = href(attr(node, "src") || attr(descendants(node, "source")[0] ?? {}, "src"));
      if (url) {
        const label = url.startsWith("https://www.google.com/maps/") ? "Open map and directions" : "Watch the original video";
        result.push({ type: "paragraph", content: [{ text: label, href: url }] });
      }
      return;
    }
    if (tag === "figure") {
      const label = (node.childNodes ?? []).find((child) => child.tagName === "figcaption");
      const next = label ? clean(text(label)) : caption;
      for (const child of node.childNodes ?? []) {
        if (child === label) continue;
        visit(child, next);
      }
      if (label && !descendants(node, "img").length) add("paragraph", label);
      return;
    }
    if (tag === "table") {
      const rows = descendants(node, "tr").map((row) =>
        (row.childNodes ?? []).filter((cell) => ["td", "th"].includes(cell.tagName)).map(inline));
      if (rows.length) result.push({ type: "table", rows });
      return;
    }
    if (tag === "ol" || tag === "ul") {
      const items = (node.childNodes ?? []).filter((child) => child.tagName === "li").map(inline);
      if (items.length) result.push({ type: "list", ordered: tag === "ol", items });
      return;
    }
    if (tag === "p" || tag === "a" || tag === "blockquote" || /^h[1-6]$/.test(tag ?? "")) {
      const type = /^h[1-6]$/.test(tag) ? "heading" : tag === "blockquote" ? "quote" : "paragraph";
      add(type, node);
      for (const image of descendants(node, "img")) visit(image, caption);
      return;
    }
    if (node.nodeName === "#text") {
      add("paragraph", node);
      return;
    }
    for (const child of node.childNodes ?? []) visit(child, caption);
  }

  visit(parseFragment(html || ""));
  return result;
}

async function request(url, maxBytes, timeout = 25000) {
  let last;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(timeout) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      if (Number(response.headers.get("content-length")) > maxBytes) {
        await response.body?.cancel();
        throw new Error("file exceeds size limit");
      }
      const chunks = [];
      let size = 0;
      for await (const chunk of response.body ?? []) {
        size += chunk.length;
        if (size > maxBytes) throw new Error("file exceeds size limit");
        chunks.push(chunk);
      }
      return Buffer.concat(chunks, size);
    } catch (error) {
      last = error;
    }
  }
  throw last;
}

async function entries(type) {
  const all = [];
  for (let page = 1; ; page++) {
    const url = `${api}?type=${type}&number=100&page=${page}&fields=ID,date,title,URL,content,excerpt,slug,status,featured_image`;
    const response = JSON.parse(await request(url, 20 * 1024 * 1024));
    if (!Array.isArray(response.posts)) throw new Error(`No WordPress ${type} data`);
    all.push(...response.posts);
    if (all.length >= response.found) return all.filter((item) => item.status === "publish");
    if (response.posts.length === 0) throw new Error(`Incomplete WordPress ${type} inventory`);
  }
}

function entry(item) {
  const excerpt = plain(item.excerpt).replace(/\s+\[…\]\s*$/, "");
  const isExcerptOnly = /jetpack-paywall-simple/.test(item.content) ||
    /it['’]s a subscribers only post/i.test(plain(item.content));
  const content = isExcerptOnly
    ? [{ type: "paragraph", content: [{ text: excerpt }] }]
    : blocks(item.content);
  return {
    id: item.ID,
    slug: item.slug,
    path: new URL(item.URL).pathname.replace(/\/$/, "") || "/",
    title: plain(item.title),
    date: new Date(item.date).toISOString(),
    excerpt: excerpt.length > 240 ? `${excerpt.slice(0, 237).replace(/\s+\S*$/, "")}…` : excerpt,
    cover: (item.featured_image && localAsset(item.featured_image, "image")) ||
      content.find((block) => block.type === "image")?.src || "",
    blocks: content,
    isExcerptOnly,
  };
}

const [rawPosts, rawPages] = await Promise.all([entries("post"), entries("page")]);
const posts = rawPosts.map(entry);
const pages = Object.fromEntries(rawPages.map((item) => {
  const page = entry(item);
  return [page.path, page];
}));

const byId = new Map(posts.map((post) => [post.id, post]));
if (process.argv.includes("--inventory")) {
  for (const page of Object.values(pages)) {
    console.log(page.path, page.blocks.filter((block) => block.type === "image").length, page.cover);
  }
  console.log(JSON.stringify(byId.get(1230), null, 2));
  process.exit(0);
}

// Explicit translation pairs reviewed against the original WordPress archive.
const pairs = [
  [2303, 2291], [null, 1230], [1017, 952], [614, 611], [602, 607], [599, 596],
  [587, 591], [584, 580], [554, 558], [545, 529], [510, 523], [504, 497],
  [473, 488], [458, null], [360, null],
];
const archive = pairs.map(([enId, frId]) => {
  const english = enId ? byId.get(enId) : null;
  const french = frId ? byId.get(frId) : null;
  if ((enId && !english) || (frId && !french)) throw new Error("A mapped WordPress post is missing");
  const primary = english ?? french;
  const translation = !english ? translations[primary.slug] : null;
  if (!english && !translation) throw new Error(`Missing English translation for ${primary.slug}`);
  return {
    slug: translation?.slug ?? primary.slug,
    title: { en: translation?.title ?? primary.title, fr: french?.title ?? "" },
    excerpt: { en: translation?.excerpt ?? primary.excerpt, fr: french?.excerpt ?? "" },
    cover: primary.cover,
    publishedAt: primary.date,
    isExcerptOnly: translation?.isExcerptOnly ?? primary.isExcerptOnly,
    sourcePaths: [english?.path, french?.path].filter(Boolean),
    en: translation?.paragraphs.map((paragraph) => ({
      type: "paragraph",
      content: [{ text: paragraph }],
    })).concat(primary.blocks.filter((block) => block.type === "image")) ?? primary.blocks,
    fr: french?.blocks ?? [],
  };
}).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.slug.localeCompare(b.slug));

const mappedPaths = archive.flatMap((story) => story.sourcePaths);
const mapped = new Set(mappedPaths);
if (mappedPaths.length !== posts.length || mappedPaths.length !== mapped.size ||
    posts.some((post) => !mapped.has(post.path))) {
  throw new Error("Update the language mapping so every WordPress post is imported exactly once.");
}

console.log(`${Object.keys(pages).length} pages, ${posts.length} source posts, ${archive.length} distinct stories, ${media.size} assets`);

await mkdir("public/wordpress", { recursive: true });
const failed = [];
let done = 0;
const reuseMedia = process.argv.includes("--reuse-media");
const pending = [...media.values()];
await Promise.all(Array.from({ length: 5 }, async () => {
  for (let item = pending.shift(); item; item = pending.shift()) {
    try {
      const destination = `public${item.src}`;
      const existing = reuseMedia ? await readFile(destination).catch((error) => {
        if (error.code !== "ENOENT") throw error;
        return null;
      }) : null;
      if (existing?.length) {
        done++;
        continue;
      }
      let buffer = await request(item.url, (item.type === "pdf" ? 40 : 25) * 1024 * 1024, item.type === "pdf" ? 120000 : undefined);
      if (item.type === "pdf") {
        if (!buffer.subarray(0, 5).equals(Buffer.from("%PDF-"))) throw new Error("not a PDF");
      } else {
        buffer = await sharp(buffer).rotate().resize({
          width: 1440, height: 1440, fit: "inside", withoutEnlargement: true,
        }).webp({ quality: 81 }).toBuffer();
      }
      await writeFile(destination, buffer);
      if (++done % 25 === 0) console.log(`${done}/${media.size} assets saved`);
    } catch (error) {
      failed.push({ ...item, error: error.message });
      console.warn(`Could not import ${item.url}: ${error.message}`);
    }
  }
}));

failed.sort((a, b) => a.url.localeCompare(b.url));
const skipped = new Map(failed.map((item) => [item.src, item.url]));
function restoreUnavailable(value) {
  if (Array.isArray(value)) {
    return value.filter((item) => item?.type !== "image" || !skipped.has(item.src)).map(restoreUnavailable);
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [
      key,
      key === "cover" && skipped.has(item) ? "" :
        key === "href" ? skipped.get(item) ?? item : restoreUnavailable(item),
    ]));
  }
  return value;
}

const snapshot = restoreUnavailable({ pages, archive });
await writeFile(`${output}/wordpress.json`, `${JSON.stringify(snapshot, null, 2)}\n`);
const redirects = archive.flatMap((story) => story.sourcePaths.map((source) => ({
  source, destination: `/en/news/${story.slug}`,
})));
await writeFile(`${output}/wordpress-post-redirects.json`, `${JSON.stringify(redirects, null, 2)}\n`);
await writeFile(`${output}/wordpress-assets.json`, `${JSON.stringify({
  imported: [...media.values()].filter((item) => !skipped.has(item.src)),
  unavailable: failed,
}, null, 2)}\n`);
console.log(`Saved ${done} assets; ${failed.length} unavailable.`);
