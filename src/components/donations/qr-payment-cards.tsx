"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState } from "react";

const paypalUrl = "https://www.paypal.com/qrcodes/managed/73b767a6-acfd-463d-9ef3-2c22bded8a71?utm_source=hawk_quick_link";

type QrMethod = "paypal" | "twint";

const methods = {
  paypal: {
    title: "PayPal",
    image: "/donate-paypal.png",
    size: 225,
  },
  twint: {
    title: "TWINT",
    image: "/donate-twint.png",
    size: 345,
  },
} as const;

export function QrPaymentCards() {
  const t = useTranslations("DonatePage.otherWays");
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [selected, setSelected] = useState<QrMethod | null>(null);
  const active = selected ? methods[selected] : null;
  const isOpen = selected !== null;

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [isOpen]);

  function open(method: QrMethod, button: HTMLButtonElement) {
    const viewer = dialog.current;
    if (!viewer || typeof viewer.showModal !== "function") return;
    trigger.current = button;
    setSelected(method);
    viewer.showModal();
  }

  return (
    <>
      <div className="grid auto-rows-fr gap-4 sm:grid-cols-2 sm:gap-5">
        <QrCard
          id="paypal-qr-title"
          title="PayPal"
          badge={t("paypalBadge")}
          description={t("paypalScan")}
          buttonLabel={t("paypalButton")}
          onOpen={(button) => open("paypal", button)}
        />
        <QrCard
          id="twint-qr-title"
          title="TWINT"
          badge={t("twintBadge")}
          description={t("twintScan")}
          buttonLabel={t("twintButton")}
          onOpen={(button) => open("twint", button)}
        />
      </div>

      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onClose={() => {
          setSelected(null);
          trigger.current?.focus({ preventScroll: true });
        }}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close();
        }}
        className="fixed inset-0 m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-lg overflow-y-auto overscroll-contain rounded-2xl bg-white p-0 text-center shadow-2xl backdrop:bg-black/80"
      >
        {active && selected && (
          <div className="px-5 py-5 sm:px-7 sm:py-6">
            <div className="flex items-center justify-between gap-3">
              <h2 id={titleId} className="font-serif text-2xl text-forest-900">{active.title}</h2>
              <button
                type="button"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-forest-700 px-4 text-sm font-semibold text-forest-700 hover:bg-forest-50"
                onClick={() => dialog.current?.close()}
              >
                {t("closeQr")} <span aria-hidden="true">×</span>
              </button>
            </div>
            <p className="mx-auto mt-3 max-w-sm text-pretty leading-relaxed text-ink-700">
              {selected === "paypal" ? t("paypalScan") : t("twintScan")}
            </p>
            <div className="mt-5 grid place-items-center">
              <Image
                key={active.image}
                src={active.image}
                alt={selected === "paypal" ? t("paypalAlt") : t("twintAlt")}
                width={active.size}
                height={active.size}
                loading="eager"
                unoptimized
                className="h-auto w-[min(18rem,72vw)] max-w-full rounded-xl border border-sand-200 bg-white motion-safe:animate-[qr-zoom_180ms_ease-out]"
              />
            </div>
            {selected === "paypal" ? (
              <a
                href={paypalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-forest-700 px-5 text-sm font-semibold text-forest-700 transition-colors hover:bg-forest-50"
              >
                {t("paypalLink")} <span aria-hidden="true">↗</span>
              </a>
            ) : (
              <p className="mt-5 flex min-h-11 items-center justify-center text-sm text-ink-700">{t("twintNote")}</p>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}

function QrCard({ id, title, badge, description, buttonLabel, onOpen }: {
  id: string;
  title: string;
  badge: string;
  description: string;
  buttonLabel: string;
  onOpen: (button: HTMLButtonElement) => void;
}) {
  return (
    <section aria-labelledby={id} className="flex min-w-0 flex-col items-center rounded-2xl border border-sand-200 bg-white p-5 text-center sm:p-7">
      <p className="rounded-full bg-forest-50 px-3 py-1 text-xs font-semibold tracking-wide text-forest-700">{badge}</p>
      <h3 id={id} className="mt-3 font-serif text-2xl text-forest-900 sm:text-3xl">{title}</h3>
      <p className="mt-2 max-w-xs flex-1 text-sm text-pretty leading-relaxed text-ink-700">{description}</p>
      <button
        type="button"
        aria-haspopup="dialog"
        className="mt-5 inline-flex min-h-12 min-w-40 items-center justify-center rounded-full bg-forest-700 px-6 text-sm font-semibold text-white transition-colors hover:bg-forest-800"
        onClick={(event) => onOpen(event.currentTarget)}
      >
        {buttonLabel}
      </button>
    </section>
  );
}
