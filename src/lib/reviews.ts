import type { Review } from "@/types";

export function ratingFor(
  reviews: Review[],
  itemId: string
): { average: number; count: number } {
  const own = reviews.filter((r) => r.itemId === itemId);
  if (own.length === 0) return { average: 0, count: 0 };
  const sum = own.reduce((s, r) => s + r.rating, 0);
  return { average: Math.round((sum / own.length) * 10) / 10, count: own.length };
}

export function recentComments(reviews: Review[], itemId: string, limit = 3): Review[] {
  return reviews
    .filter((r) => r.itemId === itemId && r.comment && r.comment.trim() !== "")
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, limit);
}
