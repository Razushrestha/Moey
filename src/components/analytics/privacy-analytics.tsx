"use client";

import { useEffect, useSyncExternalStore } from "react";
import Script from "next/script";
import { useTranslations } from "next-intl";

const CONSENT = "moey_consent";
const UTM = "moey_utm";
const SIX_MONTHS = 60 * 60 * 24 * 180;

function readCookie(name: string): string | null {
  const match = document.cookie.split("; ").find((part) => part.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}

function writeCookie(name: string, value: string): void {
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${SIX_MONTHS}; SameSite=Lax`;
}

function currentUtm(): string | null {
  const params = new URLSearchParams(window.location.search);
  const source = params.get("utm_source")?.slice(0, 80) ?? "";
  const medium = params.get("utm_medium")?.slice(0, 80) ?? "";
  const campaign = params.get("utm_campaign")?.slice(0, 80) ?? "";
  if (!source && !medium && !campaign) return null;
  return `${source}|${medium}|${campaign}`;
}

/**
 * Consent for the campaign-link cookie and an optional analytics script.
 * Donate clicks are sent only after acceptance. The banner does not block the page.
 */
function consentSnapshot(): string {
  return readCookie(CONSENT) ?? "unknown";
}

function subscribeConsent(onChange: () => void): () => void {
  window.addEventListener("moey-consent", onChange);
  return () => window.removeEventListener("moey-consent", onChange);
}

export function PrivacyAnalytics({ scriptSrc }: { scriptSrc: string }) {
  const t = useTranslations("CookieBanner");
  // "pending" on the server so a returning visitor is not shown the banner
  // in the first HTML, then hidden again after the cookie is read.
  const choice = useSyncExternalStore(subscribeConsent, consentSnapshot, () => "pending");

  useEffect(() => {
    if (choice !== "accepted") return;
    const utm = currentUtm();
    if (utm) writeCookie(UTM, utm);
  }, [choice]);

  useEffect(() => {
    if (choice !== "accepted") return;
    function onClick(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const link = target.closest("a");
      const href = link?.getAttribute("href") ?? "";
      if (!href.includes("/donate")) return;
      const body = JSON.stringify({ event: "donate_click", path: window.location.pathname });
      if (navigator.sendBeacon) {
        navigator.sendBeacon("/api/analytics", new Blob([body], { type: "application/json" }));
      }
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [choice]);

  function choose(value: "accepted" | "declined") {
    writeCookie(CONSENT, value);
    if (value === "accepted") {
      const utm = currentUtm();
      if (utm) writeCookie(UTM, utm);
    }
    window.dispatchEvent(new Event("moey-consent"));
  }

  const httpsScript = scriptSrc.startsWith("https://") ? scriptSrc : "";

  return (
    <>
      {choice === "accepted" && httpsScript && (
        <Script src={httpsScript} strategy="afterInteractive" />
      )}
      {choice === "unknown" && (
        <div
          role="dialog"
          aria-labelledby="cookie-banner-title"
          className="fixed inset-x-3 bottom-24 z-40 mx-auto flex max-w-3xl flex-col gap-3 rounded-2xl border border-ink-900/10 bg-white p-4 shadow-lg sm:flex-row sm:items-center md:bottom-4"
        >
          <p id="cookie-banner-title" className="text-sm leading-relaxed text-ink-800">
            {t("text")}
          </p>
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={() => choose("declined")}
              className="h-10 rounded-full border border-ink-900/20 px-4 text-sm font-semibold text-ink-800"
            >
              {t("decline")}
            </button>
            <button
              type="button"
              onClick={() => choose("accepted")}
              className="h-10 rounded-full bg-forest-700 px-4 text-sm font-semibold text-white"
            >
              {t("accept")}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
