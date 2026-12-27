import type { Server } from "bun";
import type { ClientIpResolver } from "./rate-limit";

export function createClientIpResolver(header: string | undefined): ClientIpResolver {
  return (c) => {
    if (header) return c.req.header(header)?.trim() || "unknown";
    const server = c.env as Server<unknown> | undefined;
    return server?.requestIP(c.req.raw)?.address ?? "unknown";
  };
}
