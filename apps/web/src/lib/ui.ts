export function toneClass(category: string) {
  const known = ["elektronike", "kompjutera", "veshje"];
  return known.includes(category) ? `tone-${category}` : "tone-default";
}

export const STATUS_LABELS: Record<string, string> = {
  pending: "Në pritje",
  paid: "Paguar",
  shipped: "Dërguar",
  cancelled: "Anuluar",
};

export const STATUS_BADGE: Record<string, string> = {
  pending: "badge-warn",
  paid: "badge-ok",
  shipped: "badge-brand",
  cancelled: "badge-bad",
};
