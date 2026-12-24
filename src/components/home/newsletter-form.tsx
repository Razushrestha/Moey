"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import {
  subscribeNewsletter,
  type NewsletterState,
} from "@/lib/actions/newsletter";

const initialState: NewsletterState = { status: "idle" };

export function NewsletterForm({ tone = "light" }: { tone?: "light" | "dark" }) {
  const t = useTranslations("Home.newsletter");
  const [state, formAction, isPending] = useActionState(
    subscribeNewsletter,
    initialState,
  );
  const dark = tone === "dark";

  return (
    <form action={formAction} noValidate className="flex w-full max-w-md flex-col gap-3">
      <div aria-hidden="true" className="hidden">
        <label htmlFor="newsletter-website">{t("honeypot")}</label>
        <input id="newsletter-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <label
        htmlFor="newsletter-email"
        className={dark ? "sr-only" : "text-sm font-medium text-inherit"}
      >
        {t("emailLabel")}
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          aria-describedby="newsletter-note newsletter-status"
          className="h-11 min-w-0 flex-1 rounded-full border border-ink-900/20 bg-white px-4 text-ink-900 placeholder:text-ink-500"
          placeholder={t("emailPlaceholder")}
        />
        <button
          type="submit"
          disabled={isPending}
          className={
            dark
              ? "inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-white px-6 font-semibold text-forest-900 transition-colors hover:bg-sand-100 focus-visible:outline-white disabled:opacity-60"
              : "inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-forest-700 px-6 font-semibold text-white transition-colors hover:bg-forest-800 disabled:opacity-60"
          }
        >
          {isPending ? t("submitting") : t("submit")}
        </button>
      </div>

      {state.status === "invalid" && (
        <p
          id="newsletter-status"
          role="alert"
          className={dark ? "text-sm font-medium text-sand-50" : "text-sm font-medium text-donate-700"}
        >
          {t("invalid")}
        </p>
      )}
      {state.status === "limited" && (
        <p
          id="newsletter-status"
          role="alert"
          className={dark ? "text-sm font-medium text-sand-50" : "text-sm font-medium text-donate-700"}
        >
          {t("limited")}
        </p>
      )}
      {state.status === "unavailable" && (
        <p
          id="newsletter-status"
          role="status"
          className={dark ? "text-sm text-sand-100" : "text-sm text-ink-700"}
        >
          {t("unavailable")}
        </p>
      )}
    </form>
  );
}
