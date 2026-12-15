import type {
  CampaignView,
  ContactSettingsView,
  ElephantView,
  PostView,
} from "@/lib/data/types";

/*
 * Seed content — used as a fallback when no database is configured, and as
 * the source for the database seed script.
 *
 * RULES (spec §0): facts come from the project specification only; anything
 * unconfirmed is a marked TODO(client) — never invented.
 * Photos stay empty until the association supplies its own (spec §4).
 */

export const seedElephants: ElephantView[] = [
  {
    slug: "lucky-kali",
    name: "Lucky Kali",
    story: {
      // TODO(client): full story + age (public sources disagree).
      fr: "Lucky Kali a travaillé dans le tourisme avant d'être retirée. Elle vit aujourd'hui au sanctuaire de Sauraha. Son âge : à confirmer.",
      en: "Lucky Kali worked in tourism before being retired. She now lives at the Sauraha sanctuary. Her age: to be confirmed.",
    },
    needs: {
      // TODO(client): Lucky's current needs.
      fr: "À confirmer par l'association.",
      en: "To be confirmed by the association.",
    },
    photos: [],
    videoUrl: "",
    order: 1,
  },
  {
    slug: "begam-kali",
    name: "Begam Kali",
    story: {
      fr: "Begam Kali, environ 70 ans, est arrivée au sanctuaire en mars 2026. N'ayant plus de dents, elle a besoin de repas spécialement préparés.",
      en: "Begam Kali, about 70 years old, arrived at the sanctuary in March 2026. With no teeth, she needs specially prepared meals.",
    },
    needs: {
      fr: "Des repas spécialement préparés (elle n'a plus de dents) et un abri pour la nuit — l'objet de notre campagne en cours.",
      en: "Specially prepared meals (she has no teeth) and a shelter for the night — the goal of our current campaign.",
    },
    photos: [],
    videoUrl: "",
    order: 2,
  },
];

export const seedCampaigns: CampaignView[] = [
  {
    slug: "night-shelter",
    title: {
      fr: "Un abri de nuit pour Begam",
      en: "A night shelter for Begam",
    },
    body: {
      fr: "Arrivée au sanctuaire en mars 2026, Begam a besoin d'un abri sûr pour la nuit. Cette campagne finance sa construction. L'objectif de la campagne sera confirmé par l'association.",
      en: "Begam, who arrived at the sanctuary in March 2026, needs a safe shelter for the night. This campaign funds its construction. The campaign goal will be confirmed by the association.",
    },
    // TODO(client): confirm the campaign goal (spec §2/§6).
    goalMinor: 0,
    currency: "CHF",
    raisedMinor: 0,
    offlineRaisedMinor: 0,
    deadline: null,
    status: "active",
    coverImage: "",
  },
];

// No posts are seeded: news articles must be real (imported in Phase 8 or
// published via admin in Phase 6), never invented.
export const seedPosts: PostView[] = [];

export const seedContact: ContactSettingsView = {
  // TODO(client): contact email, WhatsApp number, postal address.
  email: "",
  whatsapp: "",
  address: { fr: "", en: "" },
};
