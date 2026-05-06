/**
 * Normalize hotel "star category" (1–5) from API/sandbox quirks.
 * Some sources return 25 meaning 2.5, or values > 5 by mistake.
 */
export function normalizeCategoryStarCount(raw) {
  let n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return null;

  if (n > 5 && n <= 50) {
    n = n / 10;
  }

  if (n > 5) {
    n = 5;
  }

  const rounded = Math.round(n);
  return Math.min(5, Math.max(1, rounded));
}

/**
 * Guest / review score for display (typically 0–5 or 0–10).
 * Returns { value, outOf } for labels like "4.3 / 5".
 */
export function normalizeGuestScore(raw) {
  let n = Number(raw);
  if (!Number.isFinite(n) || n < 0) return null;

  if (n > 5 && n <= 10) {
    return { value: Number((n / 2).toFixed(1)), outOf: 5 };
  }

  if (n > 10 && n <= 100) {
    return { value: Number((n / 20).toFixed(1)), outOf: 5 };
  }

  if (n > 5) {
    n = 5;
  }

  return { value: Number(n.toFixed(1)), outOf: 5 };
}
