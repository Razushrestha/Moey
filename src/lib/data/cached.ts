import { cacheLife, cacheTag } from "next/cache";
import {
  fetchBankDetails,
  fetchCampaignBySlug,
  fetchCampaigns,
  fetchContactSettings,
  fetchDonationSettings,
  fetchElephantBySlug,
  fetchElephants,
  fetchPostBySlug,
  fetchPublishedPosts,
} from "./queries";
import type {
  CampaignView,
  BankDetailsView,
  ContactSettingsView,
  DonationSettingsView,
  ElephantView,
  PostView,
} from "./types";

/*
 * Cached read models for pages. Content is prerendered and tagged, so the
 * Phase 6 admin can call revalidateTag() after any edit. Tags:
 *   "elephants", "campaigns", "posts", "settings"
 */

export async function getElephants(): Promise<ElephantView[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("elephants");
  return fetchElephants();
}

export async function getElephant(slug: string): Promise<ElephantView | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("elephants");
  return fetchElephantBySlug(slug);
}

export async function getCampaigns(): Promise<CampaignView[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("campaigns");
  return fetchCampaigns();
}

export async function getCampaign(slug: string): Promise<CampaignView | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("campaigns");
  return fetchCampaignBySlug(slug);
}

export async function getPosts(): Promise<PostView[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("posts");
  return fetchPublishedPosts();
}

export async function getPost(slug: string): Promise<PostView | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("posts");
  return fetchPostBySlug(slug);
}

export async function getContactSettings(): Promise<ContactSettingsView> {
  "use cache";
  cacheLife("hours");
  cacheTag("settings");
  return fetchContactSettings();
}

export async function getBankDetails(): Promise<BankDetailsView> {
  "use cache";
  cacheLife("hours");
  cacheTag("settings");
  return fetchBankDetails();
}

export async function getDonationSettings(): Promise<DonationSettingsView> {
  "use cache";
  cacheLife("hours");
  cacheTag("settings");
  return fetchDonationSettings();
}
