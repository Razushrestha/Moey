import { describe, expect, it } from "vitest";
import { contentSecurityPolicy } from "@/lib/security/csp";
import { rateLimit, resetRateLimits } from "@/lib/security/rate-limit";
import { toPlainText } from "@/lib/security/text";
import { pageMetadata, siteUrl } from "@/lib/seo/metadata";

describe("rate limit", () => {
  it("blocks once the window is full", () => {
    resetRateLimits();
    expect(rateLimit("enquiry:1", 2, 1_000, 0)).toBe(true);
    expect(rateLimit("enquiry:1", 2, 1_000, 10)).toBe(true);
    expect(rateLimit("enquiry:1", 2, 1_000, 20)).toBe(false);
    expect(rateLimit("enquiry:1", 2, 1_000, 1_000)).toBe(true);
  });
});

describe("plain text", () => {
  it("strips tags before content is stored", () => {
    expect(toPlainText("  Bonjour <script>alert(1)</script> ")).toBe("Bonjour alert(1)");
  });
});

describe("content security policy", () => {
  it("allows eval only in development and restricts frames to the player and map embed", () => {
    const production = contentSecurityPolicy({ dev: false });
    expect(production).not.toContain("unsafe-eval");
    expect(production).toContain("frame-ancestors 'none'");
    const frameSource = production.split("; ").find((directive) => directive.startsWith("frame-src "));
    expect(frameSource).toBe("frame-src https://www.youtube-nocookie.com https://www.google.com/maps/embed");
    expect(contentSecurityPolicy({ dev: true })).toContain("unsafe-eval");
  });
});

describe("page metadata", () => {
  it("publishes a canonical URL in English", () => {
    const previous = process.env.NEXT_PUBLIC_BASE_URL;
    process.env.NEXT_PUBLIC_BASE_URL = "https://association-moey.example";
    const meta = pageMetadata("en", "/about", {
      title: "About",
      description: "The association",
    });
    expect(siteUrl()).toBe("https://association-moey.example");
    expect(meta.alternates?.canonical).toBe("https://association-moey.example/en/about");
    expect(meta.alternates?.languages).toMatchObject({
      en: "https://association-moey.example/en/about",
      "x-default": "https://association-moey.example/en/about",
    });
    expect(meta.alternates?.languages).not.toHaveProperty("fr");
    process.env.NEXT_PUBLIC_BASE_URL = previous;
  });
});
