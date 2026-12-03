const dateTimeFormatter = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
});

const dateFormatter = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" });

const numberFormatter = new Intl.NumberFormat("id-ID");

export function formatDateTime(value: string | null | undefined, fallback = "-") {
  if (!value) return fallback;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? fallback : dateTimeFormatter.format(date);
}

export function formatDate(value: string | null | undefined, fallback = "-") {
  if (!value) return fallback;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? fallback : dateFormatter.format(date);
}

export function formatNumber(value: number | null | undefined, fallback = "-") {
  return value === null || value === undefined ? fallback : numberFormatter.format(value);
}

/** "Budi Santoso" → "BS" */
export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}
