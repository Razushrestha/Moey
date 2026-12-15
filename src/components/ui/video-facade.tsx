"use client";

import { useState } from "react";

/** Builds a privacy-friendly embed URL (YouTube nocookie) when possible. */
function getEmbedUrl(url: string): string | null {
  const match = url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{6,})/,
  );
  if (match) {
    return `https://www.youtube-nocookie.com/embed/${match[1]}`;
  }
  return null;
}

/**
 * Video loads ONLY on click (spec §10): until then, no iframe, no video
 * request — just a lightweight placeholder button.
 */
export function VideoFacade({
  url,
  title,
  playLabel,
  placeholderLabel,
}: {
  url: string;
  title: string;
  playLabel: string;
  placeholderLabel: string;
}) {
  const [load, setLoad] = useState(false);
  const embedUrl = getEmbedUrl(url);

  if (load) {
    return (
      <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
        {embedUrl ? (
          <iframe
            src={embedUrl}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full border-0"
          />
        ) : (
          // Direct video file (e.g. mp4 hosted on Cloudinary)
          <video src={url} title={title} controls className="h-full w-full" />
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setLoad(true)}
      aria-label={playLabel}
      className="group flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-ink-900/20 bg-sand-100 text-ink-700 transition-colors hover:bg-sand-200"
    >
      <span
        aria-hidden="true"
        className="flex h-14 w-14 items-center justify-center rounded-full bg-forest-700 text-white transition-colors group-hover:bg-forest-800"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M8 5v14l11-7z" />
        </svg>
      </span>
      <span className="max-w-[32ch] px-4 text-center text-sm">
        {placeholderLabel}
      </span>
    </button>
  );
}
