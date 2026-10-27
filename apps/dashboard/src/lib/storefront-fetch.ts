import { notFound } from "next/navigation";
import { ApiError } from "@ordexe/shared/lib/https";

/**
 * Awaits a storefront fetch for a page's main content: a 404 from the API
 * renders the 404 page (with a 404 status); any other failure is rethrown, so
 * the error boundary shows "try again" with a 500 instead of telling shoppers
 * and search engines that the store does not exist during an outage.
 */
export async function orNotFound<T>(request: Promise<T>): Promise<T> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}
