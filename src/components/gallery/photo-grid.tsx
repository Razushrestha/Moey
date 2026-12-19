"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { type MouseEvent, useEffect, useId, useRef, useState } from "react";

export type GalleryPhoto = {
  src: string;
  alt: string;
  caption?: string;
};

const viewerButton = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/35 px-4 text-sm font-medium text-white hover:bg-white/10 focus-visible:outline-white";

export function PhotoGrid({ photos, featured = false }: { photos: GalleryPhoto[]; featured?: boolean }) {
  const t = useTranslations("GalleryPage.viewer");
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLAnchorElement>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const active = selected === null ? null : photos[selected];
  const isOpen = selected !== null;

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [isOpen]);

  function open(event: MouseEvent<HTMLAnchorElement>, index: number) {
    const viewer = dialog.current;
    if (!viewer || typeof viewer.showModal !== "function" ||
        event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) {
      return;
    }
    event.preventDefault();
    trigger.current = event.currentTarget;
    setSelected(index);
    viewer.showModal();
  }

  function move(offset: number) {
    setSelected((index) => index === null ? null : (index + offset + photos.length) % photos.length);
  }

  return (
    <>
      <ul className={`grid ${featured ? "gap-4 sm:grid-cols-2 lg:grid-cols-4" : "grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4"}`}>
        {photos.map((photo, index) => {
          const prominent = featured && index < 2;
          return (
            <li key={photo.src} className={prominent ? "lg:col-span-2" : undefined}>
              <figure className="h-full overflow-hidden rounded-xl border border-sand-200 bg-white sm:rounded-2xl">
                <a
                  href={photo.src}
                  aria-label={t("open", { label: photo.caption || photo.alt })}
                  onClick={(event) => open(event, index)}
                  className={`group relative block overflow-hidden bg-sand-100 focus-visible:z-10 focus-visible:outline-offset-[-4px] ${prominent ? "aspect-[8/5]" : "aspect-[4/3]"}`}
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes={
                      prominent ? "(min-width: 76rem) 36rem, (min-width: 40rem) 50vw, 100vw"
                        : featured ? "(min-width: 76rem) 18rem, (min-width: 64rem) 25vw, (min-width: 40rem) 50vw, 100vw"
                          : "(min-width: 76rem) 18rem, (min-width: 64rem) 25vw, (min-width: 40rem) 33vw, 50vw"
                    }
                    className={`${featured ? "object-cover" : "object-contain"} motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.035]`}
                  />
                  <span aria-hidden="true" className="absolute right-2 bottom-2 grid size-8 place-items-center rounded-full bg-black/70 text-white sm:right-3 sm:bottom-3">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 4h6v6M20 4l-6 6M10 20H4v-6m0 6 6-6" />
                    </svg>
                  </span>
                </a>
                {photo.caption && <figcaption className="px-3 py-3 text-center text-sm font-medium text-forest-900 sm:px-4">{photo.caption}</figcaption>}
              </figure>
            </li>
          );
        })}
      </ul>

      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onClose={() => {
          setSelected(null);
          trigger.current?.focus({ preventScroll: true });
        }}
        onKeyDown={(event) => {
          if (photos.length < 2 || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
          event.preventDefault();
          move(event.key === "ArrowRight" ? 1 : -1);
        }}
        className="fixed inset-0 m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-5xl overflow-y-auto overscroll-contain rounded-2xl bg-forest-900 text-white shadow-2xl backdrop:bg-black/80"
      >
        <div className="flex items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <h2 id={titleId} className="font-serif text-xl">{t("title")}</h2>
          <button type="button" className={viewerButton} onClick={() => dialog.current?.close()}>
            {t("close")} <span aria-hidden="true">×</span>
          </button>
        </div>
        {active && selected !== null && (
          <>
            <figure className="text-center">
              <div className="relative h-[min(60dvh,40rem)] bg-black/40">
                <Image key={active.src} src={active.src} alt={active.alt} fill sizes="(min-width: 66rem) 64rem, 100vw" loading="eager" className="object-contain" />
              </div>
              {active.caption && <figcaption className="px-4 pt-3 text-sm text-sand-50">{active.caption}</figcaption>}
            </figure>
            <div className="flex items-center justify-center gap-2 px-3 py-3 sm:gap-4">
              {photos.length > 1 && <button type="button" aria-label={t("previous")} className={viewerButton} onClick={() => move(-1)}>←</button>}
              <p aria-live="polite" className="text-sm tabular-nums text-sand-50">
                {t("position", { current: selected + 1, total: photos.length })}
                <span className="sr-only">: {active.caption || active.alt}</span>
              </p>
              {photos.length > 1 && <button type="button" aria-label={t("next")} className={viewerButton} onClick={() => move(1)}>→</button>}
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
