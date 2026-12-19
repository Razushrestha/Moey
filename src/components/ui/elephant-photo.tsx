import Image from "next/image";
import { PhotoPlaceholder } from "@/components/ui/photo-placeholder";

/**
 * Elephant portrait. Falls back to the marked placeholder until the
 * association supplies a photo.
 */
export function ElephantPhoto({
  src,
  alt,
  placeholder,
  className,
  sizes = "(max-width: 640px) 100vw, 50vw",
}: {
  src?: string;
  alt: string;
  placeholder: string;
  className?: string;
  sizes?: string;
}) {
  if (!src) {
    return <PhotoPlaceholder label={placeholder} className={className} />;
  }

  return (
    <div className={`relative overflow-hidden ${className ?? ""}`}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        className="object-cover object-center"
      />
    </div>
  );
}
