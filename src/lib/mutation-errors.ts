import { toast } from "sonner";
import { isSignedOutError } from "@/hooks/use-auth";

/**
 * Default onError for dashboard actions that have no error UI of their own,
 * so a failure (no permission, conflict, outage) is never silent. An expired
 * session is skipped: QueryProvider sends the user to sign in.
 */
export function toastMutationError(error: Error) {
  if (isSignedOutError(error)) return;
  toast.error(error.message || "Something went wrong. Please try again.");
}
