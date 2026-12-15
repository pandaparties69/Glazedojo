export function timeAgo(iso: string, now = Date.now()): string {
  const h = (now - Date.parse(iso)) / 3600e3;
  if (h < 1) return `${Math.max(1, Math.round(h * 60))}m ago`;
  if (h < 24) return `${Math.round(h)}h ago`;
  return `${Math.round(h / 24)}d ago`;
}
