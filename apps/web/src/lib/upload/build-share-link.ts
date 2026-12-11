export function buildShareLink(
  origin: string,
  transferId: string,
  keyFragment: string,
): string {
  return `${origin}/t/${encodeURIComponent(transferId)}#${keyFragment}`;
}
