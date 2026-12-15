"use server";

import { z } from "zod";
import { allowRequest, isHoneypotFilled } from "@/lib/security/request";

/*
 * Newsletter signup — STUB.
 * TODO(client): the newsletter provider/list is not chosen yet
 * (docs/CONTENT-TODO.md). Until then the form validates the address and
 * answers honestly that signup is being set up. Nothing is stored, and no
 * success is ever faked.
 */

const emailSchema = z.object({
  email: z.email(),
});

export type NewsletterState = {
  status: "idle" | "invalid" | "unavailable" | "limited";
};

export async function subscribeNewsletter(
  _previous: NewsletterState,
  formData: FormData,
): Promise<NewsletterState> {
  if (isHoneypotFilled(formData)) {
    return { status: "unavailable" };
  }
  if (!(await allowRequest("newsletter", 5))) {
    return { status: "limited" };
  }
  const parsed = emailSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return { status: "invalid" };
  }
  return { status: "unavailable" };
}
