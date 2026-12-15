import { z } from "zod";

/*
 * Environment validation (Zod).
 *
 * Validation is LAZY and grouped per integration: a feature only fails when
 * it is used without its variables, so `next build`, lint and unit tests run
 * with no secrets present. Every variable is documented in .env.example.
 */

const required = (label: string) =>
  z
    .string({ error: `${label} is required` })
    .trim()
    .min(1, `${label} is required`);

const appSchema = z.object({
  NEXT_PUBLIC_BASE_URL: z.url({
    protocol: /^https?$/,
    error: "NEXT_PUBLIC_BASE_URL must be an absolute http(s) URL",
  }),
});

const dbSchema = z.object({
  MONGODB_URI: required("MONGODB_URI"),
});

const stripeSchema = z.object({
  STRIPE_SECRET_KEY: required("STRIPE_SECRET_KEY"),
  STRIPE_WEBHOOK_SECRET: required("STRIPE_WEBHOOK_SECRET"),
});

const paypalSchema = z.object({
  PAYPAL_CLIENT_ID: required("PAYPAL_CLIENT_ID"),
  PAYPAL_CLIENT_SECRET: required("PAYPAL_CLIENT_SECRET"),
  PAYPAL_WEBHOOK_ID: required("PAYPAL_WEBHOOK_ID"),
  PAYPAL_ENV: z.enum(["sandbox", "live"]).default("sandbox"),
});

const resendSchema = z.object({
  RESEND_API_KEY: required("RESEND_API_KEY"),
  EMAIL_FROM: required("EMAIL_FROM"),
});

const cloudinarySchema = z.object({
  CLOUDINARY_CLOUD_NAME: required("CLOUDINARY_CLOUD_NAME"),
  CLOUDINARY_API_KEY: required("CLOUDINARY_API_KEY"),
  CLOUDINARY_API_SECRET: required("CLOUDINARY_API_SECRET"),
  NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: required(
    "NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME",
  ),
});

const authSchema = z.object({
  AUTH_SECRET: required("AUTH_SECRET"),
  AUTH_URL: z.url({ protocol: /^https?$/ }).optional(),
  // Comma-separated emails used to seed the Admin allowlist (spec §9).
  ADMIN_SEED_EMAILS: required("ADMIN_SEED_EMAILS"),
});

const analyticsSchema = z.object({
  NEXT_PUBLIC_ANALYTICS_DOMAIN: z.string().trim().optional(),
  NEXT_PUBLIC_ANALYTICS_SRC: z
    .url({ protocol: /^https$/ })
    .optional()
    .or(z.literal("")),
});

export type AppEnv = z.infer<typeof appSchema>;
export type DbEnv = z.infer<typeof dbSchema>;
export type StripeEnv = z.infer<typeof stripeSchema>;
export type PaypalEnv = z.infer<typeof paypalSchema>;
export type ResendEnv = z.infer<typeof resendSchema>;
export type CloudinaryEnv = z.infer<typeof cloudinarySchema>;
export type AuthEnv = z.infer<typeof authSchema>;
export type AnalyticsEnv = z.infer<typeof analyticsSchema>;

const resetters: Array<() => void> = [];

function createGetter<S extends z.ZodType>(
  schema: S,
  group: string,
): () => z.output<S> {
  let cached: z.output<S> | undefined;
  resetters.push(() => {
    cached = undefined;
  });

  return () => {
    if (cached !== undefined) {
      return cached;
    }
    const parsed = schema.safeParse(process.env);
    if (!parsed.success) {
      const issues = parsed.error.issues
        .map((issue) => `${issue.path.join(".") || group}: ${issue.message}`)
        .join("; ");
      throw new Error(
        `Invalid or missing ${group} environment variables — ${issues}. See .env.example.`,
      );
    }
    cached = parsed.data as z.output<S>;
    return cached;
  };
}

export const getAppEnv = createGetter(appSchema, "app");
export const getDbEnv = createGetter(dbSchema, "database");
export const getStripeEnv = createGetter(stripeSchema, "stripe");
export const getPaypalEnv = createGetter(paypalSchema, "paypal");
export const getResendEnv = createGetter(resendSchema, "resend");
export const getCloudinaryEnv = createGetter(cloudinarySchema, "cloudinary");
export const getAuthEnv = createGetter(authSchema, "auth");
export const getAnalyticsEnv = createGetter(analyticsSchema, "analytics");

/** Test-only utility: clears cached env between unit tests. */
export function resetEnvCacheForTests(): void {
  resetters.forEach((reset) => reset());
}
