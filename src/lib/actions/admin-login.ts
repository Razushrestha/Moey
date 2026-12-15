"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { signIn } from "@/lib/auth";
import { ensureSeedAdmins } from "@/lib/auth";
import { dbConnect } from "@/lib/db/mongoose";
import { Admin } from "@/lib/db/models";
import { allowRequest } from "@/lib/security/request";

function fail(code: string): never {
  redirect(`/admin/login?error=${code}`);
}

/** Sends a magic link only when the address is on the admin allowlist. */
export async function requestMagicLink(formData: FormData): Promise<void> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!z.email().safeParse(email).success) fail("invalid");
  if (!(await allowRequest("admin-login", 5))) fail("limited");
  if (!process.env.MONGODB_URI || !process.env.AUTH_SECRET) fail("unavailable");

  await ensureSeedAdmins();
  await dbConnect();
  const allowed = await Admin.exists({ email });
  if (!allowed) fail("denied");

  try {
    await signIn("resend", { email, redirectTo: "/admin" });
  } catch (error) {
    const digest = typeof error === "object" && error !== null && "digest" in error
      ? String((error as { digest: unknown }).digest)
      : "";
    if (digest.startsWith("NEXT_REDIRECT")) throw error;
    console.error("[admin] magic link failed:", error);
    fail("error");
  }
}
