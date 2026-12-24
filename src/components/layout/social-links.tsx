const SOCIAL_LINKS = [
  { key: "facebook", href: "https://www.facebook.com/asso.moey/" },
  { key: "instagram", href: "https://www.instagram.com/associationmoey/" },
  { key: "youtube", href: "https://www.youtube.com/@AssociationMoeyLenaQuenard" },
] as const;

export function SocialLinks({
  labels,
  tone = "dark",
  compact = false,
}: {
  labels: { facebook: string; instagram: string; youtube: string };
  tone?: "light" | "dark";
  compact?: boolean;
}) {
  const linkClass =
    tone === "dark"
      ? "border-white/20 bg-white/5 text-white hover:border-white/50 hover:bg-white/10 focus-visible:outline-white"
      : "border-ink-900/15 bg-white/70 text-ink-800 hover:border-ink-900/30 hover:bg-sand-100 focus-visible:outline-ink-900";

  return (
    <div className={`flex items-center ${compact ? "gap-1.5" : "flex-wrap gap-3"}`}>
      {SOCIAL_LINKS.map((item) => (
        <a
          key={item.key}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={labels[item.key]}
          className={`inline-flex items-center justify-center rounded-full border transition-colors ${compact ? "size-9" : "size-11"} ${linkClass}`}
        >
          {item.key === "facebook" ? <FacebookIcon compact={compact} /> : null}
          {item.key === "instagram" ? <InstagramIcon compact={compact} /> : null}
          {item.key === "youtube" ? <YoutubeIcon compact={compact} /> : null}
        </a>
      ))}
    </div>
  );
}

function FacebookIcon({ compact }: { compact: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`${compact ? "size-4" : "size-5"} fill-current`}>
      <path d="M14.5 8.5V6.8c0-.7.5-1.3 1.2-1.3H17V3h-2.1C12.7 3 11 4.7 11 6.8v1.7H9v2.7h2V21h3.5v-9.8h2.3l.4-2.7h-2.7Z" />
    </svg>
  );
}

function InstagramIcon({ compact }: { compact: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`${compact ? "size-4" : "size-5"} fill-current`}>
      <path d="M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V8a3 3 0 0 0-3-3H8Zm9.2 1.3a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2ZM12 8.2A3.8 3.8 0 1 1 8.2 12 3.8 3.8 0 0 1 12 8.2Zm0 2A1.8 1.8 0 1 0 13.8 12 1.8 1.8 0 0 0 12 10.2Z" />
    </svg>
  );
}

function YoutubeIcon({ compact }: { compact: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`${compact ? "size-4" : "size-5"} fill-current`}>
      <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 5 12 5 12 5s-6 0-7.7.3A2.7 2.7 0 0 0 2.4 7.2 28 28 0 0 0 2 12a28 28 0 0 0 .4 4.8 2.7 2.7 0 0 0 1.9 1.9C6 19 12 19 12 19s6 0 7.7-.3a2.7 2.7 0 0 0 1.9-1.9A28 28 0 0 0 22 12a28 28 0 0 0-.4-4.8ZM10 15.2V8.8L15.5 12 10 15.2Z" />
    </svg>
  );
}
