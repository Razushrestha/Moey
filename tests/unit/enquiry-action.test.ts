import { describe, expect, it } from "vitest";
import { submitEnquiry, type EnquiryState } from "@/lib/actions/enquiry";

/*
 * Enquiry server action (spec §5.7/§5.9, §11):
 * - invalid input -> "invalid" with per-field errors
 * - honeypot filled (bot) -> fake "success", nothing stored
 * - valid input without a database -> honest "unavailable" (never fake
 *   success for a real visitor)
 *
 * Vitest does not load .env, so MONGODB_URI is unset and the no-database
 * branch is deterministic here.
 */

const idle: EnquiryState = { status: "idle" };

function formData(fields: Record<string, string>): FormData {
  const fd = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    fd.set(key, value);
  }
  return fd;
}

const validFields = {
  type: "contact",
  name: "Jean Dupont",
  email: "jean@example.org",
  message: "Bonjour, je souhaite visiter le sanctuaire.",
};

describe("submitEnquiry", () => {
  it("rejects an invalid email with a field error", async () => {
    const state = await submitEnquiry(
      idle,
      formData({ ...validFields, email: "not-an-email" }),
    );
    expect(state.status).toBe("invalid");
    expect(state.fieldErrors?.email).toBe(true);
    expect(state.fieldErrors?.name).toBeUndefined();
  });

  it("rejects an empty name and message with field errors", async () => {
    const state = await submitEnquiry(
      idle,
      formData({ ...validFields, name: " ", message: "" }),
    );
    expect(state.status).toBe("invalid");
    expect(state.fieldErrors?.name).toBe(true);
    expect(state.fieldErrors?.message).toBe(true);
  });

  it("rejects an unknown enquiry type", async () => {
    const state = await submitEnquiry(
      idle,
      formData({ ...validFields, type: "spam" }),
    );
    expect(state.status).toBe("invalid");
  });

  it("fakes success when the honeypot is filled (bot)", async () => {
    const state = await submitEnquiry(
      idle,
      formData({ ...validFields, website: "https://spam.example" }),
    );
    expect(state.status).toBe("success");
  });

  it("answers unavailable for a valid enquiry when no database is configured", async () => {
    const state = await submitEnquiry(idle, formData(validFields));
    expect(state.status).toBe("unavailable");
  });
});
