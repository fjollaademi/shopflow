export function toneClass(category: string) {
  const known = ["electronics", "computers", "fashion"];
  return known.includes(category) ? `tone-${category}` : "tone-default";
}

export const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  paid: "Paid",
  shipped: "Shipped",
  cancelled: "Cancelled",
};

export const STATUS_BADGE: Record<string, string> = {
  pending: "badge-warn",
  paid: "badge-ok",
  shipped: "badge-brand",
  cancelled: "badge-bad",
};
