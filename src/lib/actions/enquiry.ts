"use server";

import { z } from "zod";
import { ENQUIRY_TYPES } from "@/lib/db/models";
import { saveEnquiryRecord } from "@/lib/data/queries";
import { allowRequest, isHoneypotFilled } from "@/lib/security/request";

/*
 * Contact / visit / volunteer enquiry forms (spec §5.7/§5.9).
 * - Server-side Zod validation (never trust the browser, spec §8 mindset)
 * - Honeypot and a per-IP rate limit (spec §11)
 * - Persists to MongoDB when configured; otherwise answers honestly that
 *   the form is not connected yet. A success is NEVER faked for users
 *   (only for bots, whose submissions are silently dropped).
 */

const enquirySchema = z.object({
  type: z.enum(ENQUIRY_TYPES),
  name: z.string().trim().min(1).max(200),
  email: z.email(),
  message: z.string().trim().min(1).max(5000),
});

export type EnquiryState = {
  status: "idle" | "success" | "invalid" | "unavailable" | "limited" | "error";
  fieldErrors?: Partial<Record<"name" | "email" | "message", true>>;
};

export async function submitEnquiry(
  _previous: EnquiryState,
  formData: FormData,
): Promise<EnquiryState> {
  // Honeypot: bots fill the invisible "website" field. Pretend it worked
  // and store nothing.
  if (isHoneypotFilled(formData)) {
    return { status: "success" };
  }
  if (!(await allowRequest("enquiry"))) {
    return { status: "limited" };
  }

  const parsed = enquirySchema.safeParse({
    type: formData.get("type"),
    name: formData.get("name"),
    email: formData.get("email"),
    message: formData.get("message"),
  });

  if (!parsed.success) {
    const fieldErrors: EnquiryState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (field === "name" || field === "email" || field === "message") {
        fieldErrors[field] = true;
      }
    }
    return { status: "invalid", fieldErrors };
  }

  const result = await saveEnquiryRecord(parsed.data);
  if (result.ok) {
    return { status: "success" };
  }
  return { status: result.reason === "no-db" ? "unavailable" : "error" };
}
