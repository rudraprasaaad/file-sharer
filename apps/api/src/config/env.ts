import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  R2_ACCOUNT_ID: z.string().min(1),
  R2_ACCESS_KEY_ID: z.string().min(1),
  R2_SECRET_ACCESS_KEY: z.string().min(1),
  R2_BUCKET_NAME: z.string().min(1),
  PORT: z.coerce.number().int().positive().default(4000),
  WEB_ORIGIN: z.url().default("http://localhost:3000"),
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
  CLEANUP_INTERVAL_SECONDS: z.coerce.number().int().positive().default(300),
  STORAGE_CAP_BYTES: z.coerce.number().int().positive().default(8_000_000_000),
  CLIENT_IP_HEADER: z.string().trim().optional(),
});

export type Env = z.infer<typeof envSchema>;

const databaseEnvSchema = envSchema.pick({ DATABASE_URL: true });

type EnvSource = Record<string, string | undefined>;

export function loadEnv(source: EnvSource = process.env): Env {
  return parseEnv(envSchema, source);
}

export function loadDatabaseEnv(
  source: EnvSource = process.env,
): z.infer<typeof databaseEnvSchema> {
  return parseEnv(databaseEnvSchema, source);
}

function parseEnv<S extends z.ZodType>(
  schema: S,
  source: EnvSource,
): z.infer<S> {
  const result = schema.safeParse(source);

  if (!result.success) {
    const lines = result.error.issues.map(
      (issue) => `  - ${issue.path.join(".")}: ${issue.message}`,
    );
    throw new Error(`Invalid environment:\n${lines.join("\n")}`);
  }

  return result.data;
}
