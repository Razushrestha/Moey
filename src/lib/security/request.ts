import { headers } from "next/headers";
import { rateLimit } from "./rate-limit";

const WINDOW_MS = 10 * 60 * 1000;

/** True when this IP may perform `action` again inside the window. */
export async function allowRequest(action: string, limit = 8): Promise<boolean> {
  try {
    const incoming = await headers();
    const forwarded = incoming.get("x-forwarded-for")?.split(",")[0]?.trim();
    const ip = forwarded || incoming.get("x-real-ip") || "local";
    return rateLimit(`${action}:${ip}`, limit, WINDOW_MS);
  } catch {
    // Unit tests call actions outside a request. They are not a public route.
    return true;
  }
}

/** Bots fill the hidden field. Callers must store nothing and pretend it worked. */
export function isHoneypotFilled(formData: FormData): boolean {
  const value = formData.get("website");
  return typeof value === "string" && value.trim().length > 0;
}
