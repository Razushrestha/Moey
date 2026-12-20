"use client";

import { useState } from "react";

export function CopyIbanButton({ iban, label, copied, failed }: {
  iban: string;
  label: string;
  copied: string;
  failed: string;
}) {
  const [message, setMessage] = useState("");

  async function copyIban() {
    try {
      await navigator.clipboard.writeText(iban.replace(/\s+/g, ""));
      setMessage(copied);
    } catch {
      setMessage(failed);
    }
  }

  return (
    <div>
      <button type="button" onClick={copyIban} className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-forest-700 bg-white px-4 text-sm font-semibold text-forest-700 transition-colors hover:bg-forest-100">
        {label}
      </button>
      <p role="status" className={message ? "mt-2 text-sm text-ink-700" : "sr-only"}>{message}</p>
    </div>
  );
}
