import { z } from "zod";

const schema = z.object({
  apiUrl: z.url(),
  storageUrl: z.url(),
});

const parsed = schema.safeParse({
  apiUrl: process.env.NEXT_PUBLIC_API_URL,
  storageUrl: process.env.NEXT_PUBLIC_STORAGE_ORIGIN,
});

if (!parsed.success) {
  const names = parsed.error.issues.map((issue) => issue.path.join("."));
  throw new Error(`Invalid public environment config: ${names.join(", ")}`);
}

export const publicEnv = {
  apiOrigin: new URL(parsed.data.apiUrl).origin,
  storageOrigin: new URL(parsed.data.storageUrl).origin,
} as const;
