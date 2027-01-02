import { publicEnv } from "@/config/public-env";
import {
  completeTransferResponseSchema,
  type CreateReportInput,
  createReportResponseSchema,
  CreateTransferInput,
  createTransferResponseSchema,
  downloadUrlsResponseSchema,
  openTransferResponseSchema,
  publicInfoResponseSchema,
} from "@file-sharer/shared";
import z from "zod";

const transferPath = (id: string) => `/transfers/${encodeURIComponent(id)}`;

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

async function readJsonBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (text === "") return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

async function request<S extends z.ZodType>(
  path: string,
  init: RequestInit,
  schema: S,
): Promise<z.infer<S>> {
  let response: Response;
  let body: unknown;
  try {
    response = await fetch(`${publicEnv.apiOrigin}${path}`, init);
    body = await readJsonBody(response);
  } catch (cause) {
    if (init.signal?.aborted) throw cause;
    throw new ApiError(0, "network", "Could not reach the server", cause);
  }

  if (!response.ok) {
    const code =
      isRecord(body) && typeof body.error === "string" ? body.error : "unknown";
    const message =
      isRecord(body) && typeof body.message === "string"
        ? body.message
        : `Request failed with status ${response.status}`;

    throw new ApiError(response.status, code, message, body);
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new ApiError(
      response.status,
      "bad_response",
      "The server sent an unexpected response",
      parsed.error.issues,
    );
  }

  return parsed.data;
}

export function getTransferInfo(transferId: string, signal?: AbortSignal) {
  return request(
    transferPath(transferId),
    {
      method: "GET",
      signal,
    },
    publicInfoResponseSchema,
  );
}

export function openTransfer(
  transferId: string,
  password: string | undefined,
  signal?: AbortSignal,
) {
  return request(
    `${transferPath(transferId)}/access`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
      signal,
    },
    openTransferResponseSchema,
  );
}

export function createTransfer(
  input: CreateTransferInput,
  signal?: AbortSignal,
) {
  return request(
    "/transfers",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
      signal,
    },
    createTransferResponseSchema,
  );
}

export function completeTransfer(transferId: string, signal?: AbortSignal) {
  return request(
    `/transfers/${encodeURIComponent(transferId)}/complete`,
    {
      method: "POST",
      signal,
    },
    completeTransferResponseSchema,
  );
}

export function createReport(input: CreateReportInput, signal?: AbortSignal) {
  return request(
    "/reports",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
      signal,
    },
    createReportResponseSchema,
  );
}

export function getDownloadUrls(
  transferId: string,
  fileId: string,
  password: string | undefined,
  signal?: AbortSignal,
) {
  return request(
    `${transferPath(transferId)}/files/${encodeURIComponent(fileId)}/download-urls`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        password,
      }),
      signal,
    },
    downloadUrlsResponseSchema,
  );
}
