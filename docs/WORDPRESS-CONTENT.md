# Association Moey content migration

The local snapshot was taken on 19 December 2026 using the public WordPress.com
API for `association-moey.org`. It inventories 47 published page records and 27
dated post records. Paired English and French posts become one English News
story, for 15 stories in total. The original French material stays in the
snapshot; it does not re-enable a French public site.

- **Home and elephants:** official mission and care information, the original
  archive in Latest News, and Lucky and Begam's stories based on the official
  newsletters. The homepage photography remains in place.
- **About and Impact:** the organisation's history, founder, governance, press
  and recognition, and its original animal welfare project descriptions.
- **Gallery:** 20 original gallery photos, alongside the existing images.
- **Visit, Volunteer and Contact:** source photos and programme information,
  directions, the volunteer guide, and the published WhatsApp number and postal
  address. Existing forms are unchanged.
- **Donate:** sponsorship information and a contact link. The existing payment
  and bank settings are unchanged. The source sponsorship button had no URL.
- **News:** published dates, articles, and available photos. The July 2025
  flood appeal was restricted; the English story is a translation of its
  public excerpt only. Old dated URLs redirect to their matching stories.

The import omits old menus, forms, payment widgets, and subscriber data. Media
failures are recorded in `src/lib/content/wordpress-assets.json`. Source video
embeds are linked, not copied. The local snapshot contains the original public
content even when the new site uses a shorter summary or a different layout.

To refresh, run `node scripts/snapshot-wordpress.mjs` and review the generated
JSON and `public/wordpress/` changes. Use `--reuse-media` to retry missing
downloads without fetching files that are already present. The script asks for
an explicit mapping when the source adds a post, so an English and French pair
isn't published twice. It does not write to MongoDB.

The public News listing merges the archive with published CMS posts. A CMS
post with a matching slug overrides the snapshot. If it is unpublished, it
stays hidden instead of falling back to the snapshot.
