import type { Context } from "hono";
import { routePath } from "hono/route";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import type { z } from "zod";
import { ResponseContractError } from "../domain/errors";

export function respond(
  c: Context,
  schema: z.ZodType,
  data: unknown,
  status: ContentfulStatusCode = 200,
): Response {
  const wire: unknown = JSON.parse(JSON.stringify(data));
  const result = schema.safeParse(wire);

  if (!result.success) {
    throw new ResponseContractError(
      `${c.req.method} ${routePath(c)}`,
      result.error.issues,
    );
  }

  c.header("Content-Type", "application/json; charset=utf-8");
  return c.body(JSON.stringify(result.data), status);
}
