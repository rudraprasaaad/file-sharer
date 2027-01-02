import { Hono, type MiddlewareHandler } from "hono";
import { bodyLimit } from "hono/body-limit";
import {
  createReportResponseSchema,
  createReportSchema,
} from "@file-sharer/shared";
import type { ReportService } from "../services/report-service";
import type { AppEnv } from "./app-env";
import { parseBody } from "./parse-body";
import { respond } from "./respond";

const MAX_BODY_BYTES = 8 * 1024;

export function createReportRoutes(
  service: ReportService,
  limit: MiddlewareHandler<AppEnv>,
): Hono<AppEnv> {
  const routes = new Hono<AppEnv>();

  routes.post(
    "/",
    limit,
    bodyLimit({
      maxSize: MAX_BODY_BYTES,
      onError: (c) =>
        c.json(
          {
            error: "payload_too_large",
            message: "Body too large",
          },
          413,
        ),
    }),
    async (c) => {
      const input = await parseBody(c, createReportSchema);
      await service.create(input);
      return respond(c, createReportResponseSchema, { received: true }, 202);
    },
  );

  return routes;
}
