import type { QueryClient } from "@tanstack/react-query";
import { logout } from "@/services/auth.service";
import { ROUTES } from "./routes";

let signingOut = false;

/**
 * Signs the user out on this device: the API clears the session cookie
 * (it is httpOnly, so only the API can), the old session's cache is
 * dropped, and a full page load to sign-in follows. `callbackUrl` brings
 * the user back there after signing in again.
 */
export async function signOut(
  queryClient: QueryClient,
  callbackUrl?: string,
): Promise<void> {
  if (signingOut) return;
  signingOut = true;

  // Even when the API can't be reached, this session ends here.
  await logout().catch(() => undefined);
  queryClient.clear();

  const query =
    callbackUrl && callbackUrl !== ROUTES.DEFAULT_AUTHENTICATED
      ? `?callbackUrl=${encodeURIComponent(callbackUrl)}`
      : "";
  // A full page load on purpose: it drops every in-memory state of the old
  // session, and the proxy re-checks the cookie on the way in.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign(`${ROUTES.SIGNIN}${query}`);
}
