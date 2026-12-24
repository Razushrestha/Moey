"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { dbConnect } from "@/lib/db/mongoose";
import { z } from "zod";
import { Admin, Campaign, Donation, Elephant, Post, Settings, SETTINGS_KEY } from "@/lib/db/models";
import { requireAdmin, requireOwner } from "@/lib/admin/session";
import {
  campaignInputSchema,
  elephantInputSchema,
  postInputSchema,
  settingsInputSchema,
} from "@/lib/admin/schemas";
import { toPlainText } from "@/lib/security/text";

function numberField(formData: FormData, name: string): number {
  return Number(formData.get(name));
}

export async function saveElephant(formData: FormData): Promise<void> {
  await requireAdmin();
  const parsed = elephantInputSchema.safeParse({
    slug: formData.get("slug"),
    name: formData.get("name"),
    storyFr: formData.get("storyFr") ?? "",
    storyEn: formData.get("storyEn") ?? "",
    needsFr: formData.get("needsFr") ?? "",
    needsEn: formData.get("needsEn") ?? "",
    videoUrl: formData.get("videoUrl") ?? "",
    order: numberField(formData, "order"),
    published: formData.get("published") === "on",
  });
  if (!parsed.success) redirect("/admin/elephants?error=invalid");
  const input = parsed.data;
  await dbConnect();
  await Elephant.updateOne(
    { slug: input.slug },
    {
      $set: {
        name: toPlainText(input.name),
        story: { fr: toPlainText(input.storyFr), en: toPlainText(input.storyEn) },
        needs: { fr: toPlainText(input.needsFr), en: toPlainText(input.needsEn) },
        videoUrl: input.videoUrl,
        order: input.order,
        published: input.published,
      },
      $setOnInsert: { slug: input.slug },
    },
    { upsert: true },
  );
  revalidateTag("elephants", "max");
  redirect(`/admin/elephants/${input.slug}?saved=1`);
}

export async function saveCampaign(formData: FormData): Promise<void> {
  await requireAdmin();
  const parsed = campaignInputSchema.safeParse({
    slug: formData.get("slug"),
    titleFr: formData.get("titleFr") ?? "",
    titleEn: formData.get("titleEn") ?? "",
    bodyFr: formData.get("bodyFr") ?? "",
    bodyEn: formData.get("bodyEn") ?? "",
    goalMinor: numberField(formData, "goalMinor"),
    offlineRaisedMinor: numberField(formData, "offlineRaisedMinor"),
    currency: formData.get("currency"),
    status: formData.get("status"),
  });
  if (!parsed.success) redirect("/admin/campaigns?error=invalid");
  const input = parsed.data;
  await dbConnect();
  await Campaign.updateOne(
    { slug: input.slug },
    {
      $set: {
        title: { fr: toPlainText(input.titleFr), en: toPlainText(input.titleEn) },
        body: { fr: toPlainText(input.bodyFr), en: toPlainText(input.bodyEn) },
        goalMinor: input.goalMinor,
        offlineRaisedMinor: input.offlineRaisedMinor,
        currency: input.currency,
        status: input.status,
      },
      $setOnInsert: { slug: input.slug },
    },
    { upsert: true },
  );
  revalidateTag("campaigns", "max");
  redirect(`/admin/campaigns/${input.slug}?saved=1`);
}

export async function savePost(formData: FormData): Promise<void> {
  await requireAdmin();
  const parsed = postInputSchema.safeParse({
    slug: formData.get("slug"),
    titleFr: formData.get("titleFr") ?? "",
    titleEn: formData.get("titleEn") ?? "",
    excerptFr: formData.get("excerptFr") ?? "",
    excerptEn: formData.get("excerptEn") ?? "",
    bodyFr: formData.get("bodyFr") ?? "",
    bodyEn: formData.get("bodyEn") ?? "",
    published: formData.get("published") === "on",
  });
  if (!parsed.success) redirect("/admin/news?error=invalid");
  const input = parsed.data;
  await dbConnect();
  const existing = await Post.findOne({ slug: input.slug }).select("publishedAt").lean();
  const publishedAt = input.published
    ? (existing?.publishedAt ?? new Date())
    : null;
  await Post.updateOne(
    { slug: input.slug },
    {
      $set: {
        title: { fr: toPlainText(input.titleFr), en: toPlainText(input.titleEn) },
        excerpt: { fr: toPlainText(input.excerptFr), en: toPlainText(input.excerptEn) },
        body: { fr: toPlainText(input.bodyFr), en: toPlainText(input.bodyEn) },
        publishedAt,
      },
      $setOnInsert: { slug: input.slug },
    },
    { upsert: true },
  );
  revalidateTag("posts", "max");
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");
  revalidatePath("/news");
  revalidatePath(`/news/${input.slug}`);
  redirect(`/admin/news/${input.slug}?saved=1`);
}

export async function saveSettings(formData: FormData): Promise<void> {
  await requireAdmin();
  const parsed = settingsInputSchema.safeParse({
    email: formData.get("email") ?? "",
    whatsapp: formData.get("whatsapp") ?? "",
    addressFr: formData.get("addressFr") ?? "",
    addressEn: formData.get("addressEn") ?? "",
    accountHolder: formData.get("accountHolder") ?? "",
    iban: String(formData.get("iban") ?? "").replace(/\s/g, ""),
    bic: formData.get("bic") ?? "",
    bankName: formData.get("bankName") ?? "",
    noteFr: formData.get("noteFr") ?? "",
    noteEn: formData.get("noteEn") ?? "",
  });
  if (!parsed.success) redirect("/admin/settings?error=invalid");
  const input = parsed.data;
  await dbConnect();
  await Settings.updateOne(
    { key: SETTINGS_KEY },
    {
      $set: {
        contact: {
          email: input.email,
          whatsapp: input.whatsapp,
          address: { fr: toPlainText(input.addressFr), en: toPlainText(input.addressEn) },
        },
        bankDetails: {
          accountHolder: toPlainText(input.accountHolder),
          iban: input.iban,
          bic: input.bic,
          bankName: toPlainText(input.bankName),
          note: { fr: toPlainText(input.noteFr), en: toPlainText(input.noteEn) },
        },
      },
      $setOnInsert: { key: SETTINGS_KEY },
    },
    { upsert: true },
  );
  revalidateTag("settings", "max");
  redirect("/admin/settings?saved=1");
}

/** A bank pledge becomes paid only here, after a person confirms the transfer. */
export async function confirmBankDonation(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!/^[a-f0-9]{24}$/i.test(id)) redirect("/admin/donations?error=invalid");
  await dbConnect();
  const donation = await Donation.findOneAndUpdate(
    { _id: id, provider: "bank", status: "pending" },
    { $set: { status: "paid", paidAt: new Date() } },
    { new: true },
  );
  if (!donation) redirect("/admin/donations?error=invalid");
  if (donation.campaignId && donation.baseAmountMinor) {
    await Campaign.updateOne(
      { _id: donation.campaignId },
      { $inc: { raisedMinor: donation.baseAmountMinor } },
    );
    revalidateTag("campaigns", "max");
  }
  redirect("/admin/donations?saved=1");
}

export async function addEditor(formData: FormData): Promise<void> {
  await requireOwner();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!z.email().safeParse(email).success) redirect("/admin/team?error=invalid");
  await dbConnect();
  await Admin.updateOne(
    { email },
    { $setOnInsert: { email, role: "editor" } },
    { upsert: true },
  );
  redirect("/admin/team?saved=1");
}
