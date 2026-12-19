import Image from "next/image";

/** Association paw emblem. The source PNG is transparent around the mark. */
export function SiteLogo({
  size = 48,
  eager = false,
  alt = "Association Moey",
}: {
  size?: number;
  eager?: boolean;
  alt?: string;
}) {
  return (
    <Image
      src="/logo.png"
      alt={alt}
      width={size}
      height={size}
      loading={eager ? "eager" : "lazy"}
      className="object-contain"
      style={{ width: size, height: size }}
    />
  );
}
