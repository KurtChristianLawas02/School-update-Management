/**
 * Calendar-only dates (YYYY-MM-DD) must not use `new Date("YYYY-MM-DD")` — that is parsed as UTC
 * and shifts to the previous local day in many timezones. Use local component parsing instead.
 */

/**
 * @param {string|undefined|null} dateStr
 * @returns {Date|null}
 */
export function parseLocalDate(dateStr) {
  if (dateStr == null || typeof dateStr !== "string") return null;
  const dateOnly = dateStr.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOnly)) return null;
  const [y, m, d] = dateOnly.split("-").map(Number);
  if (!y || !m || !d) return null;
  const dt = new Date(y, m - 1, d);
  return Number.isNaN(dt.getTime()) ? null : dt;
}

/**
 * @param {Date} date
 * @returns {string} YYYY-MM-DD in local time
 */
export function toLocalDateString(date) {
  if (!date || !(date instanceof Date)) return "";
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * @returns {string} Today's calendar date YYYY-MM-DD in local time
 */
export function todayLocalYmd() {
  return toLocalDateString(new Date());
}

/**
 * Format an event `date` field for display (handles YYYY-MM-DD safely).
 * @param {string|undefined|null} dateStr
 * @returns {string}
 */
export function formatEventDateEnUS(dateStr) {
  const d = parseLocalDate(dateStr);
  if (d) {
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }
  const fb = new Date(dateStr);
  if (Number.isNaN(fb.getTime())) return "";
  return fb.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
