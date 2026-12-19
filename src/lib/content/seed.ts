import type {
  CampaignView,
  ContactSettingsView,
  ElephantView,
} from "@/lib/data/types";

/*
 * Seed content — used as a fallback when no database is configured, and as
 * the source for the database seed script.
 *
 * Facts come from the specification and Association Moey's official site.
 * Begam Kali's portrait was supplied as public/BEGAM KALI .JPG.
 * Lucky Kali's portrait was supplied as public/IMG_0140 (1).JPG.
 */

export const seedElephants: ElephantView[] = [
  {
    slug: "lucky-kali",
    name: "Lucky Kali",
    story: {
      fr: "Lucky Kali a travaillé dans le tourisme. En janvier 2022, l’association a annoncé que sa fondatrice avait pu l’acheter pour lui assurer une retraite en sécurité. Lucky vit aujourd’hui au sanctuaire de Sauraha.",
      en: "Lucky Kali worked in tourism before retiring. In January 2022, Association Moey announced that its founder had secured Lucky’s retirement after she had been taken back by her former owners and faced being sold. Supporters helped cover the cost of her rescue. Today she lives at the sanctuary in Sauraha.",
    },
    needs: {
      fr: "Lucky bénéficie de soins réguliers des pieds ainsi que d’une alimentation et d’un abri adaptés à sa retraite.",
      en: "Lucky receives regular foot care and depends on a steady supply of food and a sheltered place to rest. The monsoon can damage fences and limit safe access to the river.",
    },
    photos: ["/lucky-kali.jpg"],
    videoUrl: "",
    order: 1,
  },
  {
    slug: "begam-kali",
    name: "Begam Kali",
    story: {
      fr: "Begam Kali a travaillé toute sa vie. En 2026, l’association l’a accueillie au sanctuaire avec l’aide de Planting Peace, alors qu’elle risquait d’être transférée en Inde. Elle avait environ 70 ans.",
      en: "Begam Kali worked her whole life. When plans emerged to transfer her to India in 2026, Planting Peace helped raise the funds to secure her retirement. Association Moey took responsibility for her daily care. Begam was about 70 years old and needed a specially prepared diet because she no longer had teeth.",
    },
    needs: {
      fr: "Des repas spécialement préparés (elle n'a plus de dents) et un abri pour la nuit, l'objet de notre campagne en cours.",
      en: "Specially prepared meals (she has no teeth) and a shelter for the night, the goal of our current campaign.",
    },
    photos: ["/begam-kali.jpg"],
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
      fr: "Arrivée au sanctuaire en 2026, Begam a besoin d’un abri sûr pour la nuit. Cette campagne finance sa construction. L’objectif sera confirmé par l’association.",
      en: "After arriving at the sanctuary in 2026, Begam needs a safe shelter for the night. This campaign funds its construction. The campaign goal will be confirmed by the association.",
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

export const seedContact: ContactSettingsView = {
  // WhatsApp from the official contact page; association address from
  // the official donation page. No public email is listed on Contact.
  email: "",
  whatsapp: "9779803514837",
  address: {
    fr: "Rue de la Sagne 21\n1347 Le Sentier\nSuisse",
    en: "Rue de la Sagne 21\n1347 Le Sentier\nSwitzerland",
  },
};
