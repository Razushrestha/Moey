import { describe, expect, it } from "vitest";
import { datedPostFallback, legacyRedirects } from "@/lib/redirects";

describe("legacy redirects", () => {
  it("sends the WordPress paths named in the spec to the new pages", () => {
    const destination = new Map(legacyRedirects.map((item) => [item.source, item.destination]));
    expect(destination.get("/fr/faire-un-don")).toBe("/fr/donate");
    expect(destination.get("/en/our-elephant-sanctuary")).toBe("/en/visit");
    expect(destination.get("/fr/notre-sanctuaire-pour-elephants")).toBe("/fr/visit");
    expect(destination.get("/en/our-actions")).toBe("/en/impact");
    expect(destination.get("/fr/nos-actions")).toBe("/fr/impact");
    expect(destination.get("/en/contact-us")).toBe("/en/contact");
    expect(destination.get("/fr/nous-contacter")).toBe("/fr/contact");
  });

  it("never redirects a path onto itself, and every target is a locale page", () => {
    for (const item of legacyRedirects) {
      expect(item.destination).not.toBe(item.source);
      expect(item.destination).toMatch(/^\/(fr|en)(\/|$)/);
    }
  });

  it("keeps a French fallback for dated posts that were not in the crawl", () => {
    expect(datedPostFallback.destination).toBe("/fr/news");
    expect(datedPostFallback.source).toContain(":year");
  });
});
