// Treat times without an explicit offset as UTC, regardless of the build machine.
export function timestamp(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/.test(value)) return NaN;
  const iso = value.replace(" ", "T");
  return Date.parse(iso.length === 10 || /(Z|[+-]\d{2}:?\d{2})$/.test(iso) ? iso : iso + "Z");
}

export function elapsed(from: string, to: string, usage: "step" | "resolution" = "step") {
  const ms = timestamp(to) - timestamp(from);
  if (!Number.isFinite(ms) || ms < 0) return;
  if (ms === 0) {
    if (usage === "resolution") return "on the same day";
    return from.length === 10 ? "Same day" : "Same time";
  }
  if (ms < 60_000) return usage === "resolution" ? "in under a minute" : "Less than a minute later";
  const minutes = Math.floor(ms / 60_000);
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor(minutes / 60) % 24;
  const count = (n: number, unit: string) => n ? n + " " + unit + (n === 1 ? "" : "s") : "";
  const parts = [count(days, "day"), count(hours, "hour"), !days && count(minutes % 60, "minute")];
  const duration = parts.filter(Boolean).join(" ");
  return usage === "resolution" ? "in " + duration : duration + " later";
}
