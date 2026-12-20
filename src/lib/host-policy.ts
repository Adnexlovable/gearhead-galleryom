export const CANONICAL_HOST = "www.gearheadrc.store";
export const CANONICAL_ORIGIN = `https://${CANONICAL_HOST}`;

export function requestHostname(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-host");
  const raw = (forwarded ?? request.headers.get("host") ?? new URL(request.url).host)
    .split(",")[0]
    .trim();
  return raw.split(":")[0].toLowerCase();
}

/** Permanent apex → www redirect. Other hosts are left for the app to answer. */
export function apexRedirect(request: Request): Response | null {
  if (requestHostname(request) !== "gearheadrc.store") return null;
  const url = new URL(request.url);
  const destination = new URL(`${url.pathname}${url.search}`, `${CANONICAL_ORIGIN}/`);
  const status = request.method === "GET" || request.method === "HEAD" ? 301 : 308;
  return new Response(null, {
    status,
    headers: {
      Location: destination.href,
      "Cache-Control": "public, max-age=86400",
    },
  });
}

export function isIndexableHost(hostname: string): boolean {
  return hostname === CANONICAL_HOST;
}

/**
 * Preview and duplicate hosts (for example gearhead-galleryom.vercel.app) stay
 * reachable but must not be indexed. Local development is left alone.
 */
export function withHostRobots(request: Request, response: Response): Response {
  const hostname = requestHostname(request);
  if (
    isIndexableHost(hostname) ||
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "[::1]"
  ) {
    return withPrivateRouteRobots(request, response);
  }
  const headers = new Headers(response.headers);
  if (!headers.has("X-Robots-Tag")) headers.set("X-Robots-Tag", "noindex, nofollow");
  return withPrivateRouteRobots(
    request,
    new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    }),
  );
}

/** Owner pages stay out of search even on the public host. */
export function withPrivateRouteRobots(request: Request, response: Response): Response {
  const path = new URL(request.url).pathname;
  const privateRoute =
    path === "/admin" ||
    path.startsWith("/admin/") ||
    path === "/auth" ||
    path === "/app" ||
    path === "/reset-password";
  if (!privateRoute) return response;
  const headers = new Headers(response.headers);
  headers.set("X-Robots-Tag", "noindex, nofollow");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
