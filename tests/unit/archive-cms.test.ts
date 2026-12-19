import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchPostBySlug, fetchPublishedPosts } from "@/lib/data/queries";

const post = vi.hoisted(() => ({ find: vi.fn(), findOne: vi.fn() }));
vi.mock("@/lib/db/mongoose", () => ({ dbConnect: vi.fn() }));
vi.mock("@/lib/db/models", () => ({
  Post: post,
  Campaign: {},
  Elephant: {},
  Enquiry: {},
  Settings: {},
  SETTINGS_KEY: "site",
}));

const slug = "newsletter-june-2026-one-more-free-elephant-in-the-world";
const cmsPost = {
  slug,
  title: { en: "Updated from the CMS" },
  publishedAt: new Date("2026-07-01T10:00:00Z"),
};
const lean = (value: unknown) => ({ lean: async () => value });

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});

describe("official archive with a configured database", () => {
  it("uses a published CMS override once, and falls back for other archived posts", async () => {
    vi.stubEnv("MONGODB_URI", "test-only");
    post.find.mockReturnValue(lean([cmsPost]));
    post.findOne.mockReturnValueOnce(lean(cmsPost)).mockReturnValueOnce(lean(null));

    const listing = await fetchPublishedPosts();
    expect(listing.filter((item) => item.slug === slug)).toHaveLength(1);
    expect(listing[0].title.en).toBe("Updated from the CMS");
    await expect(fetchPostBySlug(slug)).resolves.toMatchObject({ title: { en: "Updated from the CMS" } });
    await expect(fetchPostBySlug("update-august-2022")).resolves.toMatchObject({ officialContent: expect.any(Array) });
  });

  it("keeps an unpublished CMS override hidden in the listing and article route", async () => {
    vi.stubEnv("MONGODB_URI", "test-only");
    const draft = { ...cmsPost, publishedAt: null };
    post.find.mockReturnValue(lean([draft]));
    post.findOne.mockReturnValue(lean(draft));

    expect((await fetchPublishedPosts()).some((item) => item.slug === slug)).toBe(false);
    expect(post.find).toHaveBeenCalledWith({
      $or: [{ publishedAt: { $ne: null } }, { slug: { $in: expect.arrayContaining([slug]) } }],
    });
    await expect(fetchPostBySlug(slug)).resolves.toBeNull();
    expect(post.findOne).toHaveBeenCalledWith({ slug });
  });
});
