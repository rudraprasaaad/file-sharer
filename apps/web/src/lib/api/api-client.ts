import {
  completeTransferResponseSchema,
  CreateTransferInput,
  createTransferResponseSchema,
} from "@file-sharer/shared";
import z from "zod";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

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

async function request<S extends z.ZodType>(
  path: string,
  init: RequestInit,
  schema: S,
): Promise<z.infer<S>> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, init);
  } catch (cause) {
    if (init.signal?.aborted) throw cause;
    throw new ApiError(0, "network", "Could not reach the server", cause);
  }

  const text = await response.text();
  let body: unknown;

  try {
    body = text === "" ? undefined : JSON.parse(text);
  } catch {
    body = undefined;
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
      "The server sent an  unexpected response",
      parsed.error.issues,
    );
  }

  return parsed.data;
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
