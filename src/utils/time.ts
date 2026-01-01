export function getRoundedExpiryTime(expiryDate: string | Date | number): string {
  const now = Date.now();
  const expiryTime = new Date(expiryDate).getTime();
  const diffMs = expiryTime - now;

  if (diffMs <= 0) return "expired";

  const diffMinutes = Math.round(diffMs / (1000 * 60));
  const diffHours = Math.round(diffMs / (1000 * 60 * 60));

  if (diffMinutes < 60) {
    return `${diffMinutes} minute${diffMinutes > 1 ? 's' : ''}`;
  }
  return `${diffHours} hour${diffHours > 1 ? 's' : ''}`;
}
