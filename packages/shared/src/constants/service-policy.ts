export const RATE_LIMITS = {
  createTransfer: { limit: 20, windowMs: 60 * 60 * 1000 },
  createReport: { limit: 5, windowMs: 60 * 60 * 1000 },
  otherRequests: { limit: 120, windowMs: 60 * 1000 },
} as const;

export const PASSWORD_ATTEMPTS_PER_WINDOW = 10;
export const PASSWORD_LOCK_SECONDS = 15 * 60;

export const MAX_REPORTS_PER_TRANSFER = 20;

export const UPLOAD_URL_TTL_SECONDS = 60 * 60;
