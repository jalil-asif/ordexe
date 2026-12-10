"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Milliseconds after the page opened. Two tries and then it stops: a short
// blip is mended, and an outage is not hit again and again by every open tab.
const RETRY_AFTER = [3000, 10000];

/**
 * Stands where the header goes while the API is down. The layout is not drawn
 * again on its own when the shopper moves between pages, so without this a
 * header lost to a blip stays lost until a reload. Once the header is back the
 * layout stops drawing this, and the tries that are left are cancelled.
 */
export function HeaderRetry() {
  const router = useRouter();

  useEffect(() => {
    const timers = RETRY_AFTER.map((ms) => setTimeout(() => router.refresh(), ms));
    return () => timers.forEach(clearTimeout);
  }, [router]);

  return null;
}
