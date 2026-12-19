"use client";

import { useId, useState } from "react";

const mapUrl = "https://www.google.com/maps?cid=4238411093361444897";
// The sanctuary's existing Google Maps embed uses the same place CID.
const embedUrl = "https://www.google.com/maps/embed?pb=%211m14%211m8%211m3%211d4858.054240113188%212d84.5222661%213d27.5786663%213m2%211i1024%212i768%214f13.1%213m3%211m2%211s0x3994f5263a917dd7%3A0x3ad1dc6eefe24821%212sElephant%20Peace%20Sanctuary%215e1%213m2%211sen%212sch%214v1746794543607%215m2%211sen%212sch";

export function SanctuaryMap({
  title,
  showLabel,
  hideLabel,
  directionsLabel,
}: {
  title: string;
  showLabel: string;
  hideLabel: string;
  directionsLabel: string;
}) {
  const [shown, setShown] = useState(false);
  const mapId = useId();

  return (
    <div className="text-center">
      <div className="overflow-hidden rounded-xl border border-sand-200 bg-sand-50 focus-within:ring-2 focus-within:ring-forest-700">
        <button
          type="button"
          aria-expanded={shown}
          aria-controls={mapId}
          onClick={() => setShown((value) => !value)}
          className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 px-3 py-2.5 text-sm font-semibold text-forest-700 transition-colors hover:bg-sand-100"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="size-5 shrink-0">
            <path d="M19 10c0 5-7 11-7 11s-7-6-7-11a7 7 0 1 1 14 0Z" />
            <circle cx="12" cy="10" r="2.5" />
          </svg>
          {shown ? hideLabel : showLabel}
        </button>
        <div id={mapId} hidden={!shown}>
          {shown && (
            <iframe
              src={embedUrl}
              title={title}
              referrerPolicy="no-referrer"
              allowFullScreen
              className="block h-56 w-full border-0 border-t border-sand-200"
            />
          )}
        </div>
      </div>
      <a
        href={mapUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-1 inline-flex min-h-11 items-center gap-2 px-2 text-sm font-semibold text-forest-700 underline-offset-4 hover:underline"
      >
        {directionsLabel} <span aria-hidden="true">↗</span>
      </a>
    </div>
  );
}
