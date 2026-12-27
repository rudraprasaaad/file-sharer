import { siteConfig } from "@/config/site";

function firstValue(header: string | null): string | undefined {
  return header?.split(",")[0]?.trim() || undefined;
}

// Behind a proxy, request.url holds the internal address, so the public origin
// has to come from the forwarded headers.
function publicOrigin(request: Request): string {
  const url = new URL(request.url);
  const host =
    firstValue(request.headers.get("x-forwarded-host")) ??
    request.headers.get("host") ??
    url.host;
  const protocol =
    firstValue(request.headers.get("x-forwarded-proto")) ??
    url.protocol.slice(0, -1);
  return `${protocol}://${host}`;
}

export function GET(request: Request): Response {
  const origin = publicOrigin(request);
  const lines = [
    `Contact: mailto:${siteConfig.contactEmail}`,
    "Expires: 2027-12-01T00:00:00.000Z",
    "Preferred-Languages: en",
    `Policy: ${origin}/security#report`,
    `Canonical: ${origin}/.well-known/security.txt`,
  ];

  return new Response(`${lines.join("\n")}\n`, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
