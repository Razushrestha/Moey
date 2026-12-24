import { describe, expect, it } from "vitest";
import { datedPostFallback, legacyRedirects } from "@/lib/redirects";
import { officialPosts } from "@/lib/content/wordpress";

describe("legacy redirects", () => {
  it("sends the WordPress paths named in the spec to the new pages", () => {
    const destination = new Map(legacyRedirects.map((item) => [item.source, item.destination]));
    expect(destination.get("/fr/faire-un-don")).toBe("/en/donate");
    expect(destination.get("/en/our-elephant-sanctuary")).toBe("/en/contact");
    expect(destination.get("/fr/notre-sanctuaire-pour-elephants")).toBe("/en/contact");
    expect(destination.get("/en/our-actions")).toBe("/en/impact");
    expect(destination.get("/fr/nos-actions")).toBe("/en/impact");
    expect(destination.get("/en/contact-us")).toBe("/en/contact");
    expect(destination.get("/fr/nous-contacter")).toBe("/en/contact");
    expect(destination.get("/en/photos")).toBe("/en/gallery");
  });

  it("maps all 27 dated URLs to their 15 imported stories", () => {
    const dated = legacyRedirects.filter(({ source }) => /^\/\d{4}\//.test(source));
    const targets = new Set(dated.map(({ destination }) => destination));
    expect(dated).toHaveLength(27);
    expect(new Set(dated.map(({ source }) => source)).size).toBe(27);
    expect(targets).toEqual(new Set(officialPosts.map(({ slug }) => `/en/news/${slug}`)));
  });

  it("never redirects a path onto itself, and every target is a locale page", () => {
    for (const item of legacyRedirects) {
      expect(item.destination).not.toBe(item.source);
      expect(item.destination).toMatch(/^\/en(\/|$)/);
    }
  });

  it("keeps an English fallback for dated posts that were not in the crawl", () => {
    expect(datedPostFallback.destination).toBe("/en/news");
    expect(datedPostFallback.source).toContain(":year");
  });
});
