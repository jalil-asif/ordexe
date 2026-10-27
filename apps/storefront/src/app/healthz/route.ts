/** Liveness check for the container (served on every host; see proxy.ts). */
export function GET() {
  return new Response("ok", {
    headers: { "Cache-Control": "no-store", "Content-Type": "text/plain" },
  });
}
