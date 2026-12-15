import { describe, expect, it } from "vitest";
import { parseSeedEmails } from "@/lib/admin/allowlist";
import { elephantInputSchema, slugSchema } from "@/lib/admin/schemas";

describe("admin allowlist", () => {
  it("keeps valid unique emails", () => {
    expect(parseSeedEmails(" Lena@Moey.org, lena@moey.org, not-an-email ")).toEqual([
      "lena@moey.org",
    ]);
  });

  it("is empty when nothing is configured", () => {
    expect(parseSeedEmails(undefined)).toEqual([]);
  });
});

describe("admin content schemas", () => {
  it("accepts a kebab-case slug and rejects spaces", () => {
    expect(slugSchema.safeParse("begam-kali").success).toBe(true);
    expect(slugSchema.safeParse("Begam Kali").success).toBe(false);
  });

  it("requires an elephant name and an http video url when one is set", () => {
    const valid = elephantInputSchema.safeParse({
      slug: "lucky-kali",
      name: "Lucky Kali",
      storyFr: "",
      storyEn: "",
      needsFr: "",
      needsEn: "",
      videoUrl: "",
      order: 1,
      published: true,
    });
    expect(valid.success).toBe(true);
    const badVideo = elephantInputSchema.safeParse({
      slug: "lucky-kali",
      name: "Lucky Kali",
      storyFr: "",
      storyEn: "",
      needsFr: "",
      needsEn: "",
      videoUrl: "not a url",
      order: 1,
      published: false,
    });
    expect(badVideo.success).toBe(false);
  });
});
