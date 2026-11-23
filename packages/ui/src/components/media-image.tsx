import Image, { type ImageProps } from "next/image";

// The host next.config's images.remotePatterns lets the optimizer fetch.
const OPTIMIZED_ORIGIN = "https://media.ordexe.app/";

/**
 * next/image for a merchant's image. Uploads are optimized; an image linked
 * from another host (a CSV import, a pasted URL) loads as it is, since the
 * optimizer refuses hosts it is not configured for.
 */
export function MediaImage(props: ImageProps) {
  const linked =
    typeof props.src === "string" &&
    /^https?:/.test(props.src) &&
    !props.src.startsWith(OPTIMIZED_ORIGIN);
  return <Image {...props} unoptimized={props.unoptimized || linked} />;
}
