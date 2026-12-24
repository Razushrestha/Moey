import Image from "next/image";
import logo from "../../../public/logo.png";

/** Association wordmark, sized by height so the artwork keeps its proportions. */
export function SiteLogo({
  size = 48,
  eager = false,
  alt = "Association Moey",
  onDark = false,
}: {
  size?: number;
  eager?: boolean;
  alt?: string;
  onDark?: boolean;
}) {
  const width = Math.round(size * 1.56);

  return (
    <Image
      src={logo}
      alt={alt}
      width={width}
      height={size}
      loading={eager ? "eager" : "lazy"}
      className={onDark ? "shrink-0 rounded-lg bg-sand-50 object-contain p-1.5" : "shrink-0 object-contain"}
      style={{ width, height: size }}
    />
  );
}
