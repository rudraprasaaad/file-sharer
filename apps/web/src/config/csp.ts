interface CspOptions {
  readonly nonce: string;
  readonly isDev: boolean;
  readonly connectOrigins: readonly string[];
}

export function buildCsp({ nonce, isDev, connectOrigins }: CspOptions): string {
  const directives: Record<string, readonly string[]> = {
    "default-src": ["'self'"],
    "script-src": [
      "'self'",
      `'nonce-${nonce}'`,
      "'strict-dynamic'",
      ...(isDev ? ["'unsafe-eval'"] : []),
    ],
    "style-src": ["'self'", isDev ? "'unsafe-inline'" : `'nonce-${nonce}'`],

    "connect-src": ["'self'", ...connectOrigins],

    "img-src": ["'self'", "blob:", "data:"],
    "font-src": ["'self'"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
  };

  const entries = Object.entries(directives).map(([name, values]) =>
    [name, ...values].join(" "),
  );
  if (!isDev) entries.push("upgrade-insecure-requests");

  return entries.join("; ");
}
