"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { submitEnquiry, type EnquiryState } from "@/lib/actions/enquiry";
import type { EnquiryType } from "@/lib/db/models";

const initialState: EnquiryState = { status: "idle" };

/** Shared accessible form for contact / visit / volunteer enquiries. */
export function EnquiryForm({ type }: { type: EnquiryType }) {
  const t = useTranslations("EnquiryForm");
  const [state, formAction, isPending] = useActionState(
    submitEnquiry,
    initialState,
  );

  if (state.status === "success") {
    return (
      <p
        role="status"
        className="rounded-xl border border-forest-200 bg-forest-50 p-6 font-medium text-forest-800"
      >
        {t("success")}
      </p>
    );
  }

  const fields = [
    {
      name: "name",
      label: t("name"),
      input: (
        <input
          id={`enquiry-${type}-name`}
          name="name"
          type="text"
          required
          autoComplete="name"
          maxLength={200}
          aria-invalid={Boolean(state.fieldErrors?.name)}
          aria-describedby={
            state.fieldErrors?.name ? `enquiry-${type}-name-error` : undefined
          }
          className="h-12 w-full rounded-xl border border-ink-900/20 bg-white px-4 text-ink-900"
        />
      ),
    },
    {
      name: "email",
      label: t("email"),
      input: (
        <input
          id={`enquiry-${type}-email`}
          name="email"
          type="email"
          required
          autoComplete="email"
          aria-invalid={Boolean(state.fieldErrors?.email)}
          aria-describedby={
            state.fieldErrors?.email ? `enquiry-${type}-email-error` : undefined
          }
          className="h-12 w-full rounded-xl border border-ink-900/20 bg-white px-4 text-ink-900"
        />
      ),
    },
    {
      name: "message",
      label: t("message"),
      input: (
        <textarea
          id={`enquiry-${type}-message`}
          name="message"
          required
          rows={6}
          maxLength={5000}
          aria-invalid={Boolean(state.fieldErrors?.message)}
          aria-describedby={
            state.fieldErrors?.message
              ? `enquiry-${type}-message-error`
              : undefined
          }
          className="w-full rounded-xl border border-ink-900/20 bg-white px-4 py-3 text-ink-900"
        />
      ),
    },
  ] as const;

  return (
    // noValidate: validation is server-side only, surfaced as accessible
    // inline errors (native popups would bypass the server action entirely).
    <form action={formAction} noValidate className="flex flex-col gap-5">
      <input type="hidden" name="type" value={type} />

      {/* Honeypot — invisible to humans, irresistible to bots (spec §11) */}
      <div aria-hidden="true" className="hidden">
        <label htmlFor={`enquiry-${type}-website`}>{t("honeypot")}</label>
        <input
          id={`enquiry-${type}-website`}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {fields.map((field) => (
        <div key={field.name} className="flex flex-col gap-2">
          <label
            htmlFor={`enquiry-${type}-${field.name}`}
            className="font-medium text-ink-900"
          >
            {field.label}
          </label>
          {field.input}
          {state.fieldErrors?.[field.name] && (
            <p
              id={`enquiry-${type}-${field.name}-error`}
              role="alert"
              className="text-sm font-medium text-donate-700"
            >
              {t(`errors.${field.name}`)}
            </p>
          )}
        </div>
      ))}

      <div>
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex h-12 items-center justify-center rounded-full bg-forest-700 px-8 font-semibold text-white transition-colors hover:bg-forest-800 disabled:opacity-60"
        >
          {isPending ? t("submitting") : t("submit")}
        </button>
      </div>

      {state.status === "unavailable" && (
        <p role="status" className="text-sm text-ink-700">
          {t("unavailable")}
        </p>
      )}
      {state.status === "limited" && (
        <p role="alert" className="text-sm font-medium text-donate-700">
          {t("limited")}
        </p>
      )}
      {state.status === "error" && (
        <p role="alert" className="text-sm font-medium text-donate-700">
          {t("error")}
        </p>
      )}
    </form>
  );
}
